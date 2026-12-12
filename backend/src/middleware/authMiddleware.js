const jwt = require('jsonwebtoken');
const User = require('../models/User');

/**
 * Verify Bearer JWT token and attach active user to req.user.
 */
const protect = async (req, res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({ message: 'Not authorized: missing token' });
    }

    const token = authHeader.split(' ')[1];
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    const user = await User.findById(decoded.id).populate('company');

    if (!user) {
      return res.status(401).json({ message: 'Not authorized: user not found' });
    }
    if (!user.isActive) {
      return res.status(403).json({ message: 'Your account has been deactivated. Please contact support.' });
    }

    req.user = user;
    next();
  } catch (error) {
    return res.status(401).json({ message: 'Not authorized: invalid or expired token' });
  }
};

/**
 * Restrict route access to specific user roles.
 */
const authorizeRoles = (...allowedRoles) => (req, res, next) => {
  if (!req.user || !allowedRoles.includes(req.user.role)) {
    return res.status(403).json({
      message: `Access denied: requires ${allowedRoles.join(' or ')} role`
    });
  }
  next();
};

/**
 * Optionally attach user if a valid Bearer token is present; ignore missing/invalid tokens.
 */
const optionalProtect = async (req, _res, next) => {
  try {
    const authHeader = req.headers.authorization;
    if (authHeader && authHeader.startsWith('Bearer ')) {
      const token = authHeader.split(' ')[1];
      const decoded = jwt.verify(token, process.env.JWT_SECRET);
      const user = await User.findById(decoded.id);
      if (user && user.isActive) {
        req.user = user;
      }
    }
  } catch (_err) {
    // Public route continues without req.user
  }
  next();
};

module.exports = { protect, authorizeRoles, optionalProtect };
