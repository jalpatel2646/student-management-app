const express = require('express');
const attendanceController = require('../controllers/attendanceController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  markAttendanceValidation,
  listAttendanceValidation,
  attendanceSummaryValidation,
} = require('../middleware/attendanceValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .post(authorize('admin', 'faculty'), markAttendanceValidation, validate, attendanceController.markAttendance)
  .get(listAttendanceValidation, validate, attendanceController.listAttendance);

router.get('/summary', attendanceSummaryValidation, validate, attendanceController.getAttendanceSummary);

module.exports = router;
