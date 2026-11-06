const mongoose = require('mongoose');

const { Schema } = mongoose;

const LEAVE_REASONS = [
  'sick_leave',
  'personal_reasons',
  'family_functions',
  'emergency',
  'travel',
  'duty_leave',
  'others',
];

const LEAVE_STATUSES = ['pending', 'approved', 'rejected'];

const leaveSchema = new Schema(
  {
    student: {
      type: Schema.Types.ObjectId,
      ref: 'Student',
      required: [true, 'Student is required'],
    },
    reason: {
      type: String,
      required: [true, 'Reason is required'],
      enum: {
        values: LEAVE_REASONS,
        message: `Reason must be one of: ${LEAVE_REASONS.join(', ')}`,
      },
    },
    startDate: {
      type: Date,
      required: [true, 'Start date is required'],
    },
    endDate: {
      type: Date,
      required: [true, 'End date is required'],
      validate: {
        validator(value) {
          if (!value || !this.startDate) {
            return true;
          }
          return value.getTime() >= this.startDate.getTime();
        },
        message: 'End date must be on or after start date',
      },
    },
    note: {
      type: String,
      trim: true,
      maxlength: [500, 'Note cannot exceed 500 characters'],
      default: '',
    },
    status: {
      type: String,
      required: [true, 'Status is required'],
      enum: {
        values: LEAVE_STATUSES,
        message: `Status must be one of: ${LEAVE_STATUSES.join(', ')}`,
      },
      default: 'pending',
    },
    reviewedBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
  },
  {
    timestamps: true,
  },
);

leaveSchema.index({ student: 1, startDate: 1, endDate: 1 });
leaveSchema.index({ status: 1 });

module.exports = mongoose.models.Leave || mongoose.model('Leave', leaveSchema);
module.exports.LEAVE_REASONS = LEAVE_REASONS;
module.exports.LEAVE_STATUSES = LEAVE_STATUSES;
