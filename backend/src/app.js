const express = require('express');
const cors = require('cors');
const helmet = require('helmet');
const { NODE_ENV, CORS_ORIGIN } = require('./config/env');
const authRoutes = require('./routes/authRoutes');
const adminDashboardRoutes = require('./routes/adminDashboardRoutes');
const courseRoutes = require('./routes/courseRoutes');
const enrollmentRoutes = require('./routes/enrollmentRoutes');
const departmentRoutes = require('./routes/departmentRoutes');
const facultyRoutes = require('./routes/facultyRoutes');
const attendanceRoutes = require('./routes/attendanceRoutes');
const dashboardRoutes = require('./routes/dashboardRoutes');
const eventRoutes = require('./routes/eventRoutes');
const leaveRoutes = require('./routes/leaveRoutes');
const resultRoutes = require('./routes/resultRoutes');
const studentRoutes = require('./routes/studentRoutes');
const userRoutes = require('./routes/userRoutes');
const notFound = require('./middleware/notFound');
const errorHandler = require('./middleware/errorHandler');

const app = express();

app.disable('x-powered-by');
app.use(helmet());
app.use(cors({ origin: CORS_ORIGIN === '*' ? true : CORS_ORIGIN }));
app.use(express.json({ limit: '5mb' }));
app.use(express.urlencoded({ extended: true }));

const healthCheck = (req, res) => {
  res.status(200).json({
    success: true,
    message: 'Student Management API is running',
    data: {
      environment: NODE_ENV,
      uptime: process.uptime(),
      timestamp: new Date().toISOString(),
    },
  });
};

app.get('/api/health', healthCheck);
app.get('/api/v1/health', healthCheck);

app.use('/api/v1/auth', authRoutes);
app.use('/api/v1/admin', adminDashboardRoutes);
app.use('/api/v1/attendance', attendanceRoutes);
app.use('/api/v1/courses', courseRoutes);
app.use('/api/v1/enrollments', enrollmentRoutes);
app.use('/api/v1/departments', departmentRoutes);
app.use('/api/v1/faculty', facultyRoutes);
app.use('/api/v1/dashboard', dashboardRoutes);
app.use('/api/v1/events', eventRoutes);
app.use('/api/v1/leaves', leaveRoutes);
app.use('/api/v1/results', resultRoutes);
app.use('/api/v1/students', studentRoutes);
app.use('/api/v1/users', userRoutes);

app.use(notFound);
app.use(errorHandler);

module.exports = app;
