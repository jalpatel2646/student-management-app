const mongoose = require('mongoose');

const { Schema } = mongoose;

function calculateGrade(marks) {
  if (marks >= 90) return 'A';
  if (marks >= 80) return 'B';
  if (marks >= 70) return 'C';
  if (marks >= 60) return 'D';
  return 'F';
}

const resultSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    course: {
      type: Schema.Types.ObjectId,
      ref: 'Course',
      required: [true, 'Course is required'],
    },
    marks: {
      type: Number,
      required: [true, 'Marks are required'],
      min: [0, 'Marks cannot be negative'],
      max: [100, 'Marks cannot exceed 100'],
    },
    grade: {
      type: String,
      required: [true, 'Grade is required'],
      enum: ['A', 'B', 'C', 'D', 'F'],
    },
    remarks: {
      type: String,
      trim: true,
      maxlength: [200, 'Remarks cannot exceed 200 characters'],
      default: '',
    },
    recordedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Recorded by is required'],
    },
  },
  { timestamps: true },
);

resultSchema.index({ student: 1, course: 1 }, { unique: true });

resultSchema.pre('validate', function setGrade(next) {
  if (this.marks !== undefined && !this.grade) {
    this.grade = calculateGrade(this.marks);
  }
  next();
});

module.exports = mongoose.models.Result || mongoose.model('Result', resultSchema);
module.exports.calculateGrade = calculateGrade;
