const courseService = require('../services/courseService');
const enrollmentService = require('../services/enrollmentService');

async function listCourses(req, res, next) {
  try {
    const courses = await courseService.listCourses();
    res.status(200).json({ success: true, message: 'Courses retrieved', data: { courses: courses.map((c) => c.toJSON()) }, meta: { count: courses.length } });
  } catch (error) { next(error); }
}

async function getCourse(req, res, next) {
  try {
    const course = await courseService.getCourseById(req.params.id);
    res.status(200).json({ success: true, message: 'Course retrieved', data: { course: course.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function createCourse(req, res, next) {
  try {
    const course = await courseService.createCourse(req.body);
    try {
      await enrollmentService.autoEnrollStudentsForCourse(course._id, course.semester, req.user?._id);
    } catch (enrollError) {
      console.warn('Auto-enrollment warning on course creation:', enrollError.message);
    }
    res.status(201).json({ success: true, message: 'Course created', data: { course: course.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function updateCourse(req, res, next) {
  try {
    const course = await courseService.updateCourse(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Course updated', data: { course: course.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function deleteCourse(req, res, next) {
  try {
    await courseService.deleteCourse(req.params.id);
    res.status(200).json({ success: true, message: 'Course deleted', data: { id: req.params.id }, meta: {} });
  } catch (error) { next(error); }
}

module.exports = { listCourses, getCourse, createCourse, updateCourse, deleteCourse };
