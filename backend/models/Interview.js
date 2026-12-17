const mongoose = require('mongoose');
const { INTERVIEW_OUTCOMES } = require('../utils/constants');

// Each document is one interview round for an application.
const interviewSchema = new mongoose.Schema(
  {
    owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true, index: true },
    application: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Application',
      required: true,
      index: true,
    },
    roundName: { type: String, required: true, trim: true, maxlength: 80 },
    scheduledAt: { type: Date, required: true },
    location: { type: String, trim: true, maxlength: 200 },
    notes: { type: String, trim: true, maxlength: 5000 },
    feedback: { type: String, trim: true, maxlength: 5000 },
    outcome: { type: String, enum: INTERVIEW_OUTCOMES, default: 'Pending' },
  },
  { timestamps: true }
);

interviewSchema.index({ owner: 1, scheduledAt: 1 });

module.exports = mongoose.model('Interview', interviewSchema);
