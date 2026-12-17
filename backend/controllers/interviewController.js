const Application = require('../models/Application');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const pickFields = require('../utils/pickFields');

// "application" is deliberately excluded from updates so an interview stays linked to its original application.
const INTERVIEW_FIELDS = ['roundName', 'scheduledAt', 'location', 'notes', 'feedback', 'outcome'];
const POPULATE_APPLICATION = { path: 'application', select: 'company jobTitle status' };

const listInterviews = asyncHandler(async (req, res) => {
  const filter = { owner: req.user._id };
  if (req.query.application) filter.application = req.query.application;

  const interviews = await Interview.find(filter)
    .sort({ scheduledAt: 1 })
    .populate(POPULATE_APPLICATION);

  res.json({ interviews });
});

const createInterview = asyncHandler(async (req, res) => {
  // Make sure the application exists and belongs to this user.
  const application = await Application.findOne({
    _id: req.body.application,
    owner: req.user._id,
  });
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  const data = pickFields(req.body, INTERVIEW_FIELDS);
  const interview = await Interview.create({
    ...data,
    owner: req.user._id,
    application: application._id,
  });
  await interview.populate(POPULATE_APPLICATION);

  res.status(201).json({ interview });
});

const getInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOne({ _id: req.params.id, owner: req.user._id }).populate(
    POPULATE_APPLICATION
  );
  if (!interview) {
    throw new AppError('Interview not found', 404);
  }
  res.json({ interview });
});

const updateInterview = asyncHandler(async (req, res) => {
  const updates = pickFields(req.body, INTERVIEW_FIELDS);
  const interview = await Interview.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  ).populate(POPULATE_APPLICATION);

  if (!interview) {
    throw new AppError('Interview not found', 404);
  }
  res.json({ interview });
});

const deleteInterview = asyncHandler(async (req, res) => {
  const interview = await Interview.findOneAndDelete({ _id: req.params.id, owner: req.user._id });
  if (!interview) {
    throw new AppError('Interview not found', 404);
  }
  res.json({ message: 'Interview deleted' });
});

module.exports = {
  listInterviews,
  createInterview,
  getInterview,
  updateInterview,
  deleteInterview,
};
