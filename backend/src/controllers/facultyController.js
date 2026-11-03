const facultyService = require('../services/facultyService');

async function listFaculty(req, res, next) {
  try {
    const faculty = await facultyService.listFaculty();
    res.status(200).json({ success: true, message: 'Faculty retrieved', data: { faculty: faculty.map((f) => f.toJSON()) }, meta: { count: faculty.length } });
  } catch (error) { next(error); }
}

async function getFaculty(req, res, next) {
  try {
    const faculty = await facultyService.getFacultyById(req.params.id);
    res.status(200).json({ success: true, message: 'Faculty retrieved', data: { faculty: faculty.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function createFaculty(req, res, next) {
  try {
    const faculty = await facultyService.createFaculty(req.body);
    res.status(201).json({ success: true, message: 'Faculty created', data: { faculty: faculty.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function updateFaculty(req, res, next) {
  try {
    const faculty = await facultyService.updateFaculty(req.params.id, req.body);
    res.status(200).json({ success: true, message: 'Faculty updated', data: { faculty: faculty.toJSON() }, meta: {} });
  } catch (error) { next(error); }
}

async function deleteFaculty(req, res, next) {
  try {
    await facultyService.deleteFaculty(req.params.id);
    res.status(200).json({ success: true, message: 'Faculty deleted', data: { id: req.params.id }, meta: {} });
  } catch (error) { next(error); }
}

module.exports = { listFaculty, getFaculty, createFaculty, updateFaculty, deleteFaculty };
