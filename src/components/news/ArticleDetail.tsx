import React, { useState, useEffect } from 'react';
import { 
  Clock, 
  Eye, 
  Heart, 
  Share2, 
  Bookmark,
  ArrowLeft,
  MessageCircle,
  TrendingUp,
  User,
  Sparkles,
  ThumbsUp,
  ThumbsDown,
  Send
} from 'lucide-react';
import { formatDistanceToNow } from 'date-fns';
import { Article, Comment, Poll } from '../../types';
import { useApp } from '../../context/AppContext';
import { mockComments, mockPolls } from '../../utils/mockData';
import { generateSummary, analyzeSentiment } from '../../utils/aiSimulation';
import { cn } from '../../utils/cn';

interface ArticleDetailProps {
  article: Article;
  onBack: () => void;
}

export const ArticleDetail: React.FC<ArticleDetailProps> = ({ article, onBack }) => {
  const { state, dispatch } = useApp();
  const [isLiked, setIsLiked] = useState(false);
  const [isBookmarked, setIsBookmarked] = useState(false);
  const [comments, setComments] = useState<Comment[]>([]);
  const [newComment, setNewComment] = useState('');
  const [poll] = useState<Poll | null>(mockPolls.find(p => p.articleId === article.id) || null);
  const [selectedPollOption, setSelectedPollOption] = useState<string>('');
  const [hasVoted, setHasVoted] = useState(false);
  const [aiSummary, setAiSummary] = useState<string>('');
  const [isGeneratingSummary, setIsGeneratingSummary] = useState(false);

  useEffect(() => {
    // Load comments for this article
    setComments(mockComments.filter(c => c.articleId === article.id));
  }, [article.id]);

  const handleLike = () => {
    setIsLiked(!isLiked);
    if (!isLiked) {
      dispatch({ type: 'LIKE_ARTICLE', payload: article.id });
    }
  };

  const handleShare = () => {
    navigator.clipboard.writeText(window.location.origin + '/article/' + article.id);
    dispatch({ type: 'ADD_NOTIFICATION', payload: 'Article link copied to clipboard!' });
  };

  const handleCommentSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newComment.trim() || !state.user) return;

    const comment: Comment = {
      id: Date.now().toString(),
      articleId: article.id,
      userId: state.user.id,
      userName: state.user.name,
      userAvatar: state.user.avatar,
      content: newComment,
      createdAt: new Date(),
      likes: 0,
      replies: [],
      sentiment: await analyzeSentiment(newComment),
    };

    setComments([comment, ...comments]);
    setNewComment('');
  };

  const handlePollVote = () => {
    if (!selectedPollOption || hasVoted) return;
    setHasVoted(true);
    // In a real app, this would update the poll data on the server
  };

  const generateAiSummary = async () => {
    if (aiSummary || isGeneratingSummary) return;
    
    setIsGeneratingSummary(true);
    try {
      const summary = await generateSummary(article.content);
      setAiSummary(summary);
    } catch (error) {
      dispatch({ type: 'ADD_NOTIFICATION', payload: 'Failed to generate AI summary' });
    } finally {
      setIsGeneratingSummary(false);
    }
  };

  return (
    <article className="max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center space-x-4 mb-8">
        <button
          onClick={onBack}
          className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
        >
          <ArrowLeft size={20} />
        </button>
        <div className="flex-1">
          <div className="flex items-center space-x-3 text-sm text-gray-500 dark:text-gray-400">
            <span className={cn(
              'px-3 py-1 rounded-full text-white font-medium',
              article.category === 'breaking' ? 'bg-red-500' :
              article.category === 'technology' ? 'bg-blue-500' :
              article.category === 'business' ? 'bg-green-500' :
              article.category === 'science' ? 'bg-purple-500' :
              'bg-gray-500'
            )}>
              {article.category.toUpperCase()}
            </span>
            <span>{formatDistanceToNow(article.publishedAt)} ago</span>
            <span>•</span>
            <span>{article.readTime} min read</span>
          </div>
        </div>
      </div>

      {/* Title and Author */}
      <header className="mb-8">
        <h1 className="text-3xl md:text-4xl font-bold text-gray-900 dark:text-white leading-tight mb-6">
          {article.title}
        </h1>
        
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div className="flex items-center space-x-4">
            <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
              <User className="text-white" size={20} />
            </div>
            <div>
              <p className="font-semibold text-gray-900 dark:text-white">{article.author}</p>
              <p className="text-sm text-gray-500 dark:text-gray-400">{article.source}</p>
            </div>
          </div>

          <div className="flex items-center space-x-2">
            <span className="flex items-center space-x-1 text-sm text-gray-500 dark:text-gray-400">
              <Eye size={16} />
              <span>{article.views.toLocaleString()} views</span>
            </span>
            <span className="text-gray-300 dark:text-gray-600">•</span>
            <div className="flex items-center space-x-2">
              <button
                onClick={handleLike}
                className={cn(
                  'flex items-center space-x-1 px-3 py-1 rounded-full transition-colors',
                  isLiked ? 'bg-red-50 text-red-600 dark:bg-red-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                <Heart size={16} className={isLiked ? 'fill-current' : ''} />
                <span className="text-sm">{article.likes + (isLiked ? 1 : 0)}</span>
              </button>

              <button
                onClick={() => setIsBookmarked(!isBookmarked)}
                className={cn(
                  'p-2 rounded-full transition-colors',
                  isBookmarked ? 'text-yellow-500 bg-yellow-50 dark:bg-yellow-900/20' : 'hover:bg-gray-100 dark:hover:bg-gray-800'
                )}
              >
                <Bookmark size={16} className={isBookmarked ? 'fill-current' : ''} />
              </button>

              <button
                onClick={handleShare}
                className="p-2 rounded-full hover:bg-gray-100 dark:hover:bg-gray-800 transition-colors"
              >
                <Share2 size={16} />
              </button>
            </div>
          </div>
        </div>
      </header>

      {/* Featured Image */}
      {article.imageUrl && (
        <div className="mb-8">
          <img
            src={article.imageUrl}
            alt={article.title}
            className="w-full h-64 md:h-96 object-cover rounded-xl shadow-lg"
          />
        </div>
      )}

      {/* AI Summary Section */}
      <div className="mb-8 p-6 bg-gradient-to-r from-purple-50 to-pink-50 dark:from-purple-900/20 dark:to-pink-900/20 rounded-xl border border-purple-200 dark:border-purple-800">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center space-x-2">
            <Sparkles className="text-purple-600" size={20} />
            <h3 className="font-semibold text-purple-600 dark:text-purple-400">AI-Powered Summary</h3>
          </div>
          {!aiSummary && !article.summary && (
            <button
              onClick={generateAiSummary}
              disabled={isGeneratingSummary}
              className="px-4 py-2 bg-gradient-to-r from-purple-600 to-pink-600 text-white rounded-lg font-medium hover:from-purple-700 hover:to-pink-700 disabled:opacity-50 transition-all duration-200"
            >
              {isGeneratingSummary ? 'Generating...' : 'Generate Summary'}
            </button>
          )}
        </div>
        
        {(aiSummary || article.summary) && (
          <p className="text-gray-700 dark:text-gray-300 leading-relaxed">
            {aiSummary || article.summary}
          </p>
        )}
        
        {isGeneratingSummary && (
          <div className="flex items-center space-x-2 text-purple-600">
            <div className="animate-spin rounded-full h-4 w-4 border-b-2 border-purple-600"></div>
            <span className="text-sm">AI is analyzing the article...</span>
          </div>
        )}
      </div>

      {/* Article Content */}
      <div className="prose prose-lg max-w-none mb-12 dark:prose-invert">
        <p className="text-xl text-gray-700 dark:text-gray-300 leading-relaxed mb-8">
          {article.excerpt}
        </p>
        
        <div className="text-gray-800 dark:text-gray-200 leading-relaxed">
          {article.content.split('\n').map((paragraph, index) => (
            <p key={index} className="mb-6">
              {paragraph}
            </p>
          ))}
        </div>
      </div>

      {/* Poll Section */}
      {poll && (
        <div className="mb-12 p-6 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700 shadow-sm">
          <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">Reader Poll</h3>
          <p className="text-gray-700 dark:text-gray-300 mb-6">{poll.question}</p>
          
          <div className="space-y-3 mb-6">
            {poll.options.map(option => {
              const percentage = poll.totalVotes > 0 ? (option.votes / poll.totalVotes) * 100 : 0;
              
              return (
                <div key={option.id} className="relative">
                  <label className="flex items-center space-x-3 p-3 rounded-lg border-2 border-gray-200 dark:border-gray-600 hover:border-blue-300 dark:hover:border-blue-500 cursor-pointer transition-colors">
                    <input
                      type="radio"
                      name="poll"
                      value={option.id}
                      checked={selectedPollOption === option.id}
                      onChange={(e) => setSelectedPollOption(e.target.value)}
                      disabled={hasVoted}
                      className="text-blue-600"
                    />
                    <div className="flex-1">
                      <span className="text-gray-900 dark:text-white">{option.text}</span>
                      {hasVoted && (
                        <div className="mt-2">
                          <div className="flex justify-between text-sm text-gray-500 dark:text-gray-400 mb-1">
                            <span>{percentage.toFixed(1)}%</span>
                            <span>{option.votes} votes</span>
                          </div>
                          <div className="w-full bg-gray-200 dark:bg-gray-700 rounded-full h-2">
                            <div
                              className="bg-blue-600 h-2 rounded-full transition-all duration-500"
                              style={{ width: `${percentage}%` }}
                            />
                          </div>
                        </div>
                      )}
                    </div>
                  </label>
                </div>
              );
            })}
          </div>

          {!hasVoted && selectedPollOption && (
            <button
              onClick={handlePollVote}
              className="px-6 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 transition-colors"
            >
              Vote
            </button>
          )}

          {hasVoted && (
            <p className="text-sm text-gray-500 dark:text-gray-400">
              Total votes: {poll.totalVotes.toLocaleString()} • Poll ends {formatDistanceToNow(poll.endsAt)} from now
            </p>
          )}
        </div>
      )}

      {/* Comments Section */}
      <div className="mb-12">
        <h3 className="font-bold text-xl text-gray-900 dark:text-white mb-6 flex items-center">
          <MessageCircle className="mr-2" size={24} />
          Comments ({comments.length})
        </h3>

        {/* Comment Form */}
        {state.user && (
          <form onSubmit={handleCommentSubmit} className="mb-8 p-4 bg-gray-50 dark:bg-gray-800 rounded-xl">
            <div className="flex items-start space-x-4">
              {state.user.avatar ? (
                <img
                  src={state.user.avatar}
                  alt={state.user.name}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-purple-500 rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
              )}
              <div className="flex-1">
                <textarea
                  value={newComment}
                  onChange={(e) => setNewComment(e.target.value)}
                  placeholder="Share your thoughts..."
                  rows={3}
                  className="w-full p-3 border border-gray-300 dark:border-gray-600 rounded-lg resize-none focus:ring-2 focus:ring-blue-500 focus:border-transparent dark:bg-gray-700 dark:text-white"
                />
                <div className="flex justify-end mt-3">
                  <button
                    type="submit"
                    disabled={!newComment.trim()}
                    className="flex items-center space-x-2 px-4 py-2 bg-blue-600 text-white rounded-lg font-medium hover:bg-blue-700 disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
                  >
                    <Send size={16} />
                    <span>Post Comment</span>
                  </button>
                </div>
              </div>
            </div>
          </form>
        )}

        {/* Comments List */}
        <div className="space-y-6">
          {comments.map(comment => (
            <div key={comment.id} className="flex items-start space-x-4 p-4 bg-white dark:bg-gray-800 rounded-xl border border-gray-200 dark:border-gray-700">
              {comment.userAvatar ? (
                <img
                  src={comment.userAvatar}
                  alt={comment.userName}
                  className="w-10 h-10 rounded-full object-cover"
                />
              ) : (
                <div className="w-10 h-10 bg-gradient-to-br from-gray-400 to-gray-600 rounded-full flex items-center justify-center">
                  <User size={16} className="text-white" />
                </div>
              )}
              
              <div className="flex-1">
                <div className="flex items-center space-x-2 mb-2">
                  <span className="font-semibold text-gray-900 dark:text-white">
                    {comment.userName}
                  </span>
                  <span className="text-sm text-gray-500 dark:text-gray-400">
                    {formatDistanceToNow(comment.createdAt)} ago
                  </span>
                  {comment.sentiment && (
                    <span className={cn(
                      'px-2 py-0.5 text-xs rounded-full',
                      comment.sentiment === 'positive' ? 'bg-green-100 text-green-800 dark:bg-green-900/20 dark:text-green-400' :
                      comment.sentiment === 'negative' ? 'bg-red-100 text-red-800 dark:bg-red-900/20 dark:text-red-400' :
                      'bg-gray-100 text-gray-800 dark:bg-gray-700 dark:text-gray-300'
                    )}>
                      {comment.sentiment === 'positive' ? '😊' : comment.sentiment === 'negative' ? '😞' : '😐'}
                    </span>
                  )}
                </div>
                
                <p className="text-gray-700 dark:text-gray-300 mb-3">{comment.content}</p>
                
                <div className="flex items-center space-x-4 text-sm">
                  <button className="flex items-center space-x-1 text-gray-500 hover:text-blue-600 transition-colors">
                    <ThumbsUp size={16} />
                    <span>{comment.likes}</span>
                  </button>
                  <button className="text-gray-500 hover:text-blue-600 transition-colors">
                    Reply
                  </button>
                </div>
              </div>
            </div>
          ))}
        </div>

        {comments.length === 0 && (
          <div className="text-center py-8 text-gray-500 dark:text-gray-400">
            <MessageCircle size={48} className="mx-auto mb-4 opacity-50" />
            <p>No comments yet. Be the first to share your thoughts!</p>
          </div>
        )}
      </div>
    </article>
  );
};