const express = require('express');
const {
  updateProfile,
  uploadUserResume,
  downloadOwnResume,
  getSeekerDashboard
} = require('../controllers/userController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.put('/profile', updateProfile);
router.post('/resume', authorizeRoles('job_seeker'), uploadResume.single('resume'), uploadUserResume);
router.get('/resume', downloadOwnResume);
router.get('/dashboard/seeker', authorizeRoles('job_seeker'), getSeekerDashboard);

module.exports = router;
