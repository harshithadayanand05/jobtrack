const User = require('../models/User');
const AppError = require('../utils/AppError');
const asyncHandler = require('../utils/asyncHandler');
const { signToken } = require('../utils/token');

const register = asyncHandler(async (req, res) => {
  const { name, email, password } = req.body;

  const exists = await User.exists({ email });
  if (exists) {
    throw new AppError('An account with this email already exists', 409);
  }

  const user = await User.create({ name, email, password });
  res.status(201).json({ token: signToken(user._id), user });
});

const login = asyncHandler(async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email }).select('+password');
  const isMatch = user && (await user.comparePassword(password));
  if (!isMatch) {
    throw new AppError('Invalid email or password', 401);
  }

  res.json({ token: signToken(user._id), user });
});

// JWTs are stateless, so logout is handled by the client discarding the token.
const logout = (req, res) => {
  res.json({ message: 'Logged out. Discard the token on the client.' });
};

const me = (req, res) => {
  res.json({ user: req.user });
};

module.exports = { register, login, logout, me };
