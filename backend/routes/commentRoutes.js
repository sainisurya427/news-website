const express = require('express');
const {
  getComments,
  addComment,
  replyToComment,
  likeComment,
  deleteComment
} = require('../controllers/commentController');
const { protect } = require('../middleware/auth');

const router = express.Router();

router.route('/article/:articleId')
  .get(getComments)
  .post(protect, addComment);

router.route('/:commentId/reply')
  .post(protect, replyToComment);

router.route('/:commentId/like')
  .put(protect, likeComment);

router.route('/:commentId')
  .delete(protect, deleteComment);

module.exports = router;