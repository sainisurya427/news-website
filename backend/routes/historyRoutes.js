const express = require('express');
const {
  getReadingHistory,
  addToHistory,
  clearHistory
} = require('../controllers/historyController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.use(protect);

router.route('/')
  .get(getReadingHistory)
  .post(addToHistory)
  .delete(clearHistory);

module.exports = router;