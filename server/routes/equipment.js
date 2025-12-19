const express = require('express');
const store = require('../data/store');

const router = express.Router();

const ALLOWED_TYPES = ['Machine', 'Vessel', 'Tank', 'Mixer'];
const ALLOWED_STATUS = ['Active', 'Inactive', 'Under Maintenance'];

function isValidDateString(dateStr) {
  if (typeof dateStr !== 'string') return false;
  // Accept HTML date input format: YYYY-MM-DD
  if (!/^(\d{4})-(\d{2})-(\d{2})$/.test(dateStr)) return false;
  const d = new Date(`${dateStr}T00:00:00.000Z`);
  return !Number.isNaN(d.getTime());
}

function validateEquipment(body) {
  const errors = {};
  const name = typeof body.name === 'string' ? body.name.trim() : '';
  const type = body.type;
  const status = body.status;
  const lastCleanedDate = body.lastCleanedDate;

  if (!name) errors.name = 'Name is required.';
  if (!ALLOWED_TYPES.includes(type)) errors.type = 'Type must be one of: Machine, Vessel, Tank, Mixer.';
  if (!ALLOWED_STATUS.includes(status)) errors.status = 'Status must be one of: Active, Inactive, Under Maintenance.';
  if (!isValidDateString(lastCleanedDate)) errors.lastCleanedDate = 'Last cleaned date is required (YYYY-MM-DD).';

  const ok = Object.keys(errors).length === 0;
  return {
    ok,
    errors,
    data: {
      name,
      type,
      status,
      lastCleanedDate,
    },
  };
}

router.get('/', async (req, res, next) => {
  try {
    const all = await store.getAll();
    res.json(all);
  } catch (err) {
    next(err);
  }
});

router.post('/', async (req, res, next) => {
  try {
    const { ok, errors, data } = validateEquipment(req.body);
    if (!ok) return res.status(400).json({ errors });

    const created = await store.add(data);
    res.status(201).json(created);
  } catch (err) {
    next(err);
  }
});

router.put('/:id', async (req, res, next) => {
  try {
    const { ok, errors, data } = validateEquipment(req.body);
    if (!ok) return res.status(400).json({ errors });

    const updated = await store.update(req.params.id, data);
    if (!updated) return res.status(404).json({ error: 'Equipment not found.' });

    res.json(updated);
  } catch (err) {
    next(err);
  }
});

router.delete('/:id', async (req, res, next) => {
  try {
    const deleted = await store.remove(req.params.id);
    if (!deleted) return res.status(404).json({ error: 'Equipment not found.' });
    res.json({ ok: true });
  } catch (err) {
    next(err);
  }
});

module.exports = router;
