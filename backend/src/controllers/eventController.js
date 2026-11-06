const eventService = require('../services/eventService');

async function listEvents(req, res, next) {
  try {
    const events = await eventService.listEvents(req.query);

    res.status(200).json({
      success: true,
      message: 'Events retrieved',
      data: { events: events.map((event) => event.toJSON()) },
      meta: { count: events.length },
    });
  } catch (error) {
    next(error);
  }
}

async function getEvent(req, res, next) {
  try {
    const event = await eventService.getEventById(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Event retrieved',
      data: { event: event.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function createEvent(req, res, next) {
  try {
    const event = await eventService.createEvent(req.body, req.user.id);

    res.status(201).json({
      success: true,
      message: 'Event created',
      data: { event: event.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function updateEvent(req, res, next) {
  try {
    const event = await eventService.updateEvent(req.params.id, req.body);

    res.status(200).json({
      success: true,
      message: 'Event updated',
      data: { event: event.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function deleteEvent(req, res, next) {
  try {
    const event = await eventService.deleteEvent(req.params.id);

    res.status(200).json({
      success: true,
      message: 'Event deleted',
      data: { id: event.id },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = {
  listEvents,
  getEvent,
  createEvent,
  updateEvent,
  deleteEvent,
};
