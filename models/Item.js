const mongoose = require('mongoose');

module.exports = mongoose.model('Item', new mongoose.Schema({
  title: { type: String, required: true, trim: true, maxlength: 100 },
  type: { type: String, enum: ['lost', 'found'], required: true },
  category: { type: String, required: true },
  description: { type: String, required: true, maxlength: 1000 },
  location: { type: String, required: true, trim: true },
  date: { type: Date, required: true },
  image: { type: String },
  status: { type: String, enum: ['open', 'claimed', 'resolved'], default: 'open' },
  owner: { type: mongoose.Schema.Types.ObjectId, ref: 'User', required: true }
}, { timestamps: true }));
