const { body } = require('express-validator');

const updateProfileRules = [
  body('name')
    .optional()
    .trim()
    .notEmpty().withMessage('Name cannot be empty')
    .isLength({ max: 80 }).withMessage('Name must be 80 characters or fewer'),
  body('email')
    .optional()
    .trim()
    .toLowerCase()
    .isEmail().withMessage('A valid email is required'),
];

const changePasswordRules = [
  body('currentPassword').notEmpty().withMessage('Current password is required'),
  body('newPassword')
    .isLength({ min: 8 }).withMessage('New password must be at least 8 characters')
    .matches(/[A-Za-z]/).withMessage('New password must contain a letter')
    .matches(/[0-9]/).withMessage('New password must contain a number')
    .custom((value, { req }) => value !== req.body.currentPassword)
    .withMessage('New password must be different from the current password'),
];

module.exports = { updateProfileRules, changePasswordRules };
