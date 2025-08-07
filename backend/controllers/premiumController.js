const PremiumSubscription = require('../models/PremiumSubscription');
const User = require('../models/User');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const paymentService = require('../services/paymentService');

// @desc    Get premium plans
// @route   GET /api/v1/premium/plans
// @access  Public
exports.getPlans = asyncHandler(async (req, res, next) => {
  const plans = [
    {
      id: 'monthly',
      name: 'Monthly Plan',
      price: 9.99,
      duration: 30,
      features: [
        'Unlimited premium articles',
        'Ad-free experience',
        'Early access to new features',
        'Exclusive newsletters'
      ]
    },
    {
      id: 'yearly',
      name: 'Yearly Plan',
      price: 99.99,
      duration: 365,
      features: [
        'All monthly features',
        'Save 20% compared to monthly',
        'Priority customer support',
        'Exclusive member badge'
      ]
    }
  ];

  res.status(200).json({
    success: true,
    data: plans
  });
});

// @desc    Subscribe to premium
// @route   POST /api/v1/premium/subscribe
// @access  Private
exports.subscribe = asyncHandler(async (req, res, next) => {
  const { plan, paymentMethod } = req.body;

  // Process payment
  const paymentResult = await paymentService.createSubscription(
    req.user.id,
    plan,
    paymentMethod
  );

  if (!paymentResult.success) {
    return next(new ErrorResponse('Payment processing failed', 400));
  }

  // Update user premium status
  const user = await User.findByIdAndUpdate(
    req.user.id,
    {
      isPremium: true,
      premiumExpires: paymentResult.expiresAt
    },
    { new: true }
  );

  // Create subscription record
  const subscription = await PremiumSubscription.create({
    user: req.user.id,
    plan,
    paymentMethod,
    amount: paymentResult.amount,
    subscriptionId: paymentResult.subscriptionId,
    expiresAt: paymentResult.expiresAt
  });

  res.status(200).json({
    success: true,
    data: {
      user,
      subscription
    }
  });
});

// @desc    Cancel subscription
// @route   PUT /api/v1/premium/cancel
// @access  Private
exports.cancelSubscription = asyncHandler(async (req, res, next) => {
  // Find active subscription
  const subscription = await PremiumSubscription.findOne({
    user: req.user.id,
    status: 'active'
  });

  if (!subscription) {
    return next(new ErrorResponse('No active subscription found', 404));
  }

  // Process cancellation with payment provider
  const cancellationResult = await paymentService.cancelSubscription(
    subscription.subscriptionId
  );

  if (!cancellationResult.success) {
    return next(new ErrorResponse('Failed to cancel subscription', 400));
  }

  // Update subscription status
  subscription.status = 'cancelled';
  await subscription.save();

  // Update user premium status if expiration date has passed
  if (subscription.expiresAt < Date.now()) {
    await User.findByIdAndUpdate(req.user.id, {
      isPremium: false,
      premiumExpires: null
    });
  }

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Get subscription status
// @route   GET /api/v1/premium/status
// @access  Private
exports.getSubscriptionStatus = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id).select('isPremium premiumExpires');
  const subscription = await PremiumSubscription.findOne({
    user: req.user.id,
    status: 'active'
  });

  res.status(200).json({
    success: true,
    data: {
      isPremium: user.isPremium,
      premiumExpires: user.premiumExpires,
      subscription
    }
  });
});