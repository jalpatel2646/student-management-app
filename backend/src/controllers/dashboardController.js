const dashboardService = require('../services/dashboardService');

async function getStats(req, res, next) {
  try {
    const stats = await dashboardService.getDashboardStats();

    res.status(200).json({
      success: true,
      message: 'Dashboard statistics retrieved',
      data: {
        stats,
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  getStats,
};
