const router = require('express').Router();
const { updateProfile, changePassword } = require('../controllers/userController');
const { updateProfileRules, changePasswordRules } = require('../validators/userValidators');
const validate = require('../middleware/validate');
const { protect } = require('../middleware/auth');

router.use(protect);
router.put('/me', updateProfileRules, validate, updateProfile);
router.put('/me/password', changePasswordRules, validate, changePassword);

module.exports = router;
