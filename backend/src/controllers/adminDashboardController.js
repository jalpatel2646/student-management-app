const adminDashboardService = require('../services/adminDashboardService');

async function getAdminStats(req, res, next) {
  try {
    const stats = await adminDashboardService.getAdminStats();

    res.status(200).json({
      success: true,
      message: 'Admin dashboard statistics retrieved',
      data: { stats },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { getAdminStats };
