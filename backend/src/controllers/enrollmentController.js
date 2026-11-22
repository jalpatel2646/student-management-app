const enrollmentService = require('../services/enrollmentService');

async function createEnrollment(req, res, next) {
  try {
    const enrollment = await enrollmentService.createEnrollment({
      student: req.body.student,
      course: req.body.course,
      faculty: req.body.faculty,
      status: req.body.status,
      enrolledBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Enrollment created',
      data: { enrollment: enrollment.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function listEnrollments(req, res, next) {
  try {
    const enrollments = await enrollmentService.listEnrollments(req.query, req.user);
    res.status(200).json({
      success: true,
      message: 'Enrollments retrieved',
      data: { enrollments: enrollments.map((enrollment) => enrollment.toJSON()) },
      meta: { count: enrollments.length },
    });
  } catch (error) {
    next(error);
  }
}

async function updateEnrollment(req, res, next) {
  try {
    const enrollment = await enrollmentService.updateEnrollment(req.params.id, req.body);
    res.status(200).json({
      success: true,
      message: 'Enrollment updated',
      data: { enrollment: enrollment.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function deleteEnrollment(req, res, next) {
  try {
    await enrollmentService.deleteEnrollment(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Enrollment deleted',
      data: { id: req.params.id },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function syncEnrollments(req, res, next) {
  try {
    const summary = await enrollmentService.syncAllStudentsEnrollments(req.user?._id);
    res.status(200).json({
      success: true,
      message: 'Students successfully enrolled semester-wise',
      data: summary,
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createEnrollment,
  listEnrollments,
  updateEnrollment,
  deleteEnrollment,
  syncEnrollments,
};
