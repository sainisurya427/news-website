import React, { useState } from 'react';
import { 
  Clock, 
  Eye, 
  Heart, 
  Share2, 
  Bookmark,
  TrendingUp,
  AlertCircle,
  Crown,
  Sparkles
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Article } from '../../types';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';

interface ArticleCardProps {
  article: Article;
  variant?: 'default' | 'featured' | 'compact';
  onArticleClick?: (article: Article) => void;
}

export const ArticleCard: React.FC<ArticleCardProps> = ({ 
  article, 
  variant = 'default',
  onArticleClick
}) => {
  const { state, dispatch } = useApp();
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);

  const handleLike = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsLiked(!isLiked);
    if (!isLiked) {
      dispatch({ type: 'LIKE_ARTICLE', payload: article.id });
    }
  };

  const handleBookmark = (e: React.MouseEvent) => {
    e.stopPropagation();
    setIsBookmarked(!isBookmarked);
  };

  const handleShare = (e: React.MouseEvent) => {
    e.stopPropagation();
    // In a real app, this would open share dialog
    navigator.clipboard.writeText(window.location.origin + '/article/' + article.id);
    dispatch({ type: 'ADD_NOTIFICATION', payload: 'Article link copied to clipboard!' });
  };

  const handleCardClick = () => {
    dispatch({ type: 'ADD_TO_READING_HISTORY', payload: article.id });
    onArticleClick?.(article);
  };

  const getSentimentColor = (sentiment: string) => {
    switch (sentiment) {
      case 'positive': return 'text-green-600 bg-green-100 dark:bg-green-900/20';
      case 'negative': return 'text-red-600 bg-red-100 dark:bg-red-900/20';
      default: return 'text-gray-600 bg-gray-100 dark:bg-gray-800';
    }
  };

  const getCredibilityBadge = (score: number) => {
    if (score >= 90) return { text: 'High', color: 'text-green-600 bg-green-100 dark:bg-green-900/20' };
    if (score >= 70) return { text: 'Medium', color: 'text-yellow-600 bg-yellow-100 dark:bg-yellow-900/20' };
    return { text: 'Low', color: 'text-red-600 bg-red-100 dark:bg-red-900/20' };
  };

  if (variant === 'featured') {
    return (
      <div 
        onClick={handleCardClick}
        className="relative bg-white dark:bg-gray-800 rounded-xl shadow-lg hover:shadow-xl transition-all duration-300 cursor-pointer overflow-hidden group"
      >
        {/* Image */}
        <div className="relative h-64 md:h-80">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
          
          {/* Badges */}
          <div className="absolute top-4 left-4 flex space-x-2">
            <span className="px-2 py-1 bg-red-500 text-white text-xs font-medium rounded-full">
              FEATURED
            </span>
            {article.isPremium && (
              <span className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium rounded-full flex items-center">
                <Crown size={12} className="mr-1" />
                Premium
              </span>
            )}
          </div>

          {/* Content Overlay */}
          <div className="absolute bottom-0 left-0 right-0 p-6 text-white">
            <div className="flex items-center space-x-2 mb-2">
              <span className="px-2 py-1 bg-blue-600 text-xs font-medium rounded-full">
                {article.category.toUpperCase()}
              </span>
              <span className="text-sm opacity-75">
                {formatDistanceToNow(article.publishedAt)} ago
              </span>
            </div>
            
            <h2 className="text-xl md:text-2xl font-bold mb-2 line-clamp-2">
              {article.title}
            </h2>
            
            <p className="text-sm opacity-90 line-clamp-2 mb-4">
              {article.excerpt}
            </p>

            <div className="flex items-center justify-between">
              <div className="flex items-center space-x-4 text-sm">
                <span className="flex items-center space-x-1">
                  <Eye size={16} />
                  <span>{article.views.toLocaleString()}</span>
                </span>
                <span className="flex items-center space-x-1">
                  <Clock size={16} />
                  <span>{article.readTime} min read</span>
                </span>
              </div>
              
              <div className="flex items-center space-x-2">
                <button onClick={handleLike} className="p-2 rounded-full hover:bg-white/20 transition-colors">
                  <Heart size={16} className={isLiked ? 'fill-red-500 text-red-500' : ''} />
                </button>
                <button onClick={handleBookmark} className="p-2 rounded-full hover:bg-white/20 transition-colors">
                  <Bookmark size={16} className={isBookmarked ? 'fill-yellow-500 text-yellow-500' : ''} />
                </button>
                <button onClick={handleShare} className="p-2 rounded-full hover:bg-white/20 transition-colors">
                  <Share2 size={16} />
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  }

  if (variant === 'compact') {
    return (
      <div 
        onClick={handleCardClick}
        className="flex space-x-4 p-4 bg-white dark:bg-gray-800 rounded-lg hover:shadow-md transition-all duration-200 cursor-pointer"
      >
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-20 h-20 object-cover rounded-lg flex-shrink-0"
        />
        
        <div className="flex-1 min-w-0">
          <div className="flex items-center space-x-2 mb-1">
            <span className={cn(
              'px-2 py-0.5 text-xs font-medium rounded-full',
              article.category === 'breaking' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
              article.category === 'technology' ? 'bg-blue-100 text-blue-800 dark:bg-blue-900/20 dark:text-blue-400' :
              'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
            )}>
              {article.category.toUpperCase()}
            </span>
            {article.isPremium && (
              <Crown size={12} className="text-yellow-500" />
            )}
          </div>
          
          <h3 className="font-semibold text-sm text-gray-900 dark:text-white line-clamp-2 mb-1">
            {article.title}
          </h3>
          
          <div className="flex items-center space-x-3 text-xs text-gray-500 dark:text-gray-400">
            <span>{formatDistanceToNow(article.publishedAt)} ago</span>
            <span>{article.readTime} min</span>
            <span className="flex items-center space-x-1">
              <Eye size={12} />
              <span>{article.views.toLocaleString()}</span>
            </span>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div 
      onClick={handleCardClick}
      className="bg-white dark:bg-gray-800 rounded-xl shadow-md hover:shadow-lg transition-all duration-300 cursor-pointer overflow-hidden group"
    >
      {/* Image */}
      <div className="relative h-48">
        <img
          src={article.imageUrl}
          alt={article.title}
          className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
        />
        
        {/* Overlay Badges */}
        <div className="absolute top-3 left-3 flex space-x-2">
          <span className={cn(
            'px-2 py-1 text-xs font-medium rounded-full',
            article.category === 'breaking' ? 'bg-red-500 text-white' :
            article.category === 'technology' ? 'bg-blue-500 text-white' :
            article.category === 'business' ? 'bg-green-500 text-white' :
            article.category === 'science' ? 'bg-purple-500 text-white' :
            'bg-gray-500 text-white'
          )}>
            {article.category.toUpperCase()}
          </span>
          
          {article.isPremium && (
            <span className="px-2 py-1 bg-gradient-to-r from-yellow-400 to-orange-500 text-white text-xs font-medium rounded-full flex items-center">
              <Crown size={12} className="mr-1" />
              Premium
            </span>
          )}
        </div>

        {/* AI Features Badge */}
        {article.summary && (
          <div className="absolute top-3 right-3">
            <span className="px-2 py-1 bg-gradient-to-r from-purple-500 to-pink-500 text-white text-xs font-medium rounded-full flex items-center">
              <Sparkles size={12} className="mr-1" />
              AI
            </span>
          </div>
        )}
      </div>

      {/* Content */}
      <div className="p-6">
        <div className="flex items-center justify-between mb-3">
          <div className="flex items-center space-x-2 text-sm text-gray-500 dark:text-gray-400">
            <span className="font-medium">{article.author}</span>
            <span>•</span>
            <span>{formatDistanceToNow(article.publishedAt)} ago</span>
          </div>
          
          {article.credibilityScore && (
            <span className={cn(
              'px-2 py-1 text-xs font-medium rounded-full',
              getCredibilityBadge(article.credibilityScore).color
            )}>
              {getCredibilityBadge(article.credibilityScore).text} Credibility
            </span>
          )}
        </div>

        <h2 className="font-bold text-lg text-gray-900 dark:text-white line-clamp-2 mb-3">
          {article.title}
        </h2>

        <p className="text-gray-600 dark:text-gray-300 text-sm line-clamp-3 mb-4">
          {article.excerpt}
        </p>

        {/* AI Summary */}
        {article.summary && (
          <div className="p-3 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-lg mb-4">
            <div className="flex items-center space-x-2 mb-2">
              <Sparkles size={16} className="text-purple-600" />
              <span className="text-sm font-medium text-purple-600 dark:text-purple-400">AI Summary</span>
            </div>
            <p className="text-sm text-gray-700 dark:text-gray-300">
              {article.summary}
            </p>
          </div>
        )}

        {/* Sentiment Badge */}
        {article.sentiment && (
          <div className="mb-4">
            <span className={cn(
              'inline-flex items-center px-2 py-1 text-xs font-medium rounded-full',
              getSentimentColor(article.sentiment)
            )}>
              {article.sentiment === 'positive' ? '😊' : article.sentiment === 'negative' ? '😞' : '😐'}
              <span className="ml-1 capitalize">{article.sentiment}</span>
            </span>
          </div>
        )}

        <div className="flex items-center justify-between">
          <div className="flex items-center space-x-4 text-sm text-gray-500 dark:text-gray-400">
            <span className="flex items-center space-x-1">
              <Eye size={16} />
              <span>{article.views.toLocaleString()}</span>
            </span>
            <span className="flex items-center space-x-1">
              <Clock size={16} />
              <span>{article.readTime} min read</span>
            </span>
          </div>

          <div className="flex items-center space-x-2">
            <button 
              onClick={handleLike}
              className={cn(
                'p-2 rounded-full transition-colors',
                isLiked ? 'text-red-500 bg-red-50 dark:bg-red-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              )}
            >
              <Heart size={16} className={isLiked ? 'fill-current' : ''} />
            </button>
            
            <button 
              onClick={handleBookmark}
              className={cn(
                'p-2 rounded-full transition-colors',
                isBookmarked ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-700'
              )}
            >
              <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
            </button>
            
            <button 
              onClick={handleShare}
              className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-700 transition-colors"
            >
              <Share2 size={16} />
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};