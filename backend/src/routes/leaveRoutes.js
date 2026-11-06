const express = require('express');
const leaveController = require('../controllers/leaveController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  listLeavesValidation,
  leaveIdValidation,
  createLeaveValidation,
  reviewLeaveValidation,
} = require('../middleware/leaveValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(listLeavesValidation, validate, leaveController.listLeaves)
  .post(createLeaveValidation, validate, leaveController.createLeave);

router
  .route('/:id')
  .patch(authorize('admin'), leaveIdValidation, reviewLeaveValidation, validate, leaveController.reviewLeave);

module.exports = router;
