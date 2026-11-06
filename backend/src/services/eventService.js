const Event = require('../models/Event');
const HttpError = require('../utils/HttpError');

function normalizeDate(value) {
  const parsed = new Date(value);

  if (Number.isNaN(parsed.getTime())) {
    throw new HttpError(400, 'Date must be a valid date');
  }

  return new Date(Date.UTC(
    parsed.getUTCFullYear(),
    parsed.getUTCMonth(),
    parsed.getUTCDate(),
  ));
}

function normalizeTime(value) {
  if (value === undefined || value === null || value === '') {
    return null;
  }

  return String(value).trim();
}

async function listEvents(filters = {}) {
  const filter = {};

  if (filters.from) {
    filter.endDate = { $gte: normalizeDate(filters.from) };
  }

  if (filters.to) {
    filter.startDate = { $lte: normalizeDate(filters.to) };
  }

  if (filters.category) {
    filter.category = filters.category;
  }

  return Event.find(filter)
    .populate('createdBy', 'name email role')
    .sort({ startDate: 1, createdAt: 1 });
}

async function getEventById(id) {
  const event = await Event.findById(id).populate('createdBy', 'name email role');

  if (!event) {
    throw new HttpError(404, 'Event not found');
  }

  return event;
}

async function createEvent(payload, userId) {
  const startDate = normalizeDate(payload.startDate);
  const endDate = payload.endDate ? normalizeDate(payload.endDate) : startDate;

  if (endDate.getTime() < startDate.getTime()) {
    throw new HttpError(400, 'End date must be on or after start date');
  }

  return Event.create({
    title: String(payload.title).trim(),
    description: payload.description ? String(payload.description).trim() : '',
    category: payload.category,
    startDate,
    endDate,
    startTime: normalizeTime(payload.startTime),
    endTime: normalizeTime(payload.endTime),
    createdBy: userId,
  });
}

async function updateEvent(id, payload) {
  const event = await Event.findById(id);

  if (!event) {
    throw new HttpError(404, 'Event not found');
  }

  const previousStartDate = event.startDate.getTime();

  if (payload.title !== undefined) {
    event.title = String(payload.title).trim();
  }

  if (payload.description !== undefined) {
    event.description = payload.description ? String(payload.description).trim() : '';
  }

  if (payload.category !== undefined) {
    event.category = payload.category;
  }

  if (payload.startTime !== undefined) {
    event.startTime = normalizeTime(payload.startTime);
  }

  if (payload.endTime !== undefined) {
    event.endTime = normalizeTime(payload.endTime);
  }

  if (payload.startDate !== undefined) {
    event.startDate = normalizeDate(payload.startDate);
  }

  if (payload.endDate !== undefined) {
    event.endDate = normalizeDate(payload.endDate);
  } else if (
    payload.startDate !== undefined
    && event.endDate.getTime() === previousStartDate
  ) {
    event.endDate = event.startDate;
  }

  if (event.endDate.getTime() < event.startDate.getTime()) {
    throw new HttpError(400, 'End date must be on or after start date');
  }

  await event.save();
  return event.populate('createdBy', 'name email role');
}

async function deleteEvent(id) {
  const event = await Event.findByIdAndDelete(id);

  if (!event) {
    throw new HttpError(404, 'Event not found');
  }

  return event;
}

module.exports = {
  listEvents,
  getEventById,
  createEvent,
  updateEvent,
  deleteEvent,
};
