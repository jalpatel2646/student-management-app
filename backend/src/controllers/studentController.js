const bcrypt = require('bcryptjs');
const User = require('../models/User');
const studentService = require('../services/studentService');
const enrollmentService = require('../services/enrollmentService');

async function createStudent(req, res, next) {
  try {
    const student = await studentService.createStudent(req.body);

    try {
      const existingUser = await User.exists({ email: student.email });
      if (!existingUser) {
        await User.create({
          name: student.name,
          email: student.email,
          passwordHash: await bcrypt.hash(student.enrollmentNumber, 12),
          role: 'student',
        });
      }
    } catch (error) {
      if (error.code !== 11000) {
        throw error;
      }
    }

    try {
      await enrollmentService.autoEnrollStudentBySemester(
        student._id,
        student.semester,
        req.user?._id,
      );
    } catch (enrollError) {
      console.warn('Auto-enrollment warning on student creation:', enrollError.message);
    }

    res.status(201).json({
      success: true,
      message: 'Student created',
      data: {
        student: student.toJSON(),
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function listStudents(req, res, next) {
  try {
    const students = await studentService.listStudents(req.query, req.user);

    res.status(200).json({
      success: true,
      message: 'Students retrieved',
      data: {
        students: students.map((student) => student.toJSON()),
      },
      meta: {
        count: students.length,
      },
    });
  } catch (error) {
    next(error);
  }
}

async function getStudentById(req, res, next) {
  try {
    const student = await studentService.getStudentById(req.params.id, req.user);

    res.status(200).json({
      success: true,
      message: 'Student retrieved',
      data: {
        student: student.toJSON(),
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function updateStudent(req, res, next) {
  try {
    const student = await studentService.updateStudent(req.params.id, req.body);

    if (req.body.semester !== undefined) {
      try {
        await enrollmentService.autoEnrollStudentBySemester(
          student._id,
          student.semester,
          req.user?._id,
        );
      } catch (enrollError) {
        console.warn('Auto-enrollment warning on student update:', enrollError.message);
      }
    }

    res.status(200).json({
      success: true,
      message: 'Student updated',
      data: {
        student: student.toJSON(),
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function deleteStudent(req, res, next) {
  try {
    const student = await studentService.deleteStudent(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Student deleted',
      data: {
        id: student.id,
      },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  createStudent,
  listStudents,
  getStudentById,
  updateStudent,
  deleteStudent,
};
