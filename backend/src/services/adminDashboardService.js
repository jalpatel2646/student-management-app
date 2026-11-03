const Student = require('../models/Student');
const User = require('../models/User');

async function getAdminStats() {
  const [studentStats] = await Student.aggregate([
    {
      $facet: {
        totals: [{ $group: { _id: null, totalStudents: { $sum: 1 } } }],
        departments: [
          { $group: { _id: '$department', count: { $sum: 1 } } },
          { $sort: { _id: 1 } },
        ],
        semesters: [
          { $group: { _id: '$semester', count: { $sum: 1 } } },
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
            in: { department: '$$department._id', count: '$$department.count' },
          },
        },
        studentsBySemester: {
          $map: {
            input: '$semesters',
            as: 'semester',
            in: { semester: '$$semester._id', count: '$$semester.count' },
          },
        },
      },
    },
  ]);

  const userCounts = await User.aggregate([
    { $group: { _id: '$role', count: { $sum: 1 } } },
  ]);

  const usersByRole = { admin: 0, faculty: 0, student: 0 };
  for (const row of userCounts) {
    if (Object.prototype.hasOwnProperty.call(usersByRole, row._id)) {
      usersByRole[row._id] = row.count;
    }
  }

  return {
    ...(studentStats || {
      totalStudents: 0,
      totalDepartments: 0,
      studentsByDepartment: [],
      studentsBySemester: [],
    }),
    usersByRole,
    totalUsers: Object.values(usersByRole).reduce((sum, count) => sum + count, 0),
  };
}

module.exports = {
  getAdminStats,
};
