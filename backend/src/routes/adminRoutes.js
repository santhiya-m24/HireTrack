const express = require('express');
const {
  getPlatformStats,
  getAllUsers,
  toggleUserStatus,
  deleteUser,
  getAllCompanies,
  toggleCompanyVerification,
  getAllJobsAdmin,
  getAllApplicationsAdmin
} = require('../controllers/adminController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.use(protect, authorizeRoles('admin'));

router.get('/stats', getPlatformStats);
router.get('/users', getAllUsers);
router.patch('/users/:id/toggle-status', toggleUserStatus);
router.delete('/users/:id', deleteUser);
router.get('/companies', getAllCompanies);
router.patch('/companies/:id/verify', toggleCompanyVerification);
router.get('/jobs', getAllJobsAdmin);
router.get('/applications', getAllApplicationsAdmin);

module.exports = router;
