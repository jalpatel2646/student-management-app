const mongoose = require('mongoose');

const { Schema } = mongoose;

const STATUSES = ['enrolled', 'completed', 'dropped'];

const enrollmentSchema = new Schema(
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
    faculty: {
      type: Schema.Types.ObjectId,
      ref: 'Faculty',
      default: null,
    },
    status: {
      type: String,
      enum: {
        values: STATUSES,
        message: `Status must be one of: ${STATUSES.join(', ')}`,
      },
      default: 'enrolled',
    },
    enrolledBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Enrolled by is required'],
    },
  },
  { timestamps: true },
);

enrollmentSchema.index({ student: 1, course: 1 }, { unique: true });

module.exports = mongoose.models.Enrollment || mongoose.model('Enrollment', enrollmentSchema);
module.exports.STATUSES = STATUSES;
