const { validationResult } = require('express-validator');
const AppError = require('../utils/AppError');

// Runs after express-validator rules and turns their errors into a 400 response.
const validate = (req, res, next) => {
  const errors = validationResult(req);
  if (errors.isEmpty()) return next();

  const details = errors.array().map((e) => ({ field: e.path, message: e.msg }));
  return next(new AppError('Validation failed', 400, details));
};

module.exports = validate;
