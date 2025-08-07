const mongoose = require('mongoose');
const slugify = require('slugify');

const ArticleSchema = new mongoose.Schema({
  title: {
    type: String,
    required: [true, 'Please add a title'],
    trim: true,
    maxlength: [100, 'Title cannot be more than 100 characters']
  },
  slug: String,
  excerpt: {
    type: String,
    required: [true, 'Please add an excerpt'],
    maxlength: [200, 'Excerpt cannot be more than 200 characters']
  },
  content: {
    type: String,
    required: [true, 'Please add content']
  },
  summary: String,
  sentiment: {
    type: String,
    enum: ['positive', 'neutral', 'negative']
  },
  credibilityScore: {
    type: Number,
    min: [0, 'Score must be at least 0'],
    max: [100, 'Score must be at most 100']
  },
  imageUrl: {
    type: String,
    required: [true, 'Please add an image URL']
  },
  isPremium: {
    type: Boolean,
    default: false
  },
  category: {
    type: mongoose.Schema.ObjectId,
    ref: 'Category',
    required: true
  },
  tags: [String],
  views: {
    type: Number,
    default: 0
  },
  likes: [{
    type: mongoose.Schema.ObjectId,
    ref: 'User'
  }],
  likesCount: {
    type: Number,
    default: 0
  },
  commentCount: {
    type: Number,
    default: 0
  },
  author: {
    type: mongoose.Schema.ObjectId,
    ref: 'User',
    required: true
  },
  source: {
    type: String,
    required: [true, 'Please add a source']
  },
  readTime: {
    type: Number,
    required: [true, 'Please add read time']
  },
  publishedAt: {
    type: Date,
    default: Date.now
  },
  updatedAt: Date
}, {
  toJSON: { virtuals: true },
  toObject: { virtuals: true }
});

// Create article slug from the title
ArticleSchema.pre('save', function(next) {
  this.slug = slugify(this.title, { lower: true });
  next();
});

// Cascade delete comments when an article is deleted
ArticleSchema.pre('remove', async function(next) {
  await this.model('Comment').deleteMany({ article: this._id });
  next();
});

// Reverse populate with virtuals
ArticleSchema.virtual('comments', {
  ref: 'Comment',
  localField: '_id',
  foreignField: 'article',
  justOne: false
});

module.exports = mongoose.model('Article', ArticleSchema);