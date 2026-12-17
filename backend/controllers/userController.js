const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');

const updateProfile = asyncHandler(async (req, res) => {
  const updates = {};

  if (req.body.name !== undefined) {
    updates.name = req.body.name;
  }

  if (req.body.email !== undefined) {
    const taken = await User.exists({ email: req.body.email, _id: { $ne: req.user._id } });
    if (taken) {
      throw new AppError('An account with this email already exists', 409);
    }
    updates.email = req.body.email;
  }

  const user = await User.findByIdAndUpdate(req.user._id, updates, {
    new: true,
    runValidators: true,
  });

  res.json({ user });
});

const changePassword = asyncHandler(async (req, res) => {
  const { currentPassword, newPassword } = req.body;

  const user = await User.findById(req.user._id).select('+password');
  const isMatch = await user.comparePassword(currentPassword);
  if (!isMatch) {
    throw new AppError('Current password is incorrect', 400);
  }

  user.password = newPassword;
  await user.save();

  res.json({ message: 'Password updated successfully' });
});

module.exports = { updateProfile, changePassword };
