const express = require('express');
const {
  getMyCompany,
  upsertMyCompany,
  getCompanyById
} = require('../controllers/companyController');
const { protect, authorizeRoles } = require('../middleware/authMiddleware');

const router = express.Router();

router.get('/my', protect, authorizeRoles('recruiter'), getMyCompany);
router.put('/my', protect, authorizeRoles('recruiter'), upsertMyCompany);
router.get('/:id', getCompanyById);

module.exports = router;
