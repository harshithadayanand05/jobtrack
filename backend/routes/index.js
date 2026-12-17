const router = require('express').Router();

router.use('/auth', require('./authRoutes'));
router.use('/users', require('./userRoutes'));
router.use('/applications', require('./applicationRoutes'));
router.use('/interviews', require('./interviewRoutes'));
router.use('/dashboard', require('./dashboardRoutes'));

module.exports = router;
