const ReadingHistory = require('../models/ReadingHistory');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');

// @desc    Get reading history
// @route   GET /api/v1/history
// @access  Private
exports.getReadingHistory = asyncHandler(async (req, res, next) => {
  const history = await ReadingHistory.find({ user: req.user.id })
    .sort('-readAt')
    .populate({
      path: 'article',
      select: 'title excerpt imageUrl category readTime',
      populate: {
        path: 'category',
        select: 'name'
      }
    });

  res.status(200).json({
    success: true,
    count: history.length,
    data: history
  });
});

// @desc    Add to reading history
// @route   POST /api/v1/history
// @access  Private
exports.addToHistory = asyncHandler(async (req, res, next) => {
  // Check if already exists
  const existing = await ReadingHistory.findOne({
    user: req.user.id,
    article: req.body.article
  });

  if (existing) {
    // Update existing record
    existing.readAt = Date.now();
    existing.readTime = req.body.readTime;
    await existing.save();
    return res.status(200).json({
      success: true,
      data: existing
    });
  }

  // Create new record
  req.body.user = req.user.id;
  const history = await ReadingHistory.create(req.body);

  res.status(201).json({
    success: true,
    data: history
  });
});

// @desc    Clear reading history
// @route   DELETE /api/v1/history
// @access  Private
exports.clearHistory = asyncHandler(async (req, res, next) => {
  await ReadingHistory.deleteMany({ user: req.user.id });

  res.status(200).json({
    success: true,
    data: {}
  });
});