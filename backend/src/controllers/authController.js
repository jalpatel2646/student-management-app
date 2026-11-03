const { registerUser, loginUser, updateProfile, changePassword } = require('../services/authService');

async function register(req, res, next) {
  try {
    const { name, email, password } = req.body;
    const { user, token } = await registerUser({ name, email, password });

    res.status(201).json({
      success: true,
      message: 'Registration successful',
      data: {
        user: user.toJSON(),
        token,
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function login(req, res, next) {
  try {
    const { email, password } = req.body;
    const { user, token } = await loginUser({ email, password });

    res.status(200).json({
      success: true,
      message: 'Login successful',
      data: {
        user: user.toJSON(),
        token,
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function getCurrentUser(req, res) {
  res.status(200).json({
    success: true,
    message: 'Current user retrieved',
    data: {
      user: req.user.toJSON(),
    },
    meta: {},
  });
}

async function updateProfileController(req, res, next) {
  try {
    const user = await updateProfile(req.user._id, req.body);

    res.status(200).json({
      success: true,
      message: 'Profile updated',
      data: { user: user.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function changePasswordController(req, res, next) {
  try {
    await changePassword(req.user._id, req.body);

    res.status(200).json({
      success: true,
      message: 'Password changed',
      data: {},
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  register,
  login,
  getCurrentUser,
  updateProfile: updateProfileController,
  changePassword: changePasswordController,
};
