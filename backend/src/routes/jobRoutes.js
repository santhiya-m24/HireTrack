const express = require('express');
const {
  getJobs,
  getJobById,
  getRecruiterJobs,
  createJob,
  updateJob,
  deleteJob,
  getRecruiterDashboard
} = require('../controllers/jobController');
const { protect, authorizeRoles, optionalProtect } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/', getJobs);
router.get('/recruiter/my', protect, authorizeRoles('recruiter'), getRecruiterJobs);
router.get('/recruiter/dashboard', protect, authorizeRoles('recruiter'), getRecruiterDashboard);
router.get('/:id', optionalProtect, getJobById);
router.post('/', protect, authorizeRoles('recruiter'), createJob);
router.put('/:id', protect, authorizeRoles('recruiter', 'admin'), updateJob);
router.delete('/:id', protect, authorizeRoles('recruiter', 'admin'), deleteJob);

module.exports = router;
