const mongoose = require('mongoose');

const AdCampaignSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  imageUrl: {
    type: String,
    required: [true, 'Please add an image URL']
  },
  targetUrl: {
    type: String,
    required: [true, 'Please add a target URL']
  },
  isActive: {
    type: Boolean,
    default: true
  },
  priority: {
    type: Number,
    default: 1,
    min: 1,
    max: 10
  },
  advertiser: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  budget: {
    type: Number,
    required: [true, 'Please add a budget']
  },
  clicks: {
    type: Number,
    default: 0
  },
  impressions: {
    type: Number,
    default: 0
  },
  lastClickedAt: Date,
  lastImpressionAt: Date,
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

// Indexes for better performance
AdCampaignSchema.index({ isActive: 1, startsAt: 1, endsAt: 1 });
AdCampaignSchema.index({ advertiser: 1 });

module.exports = mongoose.model('AdCampaign', AdCampaignSchema);