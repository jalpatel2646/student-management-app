const express = require('express');
const eventController = require('../controllers/eventController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  listEventsValidation,
  eventIdValidation,
  createEventValidation,
  updateEventValidation,
} = require('../middleware/eventValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .get(listEventsValidation, validate, eventController.listEvents)
  .post(authorize('admin'), createEventValidation, validate, eventController.createEvent);

router
  .route('/:id')
  .get(eventIdValidation, validate, eventController.getEvent)
  .patch(authorize('admin'), eventIdValidation, updateEventValidation, validate, eventController.updateEvent)
  .delete(authorize('admin'), eventIdValidation, validate, eventController.deleteEvent);

module.exports = router;
