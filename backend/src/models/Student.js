const mongoose = require('mongoose');

const { Schema } = mongoose;

const EMAIL_PATTERN = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
const ENROLLMENT_NUMBER_PATTERN = /^[A-Z0-9][A-Z0-9/_-]{2,29}$/;
const PHONE_PATTERN = /^\+?[0-9]{7,15}$/;

const studentSchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Name is required'],
      trim: true,
      minlength: [2, 'Name must be at least 2 characters'],
      maxlength: [100, 'Name cannot exceed 100 characters'],
    },
    enrollmentNumber: {
      type: String,
      required: [true, 'Enrollment number is required'],
      unique: true,
      trim: true,
      uppercase: true,
      minlength: [3, 'Enrollment number must be at least 3 characters'],
      maxlength: [30, 'Enrollment number cannot exceed 30 characters'],
      match: [ENROLLMENT_NUMBER_PATTERN, 'Enrollment number contains invalid characters'],
    },
    email: {
      type: String,
      required: [true, 'Email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
      match: [EMAIL_PATTERN, 'Email must be a valid email address'],
    },
    phone: {
      type: String,
      required: [true, 'Phone number is required'],
      trim: true,
      match: [PHONE_PATTERN, 'Phone number must contain 7 to 15 digits with an optional leading +'],
    },
    parentPhone: {
      type: String,
      trim: true,
      match: [PHONE_PATTERN, 'Parent phone number must contain 7 to 15 digits with an optional leading +'],
    },
    department: {
      type: String,
      required: [true, 'Department is required'],
      trim: true,
      minlength: [2, 'Department must be at least 2 characters'],
      maxlength: [100, 'Department cannot exceed 100 characters'],
    },
    semester: {
      type: Number,
      required: [true, 'Semester is required'],
      min: [1, 'Semester must be between 1 and 12'],
      max: [12, 'Semester must be between 1 and 12'],
      validate: {
        validator: Number.isInteger,
        message: 'Semester must be a whole number',
      },
    },
    transport: {
      type: String,
      enum: {
        values: ['bus', 'none'],
        message: 'Transport must be either bus or none',
      },
      default: 'none',
    },
  },
  {
    timestamps: true,
  },
);

module.exports = mongoose.models.Student || mongoose.model('Student', studentSchema);
