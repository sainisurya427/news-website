const Article = require('../models/Article');
const Category = require('../models/Category');
const ErrorResponse = require('../utils/errorResponse');
const asyncHandler = require('../middleware/async');
const APIFeatures = require('../utils/apiFeatures');
const { generateSummary, analyzeSentiment } = require('../services/aiService');

// @desc    Get all articles
// @route   GET /api/v1/articles
// @access  Public
exports.getArticles = asyncHandler(async (req, res, next) => {
  const features = new APIFeatures(Article.find(), req.query)
    .filter()
    .sort()
    .limitFields()
    .paginate();
  
  const articles = await features.query
    .populate({
      path: 'category',
      select: 'name slug icon color'
    })
    .populate({
      path: 'author',
      select: 'name avatar'
    });

  res.status(200).json({
    success: true,
    count: articles.length,
    data: articles
  });
});

// @desc    Get single article
// @route   GET /api/v1/articles/:id
// @access  Public
exports.getArticle = asyncHandler(async (req, res, next) => {
  const article = await Article.findById(req.params.id)
    .populate({
      path: 'category',
      select: 'name slug icon color'
    })
    .populate({
      path: 'author',
      select: 'name avatar'
    })
    .populate({
      path: 'comments',
      populate: {
        path: 'user',
        select: 'name avatar'
      }
    });

  if (!article) {
    return next(
      new ErrorResponse(`Article not found with id of ${req.params.id}`, 404)
    );
  }

  // Check premium access
  if (article.isPremium && (!req.user || !req.user.isPremium)) {
    return next(
      new ErrorResponse('Premium subscription required to view this content', 403)
    );
  }

  // Increment views
  article.views += 1;
  await article.save();

  res.status(200).json({
    success: true,
    data: article
  });
});

// @desc    Create article
// @route   POST /api/v1/articles
// @access  Private (Publisher/Admin)
exports.createArticle = asyncHandler(async (req, res, next) => {
  // Add user to req.body
  req.body.author = req.user.id;

  // Generate AI summary if not provided
  if (!req.body.summary) {
    req.body.summary = await generateSummary(req.body.content);
  }

  // Analyze sentiment if not provided
  if (!req.body.sentiment) {
    req.body.sentiment = await analyzeSentiment(req.body.content);
  }

  const article = await Article.create(req.body);

  // Update category article count
  await Category.findByIdAndUpdate(req.body.category, {
    $inc: { articleCount: 1 }
  });

  res.status(201).json({
    success: true,
    data: article
  });
});

// @desc    Update article
// @route   PUT /api/v1/articles/:id
// @access  Private (Publisher/Admin)
exports.updateArticle = asyncHandler(async (req, res, next) => {
  let article = await Article.findById(req.params.id);

  if (!article) {
    return next(
      new ErrorResponse(`Article not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is article owner or admin
  if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to update this article`,
        401
      )
    );
  }

  // Generate AI summary if content changed and summary not provided
  if (req.body.content && !req.body.summary) {
    req.body.summary = await generateSummary(req.body.content);
  }

  // Analyze sentiment if content changed and sentiment not provided
  if (req.body.content && !req.body.sentiment) {
    req.body.sentiment = await analyzeSentiment(req.body.content);
  }

  article = await Article.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
    runValidators: true
  });

  res.status(200).json({
    success: true,
    data: article
  });
});

// @desc    Delete article
// @route   DELETE /api/v1/articles/:id
// @access  Private (Publisher/Admin)
exports.deleteArticle = asyncHandler(async (req, res, next) => {
  const article = await Article.findById(req.params.id);

  if (!article) {
    return next(
      new ErrorResponse(`Article not found with id of ${req.params.id}`, 404)
    );
  }

  // Make sure user is article owner or admin
  if (article.author.toString() !== req.user.id && req.user.role !== 'admin') {
    return next(
      new ErrorResponse(
        `User ${req.user.id} is not authorized to delete this article`,
        401
      )
    );
  }

  await article.remove();

  // Update category article count
  await Category.findByIdAndUpdate(article.category, {
    $inc: { articleCount: -1 }
  });

  res.status(200).json({
    success: true,
    data: {}
  });
});

// @desc    Like article
// @route   PUT /api/v1/articles/:id/like
// @access  Private
exports.likeArticle = asyncHandler(async (req, res, next) => {
  const article = await Article.findById(req.params.id);

  if (!article) {
    return next(
      new ErrorResponse(`Article not found with id of ${req.params.id}`, 404)
    );
  }

  // Check if user already liked
  const isLiked = article.likes.includes(req.user.id);

  if (isLiked) {
    // Unlike
    article.likes = article.likes.filter(
      id => id.toString() !== req.user.id.toString()
    );
    article.likesCount -= 1;
  } else {
    // Like
    article.likes.push(req.user.id);
    article.likesCount += 1;
  }

  await article.save();

  res.status(200).json({
    success: true,
    data: article
  });
});

// @desc    Add to reading list
// @route   PUT /api/v1/articles/:id/readinglist
// @access  Private
exports.addToReadingList = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  // Check if article is already in reading list
  const isInList = user.readingList.includes(req.params.id);

  if (isInList) {
    // Remove from reading list
    user.readingList = user.readingList.filter(
      id => id.toString() !== req.params.id.toString()
    );
  } else {
    // Add to reading list
    user.readingList.push(req.params.id);
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: user.readingList
  });
});

// @desc    Bookmark article
// @route   PUT /api/v1/articles/:id/bookmark
// @access  Private
exports.bookmarkArticle = asyncHandler(async (req, res, next) => {
  const user = await User.findById(req.user.id);

  // Check if article is already bookmarked
  const isBookmarked = user.bookmarks.includes(req.params.id);

  if (isBookmarked) {
    // Remove bookmark
    user.bookmarks = user.bookmarks.filter(
      id => id.toString() !== req.params.id.toString()
    );
  } else {
    // Add bookmark
    user.bookmarks.push(req.params.id);
  }

  await user.save();

  res.status(200).json({
    success: true,
    data: user.bookmarks
  });
});

// @desc    Get trending articles
// @route   GET /api/v1/articles/trending
// @access  Public
exports.getTrendingArticles = asyncHandler(async (req, res, next) => {
  const articles = await Article.find()
    .sort('-views -likesCount -commentCount')
    .limit(10)
    .populate({
      path: 'category',
      select: 'name slug icon color'
    })
    .populate({
      path: 'author',
      select: 'name avatar'
    });

  res.status(200).json({
    success: true,
    count: articles.length,
    data: articles
  });
});

// @desc    Search articles
// @route   GET /api/v1/articles/search
// @access  Public
exports.searchArticles = asyncHandler(async (req, res, next) => {
  const { query } = req.query;

  if (!query) {
    return next(new ErrorResponse('Please provide a search query', 400));
  }

  const articles = await Article.find({
    $or: [
      { title: { $regex: query, $options: 'i' } },
      { excerpt: { $regex: query, $options: 'i' } },
      { content: { $regex: query, $options: 'i' } },
      { tags: { $regex: query, $options: 'i' } }
    ]
  })
    .populate({
      path: 'category',
      select: 'name slug icon color'
    })
    .populate({
      path: 'author',
      select: 'name avatar'
    });

  res.status(200).json({
    success: true,
    count: articles.length,
    data: articles
  });
});