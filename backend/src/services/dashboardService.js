const Student = require('../models/Student');

async function getDashboardStats() {
  const [stats] = await Student.aggregate([
    {
      $facet: {
        totals: [
          {
            $group: {
              _id: null,
              totalStudents: { $sum: 1 },
            },
          },
        ],
        departments: [
          {
            $group: {
              _id: '$department',
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
        semesters: [
          {
            $group: {
              _id: '$semester',
              count: { $sum: 1 },
            },
          },
          { $sort: { _id: 1 } },
        ],
      },
    },
    {
      $project: {
        _id: 0,
        totalStudents: {
          $ifNull: [{ $arrayElemAt: ['$totals.totalStudents', 0] }, 0],
        },
        totalDepartments: { $size: '$departments' },
        studentsByDepartment: {
          $map: {
            input: '$departments',
            as: 'department',
            in: {
              department: '$$department._id',
              count: '$$department.count',
            },
          },
        },
        studentsBySemester: {
          $map: {
            input: '$semesters',
            as: 'semester',
            in: {
              semester: '$$semester._id',
              count: '$$semester.count',
            },
          },
        },
      },
    },
  ]);

  return stats || {
    totalStudents: 0,
    totalDepartments: 0,
    studentsByDepartment: [],
    studentsBySemester: [],
  };
}

module.exports = {
  getDashboardStats,
};
