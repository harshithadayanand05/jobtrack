const rateLimit = require('express-rate-limit');

let authRateLimiter;

if (process.env.NODE_ENV === 'test') {
  authRateLimiter = (req, res, next) => next();
} else {
  authRateLimiter = rateLimit({
    windowMs: parseInt(process.env.AUTH_RATE_LIMIT_WINDOW_MINUTES || '15', 10) * 60 * 1000,
    max: parseInt(process.env.AUTH_RATE_LIMIT_MAX || '10', 10),
    message: {
      success: false,
      message: 'Too many attempts. Please try again in 15 minutes.',
    },
    standardHeaders: true,
    legacyHeaders: false,
  });
}

module.exports = { authRateLimiter };