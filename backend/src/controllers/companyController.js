const Company = require('../models/Company');
const User = require('../models/User');
const Job = require('../models/Job');
const { isValidObjectId } = require('../utils/validation');

/**
 * GET /api/companies/my
 * Get the logged-in recruiter's company profile.
 */
const getMyCompany = async (req, res, next) => {
  try {
    const company = await Company.findOne({ recruiter: req.user._id });
    return res.status(200).json({ company: company || null });
  } catch (error) {
    return next(error);
  }
};

/**
 * PUT /api/companies/my
 * Create or update the logged-in recruiter's company profile.
 */
const upsertMyCompany = async (req, res, next) => {
  try {
    const { name, industry, size, website, location, description, logoUrl } = req.body;

    if (!name || !String(name).trim() || !location || !String(location).trim()) {
      return res.status(400).json({ message: 'Company name and location are required' });
    }

    let company = await Company.findOne({ recruiter: req.user._id });

    if (company) {
      company.name = String(name).trim();
      if (industry !== undefined) company.industry = String(industry).trim();
      if (size !== undefined) company.size = size;
      if (website !== undefined) company.website = String(website).trim();
      company.location = String(location).trim();
      if (description !== undefined) company.description = String(description).trim();
      if (logoUrl !== undefined) company.logoUrl = String(logoUrl).trim();
      await company.save();
    } else {
      company = await Company.create({
        name: String(name).trim(),
        industry: industry ? String(industry).trim() : 'Technology',
        size: size || '11-50',
        website: website ? String(website).trim() : '',
        location: String(location).trim(),
        description: description ? String(description).trim() : '',
        logoUrl: logoUrl ? String(logoUrl).trim() : '',
        recruiter: req.user._id
      });
      await User.findByIdAndUpdate(req.user._id, { company: company._id });
    }

    return res.status(200).json({
      message: 'Company profile saved successfully',
      company
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/companies/:id
 * Public company details along with its open job postings.
 */
const getCompanyById = async (req, res, next) => {
  try {
    if (!isValidObjectId(req.params.id)) {
      return res.status(400).json({ message: 'Invalid company ID' });
    }

    const company = await Company.findById(req.params.id);
    if (!company) {
      return res.status(404).json({ message: 'Company not found' });
    }

    const openJobs = await Job.find({ company: company._id, status: 'Open' })
      .sort({ createdAt: -1 })
      .select('title location workMode jobType experienceLevel salaryMin salaryMax currency createdAt');

    return res.status(200).json({ company, openJobs });
  } catch (error) {
    return next(error);
  }
};

module.exports = { getMyCompany, upsertMyCompany, getCompanyById };
