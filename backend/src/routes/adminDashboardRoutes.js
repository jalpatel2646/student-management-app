const express = require('express');
const adminDashboardController = require('../controllers/adminDashboardController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');

const router = express.Router();

router.get('/dashboard/stats', authenticate, authorize('admin'), adminDashboardController.getAdminStats);

module.exports = router;
