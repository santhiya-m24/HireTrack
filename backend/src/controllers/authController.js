const User = require('../models/User');
const Company = require('../models/Company');
const generateToken = require('../utils/generateToken');
const { isValidEmail, sanitizeUser } = require('../utils/validation');

/**
 * POST /api/auth/register
 * Register a new job_seeker or recruiter account.
 */
const register = async (req, res, next) => {
  try {
    const { name, email, password, role, phone, location, companyName, companyLocation } = req.body;

    if (!name || !email || !password) {
      return res.status(400).json({ message: 'Name, email, and password are required' });
    }
    if (!isValidEmail(email)) {
      return res.status(400).json({ message: 'Please provide a valid email address' });
    }
    if (String(password).length < 6) {
      return res.status(400).json({ message: 'Password must be at least 6 characters long' });
    }

    const normalizedRole = role || 'job_seeker';
    if (!['job_seeker', 'recruiter'].includes(normalizedRole)) {
      return res.status(400).json({ message: 'Invalid role selected for registration' });
    }

    const existingUser = await User.findOne({ email: email.toLowerCase().trim() });
    if (existingUser) {
      return res.status(409).json({ message: 'An account with this email already exists' });
    }

    const user = await User.create({
      name: name.trim(),
      email: email.toLowerCase().trim(),
      password,
      role: normalizedRole,
      phone: phone ? phone.trim() : '',
      location: location ? location.trim() : ''
    });

    if (normalizedRole === 'recruiter' && companyName && companyName.trim()) {
      const company = await Company.create({
        name: companyName.trim(),
        location: (companyLocation || location || 'Remote').trim(),
        recruiter: user._id
      });
      user.company = company._id;
      await user.save();
    }

    const populatedUser = await User.findById(user._id).populate('company');
    const token = generateToken(populatedUser);

    return res.status(201).json({
      message: 'Registration successful',
      token,
      user: sanitizeUser(populatedUser)
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * POST /api/auth/login
 * Authenticate user and issue JWT.
 */
const login = async (req, res, next) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'Email and password are required' });
    }

    const user = await User.findOne({ email: email.toLowerCase().trim() })
      .select('+password')
      .populate('company');

    if (!user) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account is deactivated. Contact an administrator.' });
    }

    const isMatch = await user.comparePassword(password);
    if (!isMatch) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = generateToken(user);

    return res.status(200).json({
      message: 'Login successful',
      token,
      user: sanitizeUser(user)
    });
  } catch (error) {
    return next(error);
  }
};

/**
 * GET /api/auth/me
 * Return authenticated user's profile.
 */
const getMe = async (req, res) => {
  return res.status(200).json({ user: sanitizeUser(req.user) });
};

/**
 * PUT /api/auth/password
 * Update current user's password.
 */
const changePassword = async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    if (!currentPassword || !newPassword) {
      return res.status(400).json({ message: 'Current and new passwords are required' });
    }
    if (String(newPassword).length < 6) {
      return res.status(400).json({ message: 'New password must be at least 6 characters' });
    }

    const user = await User.findById(req.user._id).select('+password');
    const isMatch = await user.comparePassword(currentPassword);
    if (!isMatch) {
      return res.status(400).json({ message: 'Current password is incorrect' });
    }

    user.password = newPassword;
    await user.save();

    return res.status(200).json({ message: 'Password updated successfully' });
  } catch (error) {
    return next(error);
  }
};

module.exports = { register, login, getMe, changePassword };
