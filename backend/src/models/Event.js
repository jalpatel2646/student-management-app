const mongoose = require('mongoose');

const { Schema } = mongoose;

const EVENT_CATEGORIES = [
  'assignment',
  'holiday',
  'exam',
  'class_test',
  'result_announcement',
  'orientation',
  'convocation',
  'personal_reasons',
  'festival_celebration',
  'hackathon',
  'college_events',
  'sick_leave',
  'placement_drives',
  'company_work',
  'interviews',
  'family_functions',
  'emergency',
  'travel',
  'duty_leave',
  'others',
];

const TIME_PATTERN = /^([01]\d|2[0-3]):[0-5]\d$/;

const eventSchema = new Schema(
  {
    title: {
      type: String,
      required: [true, 'Title is required'],
      trim: true,
      minlength: [2, 'Title must be at least 2 characters'],
      maxlength: [100, 'Title cannot exceed 100 characters'],
    },
    description: {
      type: String,
      trim: true,
      maxlength: [500, 'Description cannot exceed 500 characters'],
      default: '',
    },
    category: {
      type: String,
      required: [true, 'Category is required'],
      enum: {
        values: EVENT_CATEGORIES,
        message: `Category must be one of: ${EVENT_CATEGORIES.join(', ')}`,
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
    startTime: {
      type: String,
      default: null,
      match: [TIME_PATTERN, 'Start time must use HH:MM format'],
    },
    endTime: {
      type: String,
      default: null,
      match: [TIME_PATTERN, 'End time must use HH:MM format'],
    },
    createdBy: {
      type: Schema.Types.ObjectId,
      ref: 'User',
      required: [true, 'Created by is required'],
    },
  },
  {
    timestamps: true,
  },
);

eventSchema.index({ startDate: 1, endDate: 1 });
eventSchema.index({ category: 1 });

module.exports = mongoose.models.Event || mongoose.model('Event', eventSchema);
module.exports.EVENT_CATEGORIES = EVENT_CATEGORIES;
