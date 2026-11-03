const mongoose = require('mongoose');

const { Schema } = mongoose;

const facultySchema = new Schema(
  {
    name: {
      type: String,
      required: [true, 'Faculty name is required'],
      trim: true,
      minlength: [2, 'Faculty name must be at least 2 characters'],
      maxlength: [100, 'Faculty name cannot exceed 100 characters'],
    },
    email: {
      type: String,
      required: [true, 'Faculty email is required'],
      unique: true,
      trim: true,
      lowercase: true,
      maxlength: [254, 'Email cannot exceed 254 characters'],
    },
    department: {
      type: Schema.Types.ObjectId,
      ref: 'Department',
      required: [true, 'Department is required'],
    },
    designation: {
      type: String,
      trim: true,
      maxlength: [100, 'Designation cannot exceed 100 characters'],
      default: '',
    },
    phone: {
      type: String,
      trim: true,
      maxlength: [20, 'Phone cannot exceed 20 characters'],
      default: '',
    },
  },
  { timestamps: true },
);

module.exports = mongoose.models.Faculty || mongoose.model('Faculty', facultySchema);
