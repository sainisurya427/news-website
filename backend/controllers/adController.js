const AdCampaign = require('../models/AdCampaign');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get all active ad campaigns
// @route   GET /api/v1/ads
// @access  Public
exports.getAdCampaigns = asyncHandler(async (req, res, next) => {
  const campaigns = await AdCampaign.find({ 
    isActive: true,
    startsAt: { $lte: Date.now() },
    endsAt: { $gte: Date.now() }
  })
  .sort('-priority')
  .limit(3);

  res.status(200).json({
    success: true,
    count: campaigns.length,
    data: campaigns
  });
});

// @desc    Create ad campaign
// @route   POST /api/v1/ads
// @access  Private (Admin/Advertiser)
exports.createAdCampaign = asyncHandler(async (req, res, next) => {
  // Add advertiser to req.body
  req.body.advertiser = req.user.id;

  const campaign = await AdCampaign.create(req.body);

  res.status(201).json({
    success: true,
    data: campaign
  });
});

// @desc    Track ad impression
// @route   POST /api/v1/ads/:id/impression
// @access  Public
exports.trackImpression = asyncHandler(async (req, res, next) => {
  const campaign = await AdCampaign.findByIdAndUpdate(
    req.params.id,
    {
      $inc: { impressions: 1 },
      $set: { lastImpressionAt: Date.now() }
    },
    { new: true }
  );

  if (!campaign) {
    return next(
      new ErrorResponse(`Ad campaign not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: campaign
  });
});

// @desc    Track ad click
// @route   POST /api/v1/ads/:id/click
// @access  Public
exports.trackClick = asyncHandler(async (req, res, next) => {
  const campaign = await AdCampaign.findByIdAndUpdate(
    req.params.id,
    {
      $inc: { clicks: 1 },
      $set: { lastClickedAt: Date.now() }
    },
    { new: true }
  );

  if (!campaign) {
    return next(
      new ErrorResponse(`Ad campaign not found with id of ${req.params.id}`, 404)
    );
  }

  res.status(200).json({
    success: true,
    data: campaign
  });
});

// @desc    Get campaign analytics
// @route   GET /api/v1/ads/:id/analytics
// @access  Private (Admin/Advertiser)
exports.getCampaignAnalytics = asyncHandler(async (req, res, next) => {
  const campaign = await AdCampaign.findById(req.params.id);

  if (!campaign) {
    return next(
      new ErrorResponse(`Ad campaign not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is campaign owner or admin
  if (campaign.advertiser.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to access this campaign`,
        401
      )
    );
  }

  // Calculate CTR (Click Through Rate)
  const ctr = campaign.impressions > 0 
    ? (campaign.clicks / campaign.impressions) * 100 
    : 0;

  res.status(200).json({
    success: true,
    data: {
      ...campaign.toObject(),
      ctr: ctr.toFixed(2)
    }
  });
});