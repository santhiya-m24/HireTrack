const User = require('../models/User');
const Company = require('../models/Company');
const Job = require('../models/Job');
const Application = require('../models/Application');
const { isValidObjectId } = require('../utils/validation');

/**
 * GET /api/admin/stats
 * Platform-wide counts, charts data, and recent activity for Admin dashboard.
 */
const getPlatformStats = async (_req, res, next) => {
  try {
    const [
      totalUsers,
      jobSeekersCount,
      recruitersCount,
      totalCompanies,
      totalJobs,
      openJobsCount,
      totalApplications,
      statusAggregation,
      categoryAggregation,
      recentApplications,
      recentUsers
    ] = await Promise.all([
      User.countDocuments(),
      User.countDocuments({ role: 'job_seeker' }),
      User.countDocuments({ role: 'recruiter' }),
      Company.countDocuments(),
      Job.countDocuments(),
      Job.countDocuments({ status: 'Open' }),
      Application.countDocuments(),
      Application.aggregate([
        { $group: { _id: '$status', count: { $sum: 1 } } }
      ]),
      Job.aggregate([
        { $group: { _id: '$category', count: { $sum: 1 } } },
        { $sort: { count: -1 } },
        { $limit: 6 }
      ]),
      Application.find()
        .populate('job', 'title')
        .populate('applicant', 'name email')
        .populate('company', 'name')
        .sort({ createdAt: -1 })
        .limit(6),
      User.find()
        .select('name email role isActive createdAt')
        .sort({ createdAt: -1 })
        .limit(6)
    ]);

    const statusMap = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Rejected: 0
    };
    statusAggregation.forEach((item) => {
      if (Object.prototype.hasOwnProperty.call(statusMap, item._id)) {
        statusMap[item._id] = item.count;
      }
    });

    const applicationStatusChart = Object.entries(statusMap).map(([status, count]) => ({
      status,
      count
    }));

    const jobsByCategory = categoryAggregation.map((item) => ({
      category: item._id || 'Other',
      count: item.count
    }));

    const userDistribution = [
      { role: 'Job Seekers', count: jobSeekersCount },
      { role: 'Recruiters', count: recruitersCount },
      { role: 'Admins', count: Math.max(0, totalUsers - jobSeekersCount - recruitersCount) }
    ];

    return res.status(200).json({
      stats: {
        totalUsers,
        jobSeekersCount,
        recruitersCount,
        totalCompanies,
        totalJobs,
        openJobsCount,
        totalApplications
      },
      applicationStatusChart,
      jobsByCategory,
      userDistribution,
      recentApplications,
      recentUsers
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/users
 * List all users with optional role and search filters.
 */
const getAllUsers = async (req, res, next) => {
  try {
    const { role, search } = req.query;
    const filter = {};
    if (role && role !== 'all') filter.role = role;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ name: regex }, { email: regex }, { location: regex }];
    }

    const users = await User.find(filter)
      .populate('company', 'name location isVerified')
      .sort({ createdAt: -1 });

    return res.status(200).json({ users });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/users/:id/toggle-status
 * Activate or deactivate a user account.
 */
const toggleUserStatus = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot deactivate your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    user.isActive = !user.isActive;
    await user.save();

    return res.status(200).json({
      message: `User ${user.isActive ? 'activated' : 'deactivated'} successfully`,
      user
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/admin/users/:id
 * Delete a user and clean up owned records.
 */
const deleteUser = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid user ID' });
    }
    if (req.params.id === req.user._id.toString()) {
      return res.status(400).json({ message: 'You cannot delete your own admin account' });
    }

    const user = await User.findById(req.params.id);
    if (!user) {
      return res.status(404).json({ message: 'User not found' });
    }

    if (user.role === 'recruiter') {
      const jobs = await Job.find({ recruiter: user._id }).select('_id');
      const jobIds = jobs.map((j) => j._id);
      await Application.deleteMany({ job: { $in: jobIds } });
      await Job.deleteMany({ recruiter: user._id });
      await Company.deleteMany({ recruiter: user._id });
    } else if (user.role === 'job_seeker') {
      await Application.deleteMany({ applicant: user._id });
    }

    await user.deleteOne();
    return res.status(200).json({ message: 'User removed successfully' });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/companies
 * List all registered companies.
 */
const getAllCompanies = async (_req, res, next) => {
  try {
    const companies = await Company.find()
      .populate('recruiter', 'name email isActive')
      .sort({ createdAt: -1 });
    return res.status(200).json({ companies });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/admin/companies/:id/verify
 * Toggle verified badge on a company.
 */
const toggleCompanyVerification = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid company ID' });
    }
    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }
    company.isVerified = !company.isVerified;
    await company.save();

    return res.status(200).json({
      message: `Company ${company.isVerified ? 'verified' : 'unverified'}`,
      company
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/jobs
 * List all jobs for admin moderation.
 */
const getAllJobsAdmin = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [{ title: regex }, { location: regex }, { category: regex }];
    }

    const jobs = await Job.find(filter)
      .populate('company', 'name location isVerified')
      .populate('recruiter', 'name email')
      .sort({ createdAt: -1 });

    return res.status(200).json({ jobs });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/admin/applications
 * Monitor all applications across the platform.
 */
const getAllApplicationsAdmin = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = {};
    if (status && status !== 'all') filter.status = status;

    let applications = await Application.find(filter)
      .populate('job', 'title location jobType')
      .populate('company', 'name')
      .populate('applicant', 'name email location')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      applications = applications.filter(
        (app) =>
          (app.applicant && app.applicant.name.toLowerCase().includes(term)) ||
          (app.job && app.job.title.toLowerCase().includes(term)) ||
          (app.company && app.company.name.toLowerCase().includes(term))
      );
    }

    return res.status(200).json({ applications });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getPlatformStats,
  getAllUsers,
  toggleUserStatus,
  deleteUser,
  getAllCompanies,
  toggleCompanyVerification,
  getAllJobsAdmin,
  getAllApplicationsAdmin
};
