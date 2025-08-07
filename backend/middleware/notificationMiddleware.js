const Notification = require('../models/Notification');
const { createNotification } = require('../utils/notificationUtils');

// Middleware to send notification when article is published
exports.notifyArticlePublished = asyncHandler(async (req, res, next) => {
  // Only send notification if article is being published for the first time
  if (!req.body.publishedAt && req.method === 'PUT') {
    const article = await Article.findById(req.params.id);
    if (article && !article.publishedAt) {
      // This is a new publication
      res.on('finish', async () => {
        if (res.statusCode < 400) {
          await createNotification(
            req.user.id,
            'Article Published',
            `Your article "${req.body.title}" has been published`,
            'article',
            `/articles/${req.params.id}`
          );
        }
      });
    }
  }
  next();
});

// Middleware to send notification when comment is received
exports.notifyCommentReceived = asyncHandler(async (req, res, next) => {
  res.on('finish', async () => {
    if (res.statusCode < 400) {
      const article = await Article.findById(req.params.articleId);
      if (article && article.author.toString() !== req.user.id) {
        await createNotification(
          article.author,
          'New Comment',
          `${req.user.name} commented on your article "${article.title}"`,
          'comment',
          `/articles/${req.params.articleId}`
        );
      }
    }
  });
  next();
});