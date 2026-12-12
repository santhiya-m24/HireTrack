const Job = require('../models/Job');
const Company = require('../models/Company');
const Application = require('../models/Application');
const { isValidObjectId, normalizeStringList } = require('../utils/validation');

/**
 * GET /api/jobs
 * Public job search with filtering, sorting, and pagination.
 */
const getJobs = async (req, res, next) => {
  try {
    const {
      search,
      location,
      jobType,
      workMode,
      experienceLevel,
      category,
      minSalary,
      status = 'Open',
      company,
      page = 1,
      limit = 10,
      sort = 'newest'
    } = req.query;

    const filter = {};
    if (status && status !== 'all') {
      filter.status = status;
    }
    if (search && search.trim()) {
      const regex = new RegExp(search.trim(), 'i');
      filter.$or = [
        { title: regex },
        { description: regex },
        { skills: regex },
        { category: regex }
      ];
    }
    if (location && location.trim()) {
      filter.location = new RegExp(location.trim(), 'i');
    }
    if (jobType) filter.jobType = jobType;
    if (workMode) filter.workMode = workMode;
    if (experienceLevel) filter.experienceLevel = experienceLevel;
    if (category) filter.category = new RegExp(`^${category.trim()}$`, 'i');
    if (company && isValidObjectId(company)) filter.company = company;
    if (minSalary && Number(minSalary) > 0) {
      filter.salaryMax = { $gte: Number(minSalary) };
    }

    const pageNum = Math.max(1, parseInt(page, 10) || 1);
    const limitNum = Math.min(50, Math.max(1, parseInt(limit, 10) || 10));
    const skip = (pageNum - 1) * limitNum;

    let sortObj = { createdAt: -1 };
    if (sort === 'salary_desc') sortObj = { salaryMax: -1, createdAt: -1 };
    if (sort === 'oldest') sortObj = { createdAt: 1 };

    const [jobs, total] = await Promise.all([
      Job.find(filter)
        .populate('company', 'name industry location size logoUrl isVerified')
        .populate('recruiter', 'name email')
        .sort(sortObj)
        .skip(skip)
        .limit(limitNum),
      Job.countDocuments(filter)
    ]);

    return res.status(200).json({
      jobs,
      pagination: {
        total,
        page: pageNum,
        limit: limitNum,
        pages: Math.ceil(total / limitNum)
      }
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/:id
 * Get single job details (and whether authenticated seeker already applied).
 */
const getJobById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    const job = await Job.findById(req.params.id)
      .populate('company', 'name industry location size website description logoUrl isVerified')
      .populate('recruiter', 'name email');

    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    let existingApplication = null;
    if (req.user && req.user.role === 'job_seeker') {
      existingApplication = await Application.findOne({
        job: job._id,
        applicant: req.user._id
      }).select('_id status createdAt');
    }

    return res.status(200).json({
      job,
      hasApplied: Boolean(existingApplication),
      myApplication: existingApplication
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/recruiter/my
 * List all jobs posted by the logged-in recruiter.
 */
const getRecruiterJobs = async (req, res, next) => {
  try {
    const jobs = await Job.find({ recruiter: req.user._id })
      .populate('company', 'name location')
      .sort({ createdAt: -1 });

    return res.status(200).json({ jobs });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/jobs
 * Create a new job posting (recruiter only).
 */
const createJob = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiter: req.user._id });
    if (!company) {
      return res.status(400).json({
        message: 'Please complete your company profile before posting a job'
      });
    }

    const {
      title,
      description,
      requirements,
      responsibilities,
      skills,
      category,
      location,
      workMode,
      jobType,
      experienceLevel,
      salaryMin,
      salaryMax,
      currency,
      openings,
      deadline,
      status
    } = req.body;

    if (!title || !description || !location) {
      return res.status(400).json({ message: 'Job title, description, and location are required' });
    }

    const minSal = Number(salaryMin) || 0;
    const maxSal = Number(salaryMax) || 0;
    if (maxSal > 0 && minSal > maxSal) {
      return res.status(400).json({ message: 'Minimum salary cannot exceed maximum salary' });
    }

    const job = await Job.create({
      title: String(title).trim(),
      description: String(description).trim(),
      requirements: Array.isArray(requirements)
        ? requirements.map((r) => String(r).trim()).filter(Boolean)
        : normalizeStringList(requirements),
      responsibilities: Array.isArray(responsibilities)
        ? responsibilities.map((r) => String(r).trim()).filter(Boolean)
        : normalizeStringList(responsibilities),
      skills: normalizeStringList(skills),
      category: category ? String(category).trim() : 'Engineering',
      location: String(location).trim(),
      workMode: workMode || 'Hybrid',
      jobType: jobType || 'Full-time',
      experienceLevel: experienceLevel || 'Mid',
      salaryMin: minSal,
      salaryMax: maxSal,
      currency: currency || 'USD',
      openings: Math.max(1, Number(openings) || 1),
      deadline: deadline || null,
      status: status || 'Open',
      company: company._id,
      recruiter: req.user._id
    });

    const populated = await Job.findById(job._id).populate('company', 'name industry location');

    return res.status(201).json({
      message: 'Job posted successfully',
      job: populated
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/jobs/:id
 * Update an existing job posting (recruiter owner or admin).
 */
const updateJob = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const isOwner = job.recruiter.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to edit this job' });
    }

    const fields = [
      'title',
      'description',
      'category',
      'location',
      'workMode',
      'jobType',
      'experienceLevel',
      'currency',
      'status'
    ];
    fields.forEach((field) => {
      if (req.body[field] !== undefined) {
        job[field] = String(req.body[field]).trim();
      }
    });

    if (req.body.skills !== undefined) job.skills = normalizeStringList(req.body.skills);
    if (req.body.requirements !== undefined) {
      job.requirements = Array.isArray(req.body.requirements)
        ? req.body.requirements.map((r) => String(r).trim()).filter(Boolean)
        : normalizeStringList(req.body.requirements);
    }
    if (req.body.responsibilities !== undefined) {
      job.responsibilities = Array.isArray(req.body.responsibilities)
        ? req.body.responsibilities.map((r) => String(r).trim()).filter(Boolean)
        : normalizeStringList(req.body.responsibilities);
    }
    if (req.body.salaryMin !== undefined) job.salaryMin = Number(req.body.salaryMin) || 0;
    if (req.body.salaryMax !== undefined) job.salaryMax = Number(req.body.salaryMax) || 0;
    if (job.salaryMax > 0 && job.salaryMin > job.salaryMax) {
      return res.status(400).json({ message: 'Minimum salary cannot exceed maximum salary' });
    }
    if (req.body.openings !== undefined) job.openings = Math.max(1, Number(req.body.openings) || 1);
    if (req.body.deadline !== undefined) job.deadline = req.body.deadline || null;

    await job.save();
    const updated = await Job.findById(job._id).populate('company', 'name industry location');

    return res.status(200).json({
      message: 'Job updated successfully',
      job: updated
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * DELETE /api/jobs/:id
 * Delete a job posting and its associated applications (recruiter owner or admin).
 */
const deleteJob = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid job ID' });
    }

    const job = await Job.findById(req.params.id);
    if (!job) {
      return res.status(404).json({ message: 'Job not found' });
    }

    const isOwner = job.recruiter.toString() === req.user._id.toString();
    if (!isOwner && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'Not authorized to delete this job' });
    }

    await Application.deleteMany({ job: job._id });
    await job.deleteOne();

    return res.status(200).json({ message: 'Job posting deleted successfully' });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/jobs/recruiter/dashboard
 * Aggregated analytics and recruitment pipeline metrics for Recruiter dashboard.
 */
const getRecruiterDashboard = async (req, res, next) => {
  try {
    const recruiterId = req.user._id;
    const [jobs, applications, company] = await Promise.all([
      Job.find({ recruiter: recruiterId }).sort({ createdAt: -1 }),
      Application.find({ recruiter: recruiterId })
        .populate('job', 'title location')
        .populate('applicant', 'name email headline location skills resume')
        .sort({ createdAt: -1 }),
      Company.findOne({ recruiter: recruiterId })
    ]);

    const statusCounts = {
      Applied: 0,
      'Under Review': 0,
      Shortlisted: 0,
      'Interview Scheduled': 0,
      Selected: 0,
      Rejected: 0
    };

    applications.forEach((app) => {
      if (Object.prototype.hasOwnProperty.call(statusCounts, app.status)) {
        statusCounts[app.status] += 1;
      }
    });

    const statusBreakdown = Object.entries(statusCounts).map(([status, count]) => ({
      status,
      count
    }));

    const applicantsPerJob = jobs.slice(0, 6).map((job) => ({
      jobTitle: job.title.length > 22 ? `${job.title.slice(0, 22)}...` : job.title,
      applicants: job.applicantsCount
    }));

    return res.status(200).json({
      company: company || null,
      stats: {
        totalJobs: jobs.length,
        openJobs: jobs.filter((j) => j.status === 'Open').length,
        totalApplications: applications.length,
        shortlisted: statusCounts.Shortlisted,
        interviews: statusCounts['Interview Scheduled'],
        selected: statusCounts.Selected
      },
      statusBreakdown,
      applicantsPerJob,
      recentApplications: applications.slice(0, 6)
    });
  } catch (error) {
    return next(error);
  }
};

module.exports = {
  getJobs,
  getJobById,
  getRecruiterJobs,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterDashboard
};
