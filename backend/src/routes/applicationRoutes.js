const express = require('express');
const {
  applyToJob,
  getMyApplications,
  getRecruiterApplications,
  getApplicationById,
  updateApplicationStatus,
  updateInterviewStage,
  downloadApplicationResume
} = require('../controllers/applicationController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');
const { uploadResume } = require('../middleware/uploadMiddleware');

const router = express.Router();

router.use(protect);

router.post('/job/:jobId', authorizeRoles('job_seeker'), uploadResume.single('resume'), applyToJob);
router.get('/my', authorizeRoles('job_seeker'), getMyApplications);
router.get('/recruiter', authorizeRoles('recruiter'), getRecruiterApplications);
router.get('/:id', getApplicationById);
router.get('/:id/resume', downloadApplicationResume);
router.patch('/:id/status', authorizeRoles('recruiter', 'admin'), updateApplicationStatus);
router.patch('/:id/interview', authorizeRoles('recruiter', 'admin'), updateInterviewStage);

module.exports = router;
