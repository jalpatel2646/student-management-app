const express = require('express');
const userController = require('../controllers/userController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const { createUserValidation } = require('../middleware/userValidation');

const router = express.Router();

router.use(authenticate);
router.use(authorize('admin'));

router
  .route('/')
  .get(userController.listUsers)
  .post(createUserValidation, validate, userController.createUser);

module.exports = router;
