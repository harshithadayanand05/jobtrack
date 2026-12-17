const { body } = require('express-validator');
const { INTERVIEW_OUTCOMES } = require('../utils/constants');

const optionalFields = [
  body('location').optional({ values: 'falsy' }).trim().isLength({ max: 200 }),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 5000 }),
  body('feedback').optional({ values: 'falsy' }).trim().isLength({ max: 5000 }),
  body('outcome').optional().isIn(INTERVIEW_OUTCOMES).withMessage('Invalid outcome'),
];

const createInterviewRules = [
  body('application').isMongoId().withMessage('A valid application ID is required'),
  body('roundName')
    .trim()
    .notEmpty().withMessage('Round name is required')
    .isLength({ max: 80 }),
  body('scheduledAt').isISO8601().withMessage('Scheduled date must be a valid date').toDate(),
  ...optionalFields,
];

const updateInterviewRules = [
  body('roundName').optional().trim().notEmpty().withMessage('Round name cannot be empty').isLength({ max: 80 }),
  body('scheduledAt').optional().isISO8601().withMessage('Scheduled date must be a valid date').toDate(),
  ...optionalFields,
];

module.exports = { createInterviewRules, updateInterviewRules };
