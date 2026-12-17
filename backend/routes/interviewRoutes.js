const router = require('express').Router();
const {
  listInterviews,
  createInterview,
  getInterview,
  updateInterview,
  deleteInterview,
} = require('../controllers/interviewController');
const {
  createInterviewRules,
  updateInterviewRules,
} = require('../validators/interviewValidators');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', listInterviews);
router.post('/', createInterviewRules, validate, createInterview);
router.get('/:id', getInterview);
router.put('/:id', updateInterviewRules, validate, updateInterview);
router.delete('/:id', deleteInterview);

module.exports = router;
