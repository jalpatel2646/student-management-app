const Enrollment = require('../models/Enrollment');
const Student = require('../models/Student');
const Course = require('../models/Course');
const Faculty = require('../models/Faculty');
const User = require('../models/User');
const HttpError = require('../utils/HttpError');

async function getFallbackAdminId() {
  const admin = await User.findOne({ role: 'admin' });
  return admin ? admin._id : null;
}

async function assertStudentExists(id) {
  const student = await Student.findById(id);
  if (!student) throw new HttpError(404, 'Student not found');
  return student;
}

async function assertCourseExists(id) {
  const course = await Course.findById(id);
  if (!course) throw new HttpError(404, 'Course not found');
  return course;
}

async function assertFacultyExists(id) {
  const faculty = await Faculty.findById(id);
  if (!faculty) throw new HttpError(404, 'Faculty not found');
  return faculty;
}

async function createEnrollment({ student, course, faculty, status, enrolledBy }) {
  const studentDoc = await assertStudentExists(student);
  const courseDoc = await assertCourseExists(course);

  if (Number(studentDoc.semester) !== Number(courseDoc.semester)) {
    throw new HttpError(
      400,
      `Cannot enroll student: Student belongs to semester ${studentDoc.semester}, but course is in semester ${courseDoc.semester}`,
    );
  }

  const facultyId = faculty || courseDoc.faculty || null;
  if (facultyId) await assertFacultyExists(facultyId);

  const adminId = enrolledBy || (await getFallbackAdminId());

  return Enrollment.findOneAndUpdate(
    { student, course },
    {
      $setOnInsert: {
        student,
        course,
        faculty: facultyId,
        status: status || 'enrolled',
        enrolledBy: adminId,
      },
    },
    { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
  );
}

async function autoEnrollStudentBySemester(studentId, semester, enrolledBy = null) {
  const student = await assertStudentExists(studentId);
  const targetSemester = Number(semester || student.semester);
  const courses = await Course.find({ semester: targetSemester });

  if (courses.length === 0) return [];

  const adminId = enrolledBy || (await getFallbackAdminId());

  const operations = courses.map((course) =>
    Enrollment.findOneAndUpdate(
      { student: student._id, course: course._id },
      {
        $setOnInsert: {
          student: student._id,
          course: course._id,
          faculty: course.faculty || null,
          status: 'enrolled',
          enrolledBy: adminId,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    ),
  );

  return Promise.all(operations);
}

async function autoEnrollStudentsForCourse(courseId, semester, enrolledBy = null) {
  const course = await assertCourseExists(courseId);
  const targetSemester = Number(semester || course.semester);
  const students = await Student.find({ semester: targetSemester });

  if (students.length === 0) return [];

  const adminId = enrolledBy || (await getFallbackAdminId());

  const operations = students.map((student) =>
    Enrollment.findOneAndUpdate(
      { student: student._id, course: course._id },
      {
        $setOnInsert: {
          student: student._id,
          course: course._id,
          faculty: course.faculty || null,
          status: 'enrolled',
          enrolledBy: adminId,
        },
      },
      { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
    ),
  );

  return Promise.all(operations);
}

async function syncAllStudentsEnrollments(enrolledBy = null) {
  const students = await Student.find({});
  const adminId = enrolledBy || (await getFallbackAdminId());
  let count = 0;

  for (const student of students) {
    const courses = await Course.find({ semester: student.semester });
    for (const course of courses) {
      await Enrollment.findOneAndUpdate(
        { student: student._id, course: course._id },
        {
          $setOnInsert: {
            student: student._id,
            course: course._id,
            faculty: course.faculty || null,
            status: 'enrolled',
            enrolledBy: adminId,
          },
        },
        { upsert: true, returnDocument: 'after', setDefaultsOnInsert: true },
      );
      count += 1;
    }
  }

  return { totalStudents: students.length, totalEnrollments: count };
}

async function listEnrollments(filters = {}, currentUser = null) {
  const filter = {};

  if (currentUser?.role === 'student') {
    const email = String(currentUser.email || '').toLowerCase();
    const prefix = email.split('@')[0];
    const ownStudents = await Student.find({
      $or: [
        { email },
        { email: `${prefix}@gmail.com` },
        { email: `${prefix}@example.com` },
        { enrollmentNumber: prefix.toUpperCase() },
      ],
    }).select('_id');
    const ownStudentIds = ownStudents.map((item) => item._id);
    if (ownStudentIds.length === 0) return [];
    filter.student = ownStudentIds.length === 1 ? ownStudentIds[0] : { $in: ownStudentIds };
  } else {
    if (filters.student) filter.student = filters.student;
    if (filters.course) filter.course = filters.course;
    if (filters.faculty) filter.faculty = filters.faculty;
    if (filters.status) filter.status = filters.status;
  }

  return Enrollment.find(filter)
    .populate('student', 'name enrollmentNumber department semester')
    .populate('course', 'name code credits semester')
    .populate('faculty', 'name email')
    .populate('enrolledBy', 'name email role')
    .sort({ createdAt: -1 });
}

async function updateEnrollment(id, payload) {
  const enrollment = await Enrollment.findById(id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  if (payload.faculty !== undefined) {
    if (payload.faculty) await assertFacultyExists(payload.faculty);
    enrollment.faculty = payload.faculty || null;
  }
  if (payload.status !== undefined) enrollment.status = payload.status;
  await enrollment.save();
  return enrollment.populate(['student', 'course', 'faculty', 'enrolledBy']);
}

async function deleteEnrollment(id) {
  const enrollment = await Enrollment.findByIdAndDelete(id);
  if (!enrollment) throw new HttpError(404, 'Enrollment not found');
  return enrollment;
}

module.exports = {
  createEnrollment,
  listEnrollments,
  updateEnrollment,
  deleteEnrollment,
  autoEnrollStudentBySemester,
  autoEnrollStudentsForCourse,
  syncAllStudentsEnrollments,
};
