const attendanceService = require('../services/attendanceService');

async function markAttendance(req, res, next) {
  try {
    const { course, date, records } = req.body;
    const saved = await attendanceService.markAttendance({
      course: String(course).trim(),
      date,
      records: records.map((record) => ({
        student: record.student,
        status: record.status || 'present',
      })),
      markedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Attendance recorded',
      data: {
        attendance: saved.map((record) => record.toJSON()),
      },
      meta: {
        count: saved.length,
        absentAlertsSent: saved.absentAlertsSent || 0,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function listAttendance(req, res, next) {
  try {
    const records = await attendanceService.listAttendance(req.query, req.user);

    res.status(200).json({
      success: true,
      message: 'Attendance retrieved',
      data: {
        attendance: records.map((record) => record.toJSON()),
      },
      meta: {
        count: records.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getAttendanceSummary(req, res, next) {
  try {
    const summary = await attendanceService.getAttendanceSummary(req.query.student, req.user);

    res.status(200).json({
      success: true,
      message: 'Attendance summary retrieved',
      data: {
        summary,
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  markAttendance,
  listAttendance,
  getAttendanceSummary,
};
