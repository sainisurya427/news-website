const express = require('express');
const {
  getAdCampaigns,
  createAdCampaign,
  trackImpression,
  trackClick,
  getCampaignAnalytics
} = require('../controllers/adController');
const { protect, authorize } = require('../middleware/auth');

const router = express.Router();

router.route('/')
  .get(getAdCampaigns)
  .post(protect, authorize('admin', 'advertiser'), createAdCampaign);

router.route('/:id/impression')
  .post(trackImpression);

router.route('/:id/click')
  .post(trackClick);

router.route('/:id/analytics')
  .get(protect, authorize('admin', 'advertiser'), getCampaignAnalytics);

module.exports = router;