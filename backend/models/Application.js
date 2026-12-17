const mongoose = require('mongoose');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../utils/constants');

const applicationSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    company: { type: String, required: true, trim: true, maxlength: 120 },
    jobTitle: { type: String, required: true, trim: true, maxlength: 120 },
    jobType: { type: String, enum: JOB_TYPES, default: 'Internship' },
    status: { type: String, enum: APPLICATION_STATUSES, default: 'Applied' },
    location: { type: String, trim: true, maxlength: 120 },
    salary: { type: String, trim: true, maxlength: 80 },
    description: { type: String, trim: true, maxlength: 5000 },
    applicationLink: { type: String, trim: true, maxlength: 2000 },
    deadline: { type: Date, default: null },
    appliedDate: { type: Date, default: Date.now },
    notes: { type: String, trim: true, maxlength: 5000 },
  },
  { timestamps: true }
);

applicationSchema.index({ owner: 1, status: 1 });
applicationSchema.index({ owner: 1, appliedDate: -1 });

module.exports = mongoose.model('Application', applicationSchema);
