const router = require('express').Router();
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');
const User = require('../models/User');

const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isEmail = (v) => isText(v) && /^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(v.trim());
// Passes async errors to the central error handler
const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (err) { next(err); }
};

router.post('/register', wrap(async (req, res) => {
  const { name, email, password } = req.body || {};
  if (!isText(name) || !isText(email) || !isText(password))
    return res.status(400).json({ message: 'All fields are required' });
  if (!isEmail(email)) return res.status(400).json({ message: 'Invalid email' });
  if (password.length < 6) return res.status(400).json({ message: 'Password needs at least 6 characters' });
  const clean = email.trim().toLowerCase();
  if (await User.findOne({ email: clean }))
    return res.status(409).json({ message: 'Email is already registered' });
  await User.create({ name, email: clean, password: await bcrypt.hash(password, 10) });
  res.status(201).json({ message: 'Registration successful' });
}));

router.post('/login', wrap(async (req, res) => {
  const { email, password } = req.body || {};
  if (!isEmail(email) || !isText(password))
    return res.status(400).json({ message: 'Enter a valid email and password' });
  const user = await User.findOne({ email: email.trim().toLowerCase() });
  if (!user || !(await bcrypt.compare(password, user.password)))
    return res.status(401).json({ message: 'Incorrect email or password' });
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '1d' });
  res.json({ token, user: { id: user._id, name: user.name, email: user.email } });
}));

module.exports = router;
