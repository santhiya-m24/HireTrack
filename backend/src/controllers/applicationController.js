const fs = require('fs');
const path = require('path');
const Application = require('../models/Application');
const Job = require('../models/Job');
const Notification = require('../models/Notification');
const { UPLOAD_DIR } = require('../middleware/uploadMiddleware');
const { isValidObjectId } = require('../utils/validation');

const { APPLICATION_STATUSES } = Application;

/**
 * POST /api/applications/job/:jobId
 * Job seeker applies for a job (prevents duplicate applications).
 */
const applyToJob = async (req, res, next) => {
  try {
    const { jobId } = req.params;
    if (!isValidObjectId(jobId)) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    const job = await Job.findById(jobId).populate('company', 'name');
    if (!job) {
      return res.status(404).json({ message: 'Job posting not found' });
    }
    if (job.status !== 'Open') {
      return res.status(400).json({ message: 'This job is no longer accepting applications' });
    }

    const existing = await Application.findOne({
      job: job._id,
      applicant: req.user._id
    });
    if (existing) {
      return res.status(409).json({ message: 'You have already applied for this job' });
    }

    // Use newly uploaded resume file if provided, otherwise fall back to profile resume
    let resumeSnapshot = null;
    if (req.file) {
      resumeSnapshot = {
        filename: req.file.filename,
        originalName: req.file.originalname,
        mimeType: req.file.mimetype,
        size: req.file.size,
        path: `/uploads/resumes/${req.file.filename}`
      };
      // Also update profile resume if user didn't have one yet
      if (!req.user.resume || !req.user.resume.filename) {
        req.user.resume = { ...resumeSnapshot, uploadedAt: new Date() };
        await req.user.save();
      }
    } else if (req.user.resume && req.user.resume.filename) {
      resumeSnapshot = {
        filename: req.user.resume.filename,
        originalName: req.user.resume.originalName,
        mimeType: req.user.resume.mimeType,
        size: req.user.resume.size,
        path: req.user.resume.path
      };
    }

    if (!resumeSnapshot || !resumeSnapshot.filename) {
      return res.status(400).json({
        message: 'Please upload a resume in your profile or attach one to apply'
      });
    }

    const application = await Application.create({
      job: job._id,
      applicant: req.user._id,
      recruiter: job.recruiter,
      company: job.company._id || job.company,
      status: 'Applied',
      coverLetter: req.body.coverLetter ? String(req.body.coverLetter).trim() : '',
      resumeSnapshot,
      statusHistory: [
        {
          status: 'Applied',
          changedBy: req.user._id,
          note: 'Application submitted by candidate'
        }
      ]
    });

    await Job.findByIdAndUpdate(job._id, { $inc: { applicantsCount: 1 } });

    await Notification.insertMany([
      {
        recipient: job.recruiter,
        title: 'New Job Application',
        message: `${req.user.name} applied for ${job.title}`,
        type: 'application_submitted',
        relatedApplication: application._id,
        relatedJob: job._id
      },
      {
        recipient: req.user._id,
        title: 'Application Submitted',
        message: `Your application for ${job.title} at ${job.company.name || 'the company'} has been received.`,
        type: 'application_submitted',
        relatedApplication: application._id,
        relatedJob: job._id
      }
    ]);

    const populated = await Application.findById(application._id)
      .populate('job', 'title location workMode jobType')
      .populate('company', 'name location');

    return res.status(201).json({
      message: 'Application submitted successfully',
      application: populated
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/my
 * Job seeker views their own application history.
 */
const getMyApplications = async (req, res, next) => {
  try {
    const { status, search } = req.query;
    const filter = { applicant: req.user._id };
    if (status && status !== 'all') {
      filter.status = status;
    }

    let applications = await Application.find(filter)
      .populate({
        path: 'job',
        select: 'title location workMode jobType experienceLevel salaryMin salaryMax currency status'
      })
      .populate('company', 'name industry location')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      applications = applications.filter(
        (app) =>
          (app.job && app.job.title.toLowerCase().includes(term)) ||
          (app.company && app.company.name.toLowerCase().includes(term))
      );
    }

    return res.status(200).json({ applications });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/recruiter
 * Recruiter views all applicants across their job postings.
 */
const getRecruiterApplications = async (req, res, next) => {
  try {
    const { jobId, status, search } = req.query;
    const filter = { recruiter: req.user._id };

    if (jobId && jobId !== 'all') {
      if (!isValidObjectId(jobId)) {
        return res.status(400).json({ message: 'Invalid job filter ID' });
      }
      filter.job = jobId;
    }
    if (status && status !== 'all') {
      filter.status = status;
    }

    let applications = await Application.find(filter)
      .populate('job', 'title location workMode jobType')
      .populate('applicant', 'name email phone location headline skills experience education resume')
      .populate('company', 'name')
      .sort({ createdAt: -1 });

    if (search && search.trim()) {
      const term = search.trim().toLowerCase();
      applications = applications.filter(
        (app) =>
          (app.applicant &&
            (app.applicant.name.toLowerCase().includes(term) ||
              app.applicant.email.toLowerCase().includes(term) ||
              (app.applicant.skills || []).some((s) => s.toLowerCase().includes(term)))) ||
          (app.job && app.job.title.toLowerCase().includes(term))
      );
    }

    return res.status(200).json({ applications });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:id
 * View single application details (applicant, owning recruiter, or admin).
 */
const getApplicationById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findById(req.params.id)
      .populate('job', 'title location workMode jobType experienceLevel salaryMin salaryMax currency')
      .populate('company', 'name industry location website')
      .populate('applicant', 'name email phone location headline bio skills experience education resume')
      .populate('statusHistory.changedBy', 'name role');

    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const userId = req.user._id.toString();
    const isApplicant = application.applicant._id.toString() === userId;
    const isRecruiter = application.recruiter.toString() === userId;
    if (!isApplicant && !isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to view this application' });
    }

    return res.status(200).json({ application });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/applications/:id/status
 * Recruiter or admin updates application status and notes.
 */
const updateApplicationStatus = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const { status, note, recruiterNotes } = req.body;
    if (!status || !APPLICATION_STATUSES.includes(status)) {
      return res.status(400).json({
        message: `Status must be one of: ${APPLICATION_STATUSES.join(', ')}`
      });
    }

    const application = await Application.findById(req.params.id).populate('job', 'title');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const isRecruiter = application.recruiter.toString() === req.user._id.toString();
    if (!isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to update this application' });
    }

    application.status = status;
    if (recruiterNotes !== undefined) {
      application.recruiterNotes = String(recruiterNotes).trim();
    }
    application.statusHistory.push({
      status,
      changedBy: req.user._id,
      note: note ? String(note).trim() : `Status changed to ${status}`
    });

    await application.save();

    await Notification.create({
      recipient: application.applicant,
      title: `Application Status: ${status}`,
      message: `Your application for ${application.job ? application.job.title : 'a job'} is now ${status}.`,
      type: 'status_updated',
      relatedApplication: application._id,
      relatedJob: application.job ? application.job._id : null
    });

    const updated = await Application.findById(application._id)
      .populate('job', 'title location workMode jobType')
      .populate('applicant', 'name email phone location headline skills resume')
      .populate('company', 'name');

    return res.status(200).json({
      message: `Application updated to ${status}`,
      application: updated
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PATCH /api/applications/:id/interview
 * Recruiter or admin schedules or updates an interview stage.
 */
const updateInterviewStage = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findById(req.params.id).populate('job', 'title');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const isRecruiter = application.recruiter.toString() === req.user._id.toString();
    if (!isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to manage interview stages' });
    }

    const {
      stageName,
      scheduledAt,
      mode,
      meetingLinkOrLocation,
      interviewerName,
      notes,
      outcome,
      setStatusScheduled = true
    } = req.body;

    application.interviewStage = {
      stageName: stageName !== undefined ? String(stageName).trim() : application.interviewStage?.stageName || 'Technical Interview',
      scheduledAt: scheduledAt !== undefined ? (scheduledAt || null) : application.interviewStage?.scheduledAt || null,
      mode: mode || application.interviewStage?.mode || 'Video',
      meetingLinkOrLocation:
        meetingLinkOrLocation !== undefined
          ? String(meetingLinkOrLocation).trim()
          : application.interviewStage?.meetingLinkOrLocation || '',
      interviewerName:
        interviewerName !== undefined
          ? String(interviewerName).trim()
          : application.interviewStage?.interviewerName || '',
      notes: notes !== undefined ? String(notes).trim() : application.interviewStage?.notes || '',
      outcome: outcome || application.interviewStage?.outcome || 'Pending'
    };

    if (setStatusScheduled && application.status !== 'Interview Scheduled') {
      application.status = 'Interview Scheduled';
      application.statusHistory.push({
        status: 'Interview Scheduled',
        changedBy: req.user._id,
        note: `Interview stage "${application.interviewStage.stageName}" scheduled`
      });
    }

    await application.save();

    await Notification.create({
      recipient: application.applicant,
      title: 'Interview Stage Updated',
      message: `${application.interviewStage.stageName || 'Interview'} scheduled for ${
        application.job ? application.job.title : 'your application'
      }.`,
      type: 'interview_scheduled',
      relatedApplication: application._id,
      relatedJob: application.job ? application.job._id : null
    });

    const updated = await Application.findById(application._id)
      .populate('job', 'title location workMode jobType')
      .populate('applicant', 'name email phone location headline skills resume')
      .populate('company', 'name');

    return res.status(200).json({
      message: 'Interview stage saved successfully',
      application: updated
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/applications/:id/resume
 * Securely download/stream the candidate's resume for an application.
 */
const downloadApplicationResume = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid application ID' });
    }

    const application = await Application.findById(req.params.id).populate('applicant', 'resume');
    if (!application) {
      return res.status(404).json({ message: 'Application not found' });
    }

    const userId = req.user._id.toString();
    const isApplicant = application.applicant._id.toString() === userId;
    const isRecruiter = application.recruiter.toString() === userId;
    if (!isApplicant && !isRecruiter && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to access this resume' });
    }

    const resumeMeta =
      application.resumeSnapshot && application.resumeSnapshot.filename
        ? application.resumeSnapshot
        : application.applicant.resume;

    if (!resumeMeta || !resumeMeta.filename) {
      return res.status(404).json({ message: 'No resume attached to this application' });
    }

    const filePath = path.join(UPLOAD_DIR, resumeMeta.filename);
    if (!fs.existsSync(filePath)) {
      return res.status(404).json({ message: 'Resume file could not be found on server' });
    }

    return res.download(filePath, resumeMeta.originalName || resumeMeta.filename);
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  applyToJob,
  getMyApplications,
  getRecruiterApplications,
  getApplicationById,
  updateApplicationStatus,
  updateInterviewStage,
  downloadApplicationResume
};
