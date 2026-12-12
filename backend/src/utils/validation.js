const mongoose = require('mongoose');

const isValidObjectId = (id) => mongoose.Types.ObjectId.isValid(id);

const isValidEmail = (email) =>
  typeof email === 'string' && /^\S+@\S+\.\S+$/.test(email.trim());

/**
 * Parse a comma-separated string or array into a deduplicated array of trimmed strings.
 */
const normalizeStringList = (input) => {
  if (Array.isArray(input)) {
    return [...new Set(input.map((item) => String(item).trim()).filter(Boolean))];
  }
  if (typeof input === 'string') {
    return [
      ...new Set(
        input
          .split(',')
          .map((item) => item.trim())
          .filter(Boolean)
      )
    ];
  }
  return [];
};

/**
 * Build a safe public user object without sensitive fields.
 */
const sanitizeUser = (userDoc) => {
  if (!userDoc) return null;
  const user = userDoc.toObject ? userDoc.toObject() : { ...userDoc };
  delete user.password;
  delete user.__v;
  return user;
};

module.exports = {
  isValidObjectId,
  isValidEmail,
  normalizeStringList,
  sanitizeUser
};
