const mongoose = require('mongoose');

const noticeSchema = new mongoose.Schema(
  {
    type: { type: String, enum: ['notice', 'event'], required: true },
    label: { type: String, required: true, trim: true, maxlength: 30 }, // e.g. "New" or "12 Dec"
    text: { type: String, required: true, trim: true, maxlength: 300 },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Notice', noticeSchema);
