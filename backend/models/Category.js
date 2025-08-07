const mongoose = require('mongoose');
const slugify = require('slugify');

const CategorySchema = new mongoose.Schema({
  name: {
    type: String,
    required: [true, 'Please add a category name'],
    unique: true,
    trim: true,
    maxlength: [50, 'Category name cannot be more than 50 characters']
  },
  slug: String,
  description: {
    type: String,
    maxlength: [500, 'Description cannot be more than 500 characters']
  },
  icon: {
    type: String,
    default: 'newspaper',
    enum: [
      'newspaper', 'trending-up', 'zap', 'smartphone', 'heart', 
      'trophy', 'film', 'users', 'atom', 'book-open'
    ]
  },
  color: {
    type: String,
    default: '#6B7280',
    validate: {
      validator: function(v) {
        return /^#([0-9a-f]{3}){1,2}$/i.test(v);
      },
      message: props => `${props.value} is not a valid hex color code!`
    }
  },
  articleCount: {
    type: Number,
    default: 0
  },
  isFeatured: {
    type: Boolean,
    default: false
  },
  createdAt: {
    type: Date,
    default: Date.now
  }
});

// Create category slug from the name
CategorySchema.pre('save', function(next) {
  this.slug = slugify(this.name, { lower: true });
  next();
});

module.exports = mongoose.model('Category', CategorySchema);