const express = require('express');
const resultController = require('../controllers/resultController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const {
  createResultValidation,
  listResultValidation,
  resultIdValidation,
  transcriptValidation,
} = require('../middleware/resultValidation');

const router = express.Router();

router.use(authenticate);

router
  .route('/')
  .post(authorize('admin', 'faculty'), createResultValidation, validate, resultController.recordResult)
  .get(listResultValidation, validate, resultController.listResults);

router.get('/transcript', transcriptValidation, validate, resultController.getTranscript);

router
  .route('/:id')
  .delete(authorize('admin', 'faculty'), resultIdValidation, validate, resultController.deleteResult);

module.exports = router;
