const express = require('express');
const {
  getArticles,
  getArticle,
  createArticle,
  updateArticle,
  deleteArticle,
  likeArticle,
  addToReadingList,
  bookmarkArticle,
  getTrendingArticles,
  searchArticles
} = require('../controllers/articleController');
const { protect, authorize } = require('../middleware/auth');
const advancedResults = require('../middleware/advancedResults');
const Article = require('../models/Article');

const router = express.Router();

router.route('/')
  .get(advancedResults(Article, [
    { path: 'category', select: 'name icon color' },
    { path: 'author', select: 'name avatar' }
  ]), getArticles)
  .post(protect, authorize('publisher', 'admin'), createArticle);

router.route('/trending')
  .get(getTrendingArticles);

router.route('/search')
  .get(searchArticles);

router.route('/:id')
  .get(getArticle)
  .put(protect, authorize('publisher', 'admin'), updateArticle)
  .delete(protect, authorize('publisher', 'admin'), deleteArticle);

router.route('/:id/like')
  .put(protect, likeArticle);

router.route('/:id/readinglist')
  .put(protect, addToReadingList);

router.route('/:id/bookmark')
  .put(protect, bookmarkArticle);

module.exports = router;