const { body, query } = require('express-validator');
const { APPLICATION_STATUSES, JOB_TYPES } = require('../utils/constants');

const SORT_OPTIONS = ['newest', 'oldest', 'deadline', 'company'];

// Fields that are optional on both create and update.
const optionalFields = [
  body('jobType').optional().isIn(JOB_TYPES).withMessage('Invalid job type'),
  body('status').optional().isIn(APPLICATION_STATUSES).withMessage('Invalid status'),
  body('location').optional({ values: 'falsy' }).trim().isLength({ max: 120 }),
  body('salary').optional({ values: 'falsy' }).trim().isLength({ max: 80 }),
  body('description').optional({ values: 'falsy' }).trim().isLength({ max: 5000 }),
  body('applicationLink')
    .optional({ values: 'falsy' })
    .isURL({ require_protocol: true }).withMessage('Application link must be a valid URL'),
  body('deadline')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Deadline must be a valid date')
    .toDate(),
  body('appliedDate')
    .optional({ values: 'falsy' })
    .isISO8601().withMessage('Applied date must be a valid date')
    .toDate(),
  body('notes').optional({ values: 'falsy' }).trim().isLength({ max: 5000 }),
];

const createApplicationRules = [
  body('company')
    .trim()
    .notEmpty().withMessage('Company is required')
    .isLength({ max: 120 }).withMessage('Company must be 120 characters or fewer'),
  body('jobTitle')
    .trim()
    .notEmpty().withMessage('Job title is required')
    .isLength({ max: 120 }).withMessage('Job title must be 120 characters or fewer'),
  ...optionalFields,
];

const updateApplicationRules = [
  body('company')
    .optional()
    .trim()
    .notEmpty().withMessage('Company cannot be empty')
    .isLength({ max: 120 }),
  body('jobTitle')
    .optional()
    .trim()
    .notEmpty().withMessage('Job title cannot be empty')
    .isLength({ max: 120 }),
  ...optionalFields,
];

const listApplicationsRules = [
  query('q').optional().isString().isLength({ max: 100 }).withMessage('Search is too long'),
  query('status').optional().isIn(APPLICATION_STATUSES).withMessage('Invalid status filter'),
  query('sort').optional().isIn(SORT_OPTIONS).withMessage('Invalid sort option'),
  query('page').optional().isInt({ min: 1 }).withMessage('Page must be 1 or greater'),
  query('limit').optional().isInt({ min: 1, max: 50 }).withMessage('Limit must be between 1 and 50'),
];

module.exports = {
  createApplicationRules,
  updateApplicationRules,
  listApplicationsRules,
};
