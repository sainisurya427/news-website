const mongoose = require('mongoose');

const ReadingHistorySchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  article: {
    type: mongoose.Schema.ObjectId,
    ref: 'Article',
    required: true
  },
  readAt: {
    type: Date,
    default: Date.now
  },
  readTime: {
    type: Number,
    required: [true, 'Please add read time in minutes']
  }
});

// Prevent duplicate history entries
ReadingHistorySchema.index({ user: 1, article: 1 }, { unique: true });

module.exports = mongoose.model('ReadingHistory', ReadingHistorySchema);