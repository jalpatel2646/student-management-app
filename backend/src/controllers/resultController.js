const resultService = require('../services/resultService');

async function recordResult(req, res, next) {
  try {
    const result = await resultService.recordResult({
      student: req.body.student,
      course: req.body.course,
      marks: req.body.marks,
      remarks: req.body.remarks,
      recordedBy: req.user._id,
    });

    res.status(201).json({
      success: true,
      message: 'Result recorded',
      data: { result: result.toJSON() },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function listResults(req, res, next) {
  try {
    const results = await resultService.listResults(req.query, req.user);
    res.status(200).json({
      success: true,
      message: 'Results retrieved',
      data: { results: results.map((result) => result.toJSON()) },
      meta: { count: results.length },
    });
  } catch (error) {
    next(error);
  }
}

async function getTranscript(req, res, next) {
  try {
    const transcript = await resultService.getTranscript(req.query.student, req.user);
    res.status(200).json({
      success: true,
      message: 'Transcript retrieved',
      data: { transcript },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

async function deleteResult(req, res, next) {
  try {
    await resultService.deleteResult(req.params.id);
    res.status(200).json({
      success: true,
      message: 'Result deleted',
      data: { id: req.params.id },
      meta: {},
    });
  } catch (error) {
    next(error);
  }
}

module.exports = { recordResult, listResults, getTranscript, deleteResult };
