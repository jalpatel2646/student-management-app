const express = require('express');
const authController = require('../controllers/authController');
const authenticate = require('../middleware/auth');
const authorize = require('../middleware/authorize');
const validate = require('../middleware/validation');
const { registerValidation, loginValidation, updateProfileValidation, changePasswordValidation } = require('../middleware/authValidation');

const router = express.Router();

router.post('/register', authenticate, authorize('admin'), registerValidation, validate, authController.register);
router.post('/login', loginValidation, validate, authController.login);
router.get('/me', authenticate, authController.getCurrentUser);
router.patch('/profile', authenticate, updateProfileValidation, validate, authController.updateProfile);
router.patch('/password', authenticate, changePasswordValidation, validate, authController.changePassword);

module.exports = router;
