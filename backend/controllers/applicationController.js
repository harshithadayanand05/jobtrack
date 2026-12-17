const Application = require('../models/Application');
const Interview = require('../models/Interview');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const pickFields = require('../utils/pickFields');

const APPLICATION_FIELDS = [
  'company',
  'jobTitle',
  'jobType',
  'status',
  'location',
  'salary',
  'description',
  'applicationLink',
  'deadline',
  'appliedDate',
  'notes',
];

const SORT_MAP = {
  newest: { appliedDate: -1, _id: -1 },
  oldest: { appliedDate: 1, _id: 1 },
  deadline: { deadline: 1, _id: 1 },
  company: { company: 1, _id: 1 },
};

const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');

const listApplications = asyncHandler(async (req, res) => {
  const { q, status, sort = 'newest' } = req.query;
  const page = Number(req.query.page) || 1;
  const limit = Math.min(Number(req.query.limit) || 10, 50);

  const filter = { owner: req.user._id };
  if (status) filter.status = status;
  if (q && q.trim()) {
    const pattern = new RegExp(escapeRegex(q.trim()), 'i');
    filter.$or = [{ company: pattern }, { jobTitle: pattern }];
  }

  const [items, total] = await Promise.all([
    Application.find(filter)
      .sort(SORT_MAP[sort] || SORT_MAP.newest)
      .skip((page - 1) * limit)
      .limit(limit),
    Application.countDocuments(filter),
  ]);

  res.json({
    items,
    pagination: { page, limit, total, pages: Math.ceil(total / limit) || 1 },
  });
});

const createApplication = asyncHandler(async (req, res) => {
  const data = pickFields(req.body, APPLICATION_FIELDS);
  const application = await Application.create({ ...data, owner: req.user._id });
  res.status(201).json({ application });
});

const getApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOne({ _id: req.params.id, owner: req.user._id });
  if (!application) {
    throw new AppError('Application not found', 404);
  }
  res.json({ application });
});

const updateApplication = asyncHandler(async (req, res) => {
  const updates = pickFields(req.body, APPLICATION_FIELDS);
  const application = await Application.findOneAndUpdate(
    { _id: req.params.id, owner: req.user._id },
    updates,
    { new: true, runValidators: true }
  );
  if (!application) {
    throw new AppError('Application not found', 404);
  }
  res.json({ application });
});

const deleteApplication = asyncHandler(async (req, res) => {
  const application = await Application.findOneAndDelete({
    _id: req.params.id,
    owner: req.user._id,
  });
  if (!application) {
    throw new AppError('Application not found', 404);
  }

  // Remove the application's interviews so no orphaned records remain.
  await Interview.deleteMany({ application: application._id, owner: req.user._id });

  res.json({ message: 'Application deleted' });
});

module.exports = {
  listApplications,
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
};
