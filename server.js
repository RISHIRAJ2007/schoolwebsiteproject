require('dotenv').config();
const path = require('path');
const crypto = require('crypto');
const express = require('express');
const mongoose = require('mongoose');
const helmet = require('helmet');
const rateLimit = require('express-rate-limit');
const Enquiry = require('./models/Enquiry');
const Notice = require('./models/Notice');

const { MONGODB_URI, ADMIN_KEY, PORT = 3000 } = process.env;
if (!MONGODB_URI) {
  console.error('MONGODB_URI is missing. Copy .env.example to .env and fill it in.');
  process.exit(1);
}

const app = express();
app.set('trust proxy', 1);
app.use(helmet({ contentSecurityPolicy: false, crossOriginResourcePolicy: false }));
app.use(express.json({ limit: '10kb' }));
app.use('/api', rateLimit({ windowMs: 15 * 60 * 1000, max: 100 }));
const formLimit = rateLimit({ windowMs: 60 * 60 * 1000, max: 10 });

const same = (a, b) => {
  const x = Buffer.from(String(a));
  const y = Buffer.from(String(b));
  return x.length === y.length && crypto.timingSafeEqual(x, y);
};
const admin = (req, res, next) =>
  ADMIN_KEY && same(req.get('x-admin-key') || '', ADMIN_KEY)
    ? next()
    : res.status(401).json({ error: 'Unauthorized' });
const clean = (s, n) => String(s || '').trim().slice(0, n);

app.get('/api/health', (req, res) => res.json({ ok: true }));

// Admission enquiry from the website form (public)
app.post('/api/enquiries', formLimit, async (req, res) => {
  const name = clean(req.body.name, 80);
  const phone = clean(req.body.phone, 20);
  const className = clean(req.body.className, 40);
  if (name.length < 2 || !/^[0-9+\-\s]{8,15}$/.test(phone)) {
    return res.status(400).json({ error: 'Please enter a valid name and phone number.' });
  }
  try {
    await Enquiry.create({ name, phone, className });
    res.status(201).json({ ok: true });
  } catch (e) {
    console.error(e.message);
    res.status(500).json({ error: 'Could not save. Please try again.' });
  }
});

// See all enquiries (admin only)
app.get('/api/enquiries', admin, async (req, res) => {
  res.json(await Enquiry.find().sort({ createdAt: -1 }).limit(200));
});

// Notices and events (read is public, write is admin only)
app.get('/api/notices', async (req, res) => {
  res.json(await Notice.find().sort({ createdAt: -1 }).limit(20).select('type label text'));
});
app.post('/api/notices', admin, async (req, res) => {
  const type = req.body.type === 'event' ? 'event' : 'notice';
  const label = clean(req.body.label, 30);
  const text = clean(req.body.text, 300);
  if (!label || !text) return res.status(400).json({ error: 'label and text are required' });
  res.status(201).json(await Notice.create({ type, label, text }));
});
app.delete('/api/notices/:id', admin, async (req, res) => {
  await Notice.findByIdAndDelete(req.params.id);
  res.json({ ok: true });
});

app.use(express.static(path.join(__dirname, 'public')));

mongoose
  .connect(MONGODB_URI)
  .then(() => app.listen(PORT, () => console.log(`Running on http://localhost:${PORT}`)))
  .catch((e) => {
    console.error('MongoDB connection failed:', e.message);
    process.exit(1);
  });
