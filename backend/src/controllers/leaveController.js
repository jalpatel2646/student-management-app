const leaveService = require('../services/leaveService');

async function listLeaves(req, res, next) {
  try {
    const leaves = await leaveService.listLeaves(req.query, req.user);

    res.status(200).json({
      success: true,
      message: 'Leaves retrieved',
      data: { leaves: leaves.map((leave) => leave.toJSON()) },
      meta: { count: leaves.length },
    });
  } catch (error) {
    next(error);
  }
}

async function createLeave(req, res, next) {
  try {
    const leave = await leaveService.createLeave(req.body, req.user);

    res.status(201).json({
      success: true,
      message: 'Leave application submitted',
      data: { leave: leave.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function reviewLeave(req, res, next) {
  try {
    const leave = await leaveService.reviewLeave(req.params.id, req.body.status, req.user.id);

    res.status(200).json({
      success: true,
      message: `Leave ${req.body.status}`,
      data: { leave: leave.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listLeaves,
  createLeave,
  reviewLeave,
};
