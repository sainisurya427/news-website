const mongoose = require('mongoose');

const PollOptionSchema = new mongoose.Schema({
  text: {
    type: String,
    required: [true, 'Please add option text'],
    maxlength: [100, 'Option text cannot be more than 100 characters']
  },
  votes: {
    type: Number,
    default: 0
  }
});

const PollSchema = new mongoose.Schema({
  question: {
    type: String,
    required: [true, 'Please add a poll question'],
    maxlength: [200, 'Question cannot be more than 200 characters']
  },
  options: [PollOptionSchema],
  article: {
    type: mongoose.Schema.ObjectId,
    ref: 'Article',
    required: true
  },
  totalVotes: {
    type: Number,
    default: 0
  },
  voters: [{
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }],
  startsAt: {
    type: Date,
    default: Date.now
  },
  endsAt: {
    type: Date,
    required: [true, 'Please add an end date']
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Prevent duplicate votes
PollSchema.index({ article: 1, voters: 1 }, { unique: true });

module.exports = mongoose.model('Poll', PollSchema);