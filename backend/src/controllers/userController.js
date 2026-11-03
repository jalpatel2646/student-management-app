const authService = require('../services/authService');

async function createUser(req, res, next) {
  try {
    const user = await authService.createUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: req.body.role || 'student',
    });

    res.status(201).json({
      success: true,
      message: 'User created',
      data: { user: user.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function listUsers(req, res, next) {
  try {
    const users = await require('../models/User').find().sort({ createdAt: -1 });
    res.status(200).json({
      success: true,
      message: 'Users retrieved',
      data: { users: users.map((user) => user.toJSON()) },
      meta: { count: users.length },
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { createUser, listUsers };
