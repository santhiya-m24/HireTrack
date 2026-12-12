const fs = require('fs');
const path = require('path');
const User = require('../models/User');
const Application = require('../models/Application');
const Notification = require('../models/Notification');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');
const { normalizeStringList, sanitizeUser } = require('../utils/validation');

/**
 * PUT /api/users/profile
 * Update authenticated user's profile details.
 */
const updateProfile = async (req, res, next) => {
  try {
    const { name, phone, location, headline, bio, skills, experience, education } = req.body;
    const user = await User.findById(req.user._id);

    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (name !== undefined) {
      if (!String(name).trim()) {
        return res.status(400).json({ message: 'Name cannot be empty' });
      }
      user.name = String(name).trim();
    }
    if (phone !== undefined) user.phone = String(phone).trim();
    if (location !== undefined) user.location = String(location).trim();
    if (headline !== undefined) user.headline = String(headline).trim();
    if (bio !== undefined) user.bio = String(bio).trim();
    if (skills !== undefined) user.skills = normalizeStringList(skills);
    if (Array.isArray(experience)) user.experience = experience;
    if (Array.isArray(education)) user.education = education;

    await user.save();
    const updatedUser = await User.findById(user._id).populate('company');

    return res.status(200).json({
      message: 'Profile updated successfully',
      user: sanitizeUser(updatedUser)
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/users/resume
 * Upload or replace authenticated job seeker's resume file.
 */
const uploadUserResume = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({ message: 'Please select a PDF, DOC, or DOCX resume file' });
    }

    const user = await User.findById(req.user._id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    // Remove previous resume file from disk if it exists
    if (user.resume && user.resume.filename) {
      const oldPath = path.join(UPLOAD_DIR, user.resume.filename);
      if (fs.existsSync(oldPath)) {
        fs.unlink(oldPath, () => {});
      }
    }

    user.resume = {
      filename: req.file.filename,
      originalName: req.file.originalname,
      mimeType: req.file.mimetype,
      size: req.file.size,
      path: `/uploads/resumes/${req.file.filename}`,
      uploadedAt: new Date()
    };

    await user.save();
    const updatedUser = await User.findById(user._id).populate('company');

    return res.status(200).json({
      message: 'Resume uploaded successfully',
      resume: updatedUser.resume,
      user: sanitizeUser(updatedUser)
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/users/resume
 * Download authenticated user's own resume.
 */
const downloadOwnResume = async (req, res, next) => {
  try {
    const user = await User.findById(req.user._id);
    if (!user || !user.resume || !user.resume.filename) {
      return res.status(404).json({ message: 'No resume uploaded yet' });
    }

    const filePath = path.join(UPLOAD_DIR, user.resume.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Resume file not found on server' });
    }

    return res.download(filePath, user.resume.originalName || user.resume.filename);
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/users/dashboard/seeker
 * Aggregated analytics and recent activities for the Job Seeker dashboard.
 */
const getSeekerDashboard = async (req, res, next) => {
  try {
    const userId = req.user._id;

    const [applications, unreadNotifications] = await Promise.all([
      Application.find({ applicant: userId })
        .populate({
          path: 'job',
          select: 'title location workMode jobType status salaryMin salaryMax currency'
        })
        .populate('company', 'name location industry')
        .sort({ createdAt: -1 }),
      Notification.countDocuments({ recipient: userId, isRead: false })
    ]);

    const statusCounts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Rejected: 0
    };

    const monthlyMap = new Map();
    applications.forEach((app) => {
      if (Object.prototype.hasOwnProperty.call(statusCounts, app.status)) {
        statusCounts[app.status] += 1;
      }
      const date = new Date(app.createdAt);
      const key = `${date.getFullYear()}-${String(date.getMonth() + 1).padStart(2, '0')}`;
      monthlyMap.set(key, (monthlyMap.get(key) || 0) + 1);
    });

    const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count
    }));

    const monthlyTrend = Array.from(monthlyMap.entries())
      .sort(([a], [b]) => a.localeCompare(b))
      .slice(-6)
      .map(([month, count]) => ({ month, applications: count }));

    const upcomingInterviews = applications
      .filter(
        (app) =>
          app.status === 'Interview Scheduled' &&
          app.interviewStage &&
          app.interviewStage.scheduledAt
      )
      .slice(0, 5);

    return res.status(200).json({
      stats: {
        totalApplications: applications.length,
        underReview: statusCounts['Under Review'],
        shortlisted: statusCounts.Shortlisted,
        interviews: statusCounts['Interview Scheduled'],
        selected: statusCounts.Selected,
        rejected: statusCounts.Rejected,
        unreadNotifications
      },
      statusBreakdown,
      monthlyTrend,
      upcomingInterviews,
      recentApplications: applications.slice(0, 6)
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  updateProfile,
  uploadUserResume,
  downloadOwnResume,
  getSeekerDashboard
};
