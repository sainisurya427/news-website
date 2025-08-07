const Comment = require('../models/Comment');
const Article = require('../models/Article');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const { analyzeSentiment } = require('../services/aiService');

// @desc    Get comments for article
// @route   GET /api/v1/comments/article/:articleId
// @access  Public
exports.getComments = asyncHandler(async (req, res, next) => {
  const comments = await Comment.find({ article: req.params.articleId })
    .sort('-createdAt')
    .populate({
      path: 'user',
      select: 'name avatar'
    })
    .populate({
      path: 'replies.user',
      select: 'name avatar'
    });

  res.status(200).json({
    success: true,
    count: comments.length,
    data: comments
  });
});

// @desc    Add comment
// @route   POST /api/v1/comments/article/:articleId
// @access  Private
exports.addComment = asyncHandler(async (req, res, next) => {
  req.body.article = req.params.articleId;
  req.body.user = req.user.id;

  // Analyze sentiment
  const sentiment = await analyzeSentiment(req.body.content);

  const comment = await Comment.create({
    ...req.body,
    sentiment
  });

  // Update article comment count
  await Article.findByIdAndUpdate(req.params.articleId, {
    $inc: { commentCount: 1 }
  });

  res.status(201).json({
    success: true,
    data: comment
  });
});

// @desc    Reply to comment
// @route   POST /api/v1/comments/:commentId/reply
// @access  Private
exports.replyToComment = asyncHandler(async (req, res, next) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return next(
      new ErrorResponse(`Comment not found with id of ${req.params.commentId}`, 404)
    );
  }

  // Analyze sentiment
  const sentiment = await analyzeSentiment(req.body.content);

  const reply = {
    user: req.user.id,
    content: req.body.content,
    sentiment,
    createdAt: Date.now()
  };

  comment.replies.push(reply);
  await comment.save();

  res.status(200).json({
    success: true,
    data: comment
  });
});

// @desc    Like comment
// @route   PUT /api/v1/comments/:commentId/like
// @access  Private
exports.likeComment = asyncHandler(async (req, res, next) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return next(
      new ErrorResponse(`Comment not found with id of ${req.params.commentId}`, 404)
    );
  }

  // Check if user already liked
  const isLiked = comment.likes.includes(req.user.id);

  if (isLiked) {
    // Unlike
    comment.likes = comment.likes.filter(
      id => id.toString() !== req.user.id.toString()
    );
  } else {
    // Like
    comment.likes.push(req.user.id);
  }

  await comment.save();

  res.status(200).json({
    success: true,
    data: comment
  });
});

// @desc    Delete comment
// @route   DELETE /api/v1/comments/:commentId
// @access  Private
exports.deleteComment = asyncHandler(async (req, res, next) => {
  const comment = await Comment.findById(req.params.commentId);

  if (!comment) {
    return next(
      new ErrorResponse(`Comment not found with id of ${req.params.commentId}`, 404)
    );
  }

  // Make sure user is comment owner or admin
  if (comment.user.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to delete this comment`,
        401
      )
    );
  }

  await comment.remove();

  // Update article comment count
  await Article.findByIdAndUpdate(comment.article, {
    $inc: { commentCount: -1 }
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});