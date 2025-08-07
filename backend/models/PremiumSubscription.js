const mongoose = require('mongoose');

const PremiumSubscriptionSchema = new mongoose.Schema({
  user: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  plan: {
    type: String,
    required: [true, 'Please select a plan'],
    enum: ['monthly', 'yearly']
  },
  paymentMethod: {
    type: String,
    required: [true, 'Please add a payment method'],
    enum: ['credit_card', 'paypal', 'stripe']
  },
  amount: {
    type: Number,
    required: [true, 'Please add an amount']
  },
  status: {
    type: String,
    enum: ['active', 'cancelled', 'expired'],
    default: 'active'
  },
  startsAt: {
    type: Date,
    default: Date.now
  },
  expiresAt: {
    type: Date,
    required: [true, 'Please add an expiration date']
  },
  paymentId: String,
  createdAt: {
    type: Date,
    default: Date.now
  }
});

module.exports = mongoose.model('PremiumSubscription', PremiumSubscriptionSchema);