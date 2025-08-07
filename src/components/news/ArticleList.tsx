import React, { useMemo } from 'react';
import { ArticleCard } from './ArticleCard';
import { useApp } from '../../context/AppContext';
import { Article } from '../../types';

export const ArticleList: React.FC = () => {
  const { state } = useApp();
  const { articles, currentCategory, searchQuery } = state;

  const filteredArticles = useMemo(() => {
    let filtered = articles;

    // Filter by category
    if (currentCategory !== 'all' && currentCategory !== 'trending') {
      filtered = filtered.filter(article => article.category === currentCategory);
    }

    // Filter by search query
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(article =>
        article.title.toLowerCase().includes(query) ||
        article.excerpt.toLowerCase().includes(query) ||
        article.tags.some(tag => tag.toLowerCase().includes(query)) ||
        article.author.toLowerCase().includes(query)
      );
    }

    // Sort trending articles by engagement
    if (currentCategory === 'trending') {
      filtered = filtered
        .sort((a, b) => (b.views + b.likes * 10 + b.shares * 5) - (a.views + a.likes * 10 + a.shares * 5))
        .slice(0, 10);
    } else {
      // Sort by publication date for other categories
      filtered = filtered.sort((a, b) => 
        new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
    }

    return filtered;
  }, [articles, currentCategory, searchQuery]);

  const featuredArticle = filteredArticles[0];
  const regularArticles = filteredArticles.slice(1);

  if (filteredArticles.length === 0) {
    return (
      <div className="text-center py-16">
        <div className="w-24 h-24 mx-auto mb-6 bg-gray-100 dark:bg-gray-800 rounded-full flex items-center justify-center">
          <span className="text-3xl">📰</span>
        </div>
        <h3 className="text-xl font-semibold text-gray-900 dark:text-white mb-2">
          No articles found
        </h3>
        <p className="text-gray-600 dark:text-gray-400">
          {searchQuery 
            ? `No articles match your search for "${searchQuery}"`
            : `No articles available in ${currentCategory} category`
          }
        </p>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      {/* Featured Article */}
      {featuredArticle && currentCategory === 'all' && !searchQuery && (
        <div className="mb-12">
          <h2 className="text-2xl font-bold text-gray-900 dark:text-white mb-6 flex items-center">
            <span className="w-1 h-6 bg-gradient-to-b from-blue-500 to-purple-500 rounded-full mr-3"></span>
            Featured Story
          </h2>
          <ArticleCard article={featuredArticle} variant="featured" />
        </div>
      )}

      {/* Regular Articles Grid */}
      <div>
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-xl font-bold text-gray-900 dark:text-white flex items-center">
            <span className="w-1 h-5 bg-gradient-to-b from-green-500 to-blue-500 rounded-full mr-3"></span>
            {currentCategory === 'all' ? 'Latest News' : 
             currentCategory === 'trending' ? 'Trending Stories' : 
             `${currentCategory.charAt(0).toUpperCase() + currentCategory.slice(1)} News`}
          </h2>
          <div className="text-sm text-gray-500 dark:text-gray-400">
            {filteredArticles.length} article{filteredArticles.length !== 1 ? 's' : ''} found
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {(currentCategory === 'all' && !searchQuery ? regularArticles : filteredArticles).map((article) => (
            <ArticleCard key={article.id} article={article} />
          ))}
        </div>
      </div>

      {/* Load More Button */}
      {filteredArticles.length >= 12 && (
        <div className="text-center pt-8">
          <button className="px-8 py-3 bg-gradient-to-r from-blue-600 to-purple-600 text-white rounded-lg font-medium hover:from-blue-700 hover:to-purple-700 transition-all duration-200 transform hover:scale-105">
            Load More Articles
          </button>
        </div>
      )}
    </div>
  );
};