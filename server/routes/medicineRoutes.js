const router = require('express').Router();
const Medicine = require('../models/Medicine');

router.use(require('../middleware/authMiddleware'));

const wrap = (fn) => async (req, res, next) => {
  try { await fn(req, res); } catch (err) { next(err); }
};
const isText = (v) => typeof v === 'string' && v.trim() !== '';
const isDate = (v) => {
  if (typeof v !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(v)) return false;
  const d = new Date(v);
  return !isNaN(d) && d.toISOString().startsWith(v); // rejects 2026-02-30
};
const STATUSES = ['Pending', 'Taken'];
const notFound = (res) => res.status(404).json({ message: 'Medicine not found' });
// Every query includes the user, so people only reach their own records
const own = (req) => ({ _id: req.params.id, user: req.userId });

function validate(req, res, next) {
  const { medicineName, dosage, date, time, notes = '', status } = req.body || {};
  let error;
  if (!isText(medicineName) || !isText(dosage)) error = 'Medicine name and dosage are required';
  else if (!isDate(date)) error = 'Invalid medicine date (YYYY-MM-DD)';
  else if (typeof time !== 'string' || !/^([01]\d|2[0-3]):[0-5]\d$/.test(time)) error = 'Invalid medicine time (HH:MM)';
  else if (typeof notes !== 'string') error = 'Notes must be text';
  else if (status !== undefined && !STATUSES.includes(status)) error = 'Status must be Pending or Taken';
  if (error) return res.status(400).json({ message: error });
  req.data = { medicineName, dosage, date, time, notes };
  if (status) req.data.status = status;
  next();
}

router.post('/', validate, wrap(async (req, res) => {
  res.status(201).json(await Medicine.create({ ...req.data, user: req.userId }));
}));

router.get('/', wrap(async (req, res) => {
  res.json(await Medicine.find({ user: req.userId }).sort({ date: 1, time: 1 }));
}));

// Must stay above /:id. Send your local date as ?date=YYYY-MM-DD
router.get('/today', wrap(async (req, res) => {
  const date = req.query.date || new Date().toISOString().slice(0, 10);
  if (!isDate(date)) return res.status(400).json({ message: 'Invalid date' });
  res.json(await Medicine.find({ user: req.userId, date: new Date(date) }).sort({ time: 1 }));
}));

router.get('/:id', wrap(async (req, res) => {
  const medicine = await Medicine.findOne(own(req));
  medicine ? res.json(medicine) : notFound(res);
}));

router.put('/:id', validate, wrap(async (req, res) => {
  const medicine = await Medicine.findOneAndUpdate(own(req), req.data, { new: true, runValidators: true });
  medicine ? res.json(medicine) : notFound(res);
}));

router.delete('/:id', wrap(async (req, res) => {
  const medicine = await Medicine.findOneAndDelete(own(req));
  medicine ? res.json({ message: 'Medicine deleted' }) : notFound(res);
}));

router.patch('/:id/status', wrap(async (req, res) => {
  const { status } = req.body || {};
  if (!STATUSES.includes(status)) return res.status(400).json({ message: 'Status must be Pending or Taken' });
  const medicine = await Medicine.findOneAndUpdate(own(req), { status }, { new: true });
  medicine ? res.json(medicine) : notFound(res);
}));

module.exports = router;
