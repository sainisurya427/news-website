const express = require('express');
const {
  getPlans,
  subscribe,
  cancelSubscription,
  getSubscriptionStatus
} = require('../controllers/premiumController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/plans')
  .get(getPlans);

router.route('/subscribe')
  .post(protect, subscribe);

router.route('/cancel')
  .put(protect, cancelSubscription);

router.route('/status')
  .get(protect, getSubscriptionStatus);

module.exports = router;