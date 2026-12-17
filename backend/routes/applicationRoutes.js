const router = require('express').Router();
const {
  listApplications,
  createApplication,
  getApplication,
  updateApplication,
  deleteApplication,
} = require('../controllers/applicationController');
const {
  createApplicationRules,
  updateApplicationRules,
  listApplicationsRules,
} = require('../validators/applicationValidators');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);
router.get('/', listApplicationsRules, validate, listApplications);
router.post('/', createApplicationRules, validate, createApplication);
router.get('/:id', getApplication);
router.put('/:id', updateApplicationRules, validate, updateApplication);
router.delete('/:id', deleteApplication);

module.exports = router;
