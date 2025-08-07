import React from 'react';
import { 
  Home, 
  TrendingUp, 
  Zap, 
  Smartphone, 
  Heart, 
  Trophy, 
  Film, 
  Users,
  Atom,
  BookOpen,
  Star,
  Clock
} from 'lucide-react';
import { useApp } from '../../context/AppContext';
import { cn } from '../../utils/cn';

const iconMap = {
  Home,
  TrendingUp,
  Zap,
  Smartphone,
  Heart,
  Trophy,
  Film,
  Users,
  Atom,
};

export const Sidebar: React.FC = () => {
  const { state, dispatch } = useApp();
  const { categories, currentCategory, darkMode } = state;

  const handleCategoryClick = (categorySlug: string) => {
    dispatch({ type: 'SET_CATEGORY', payload: categorySlug });
  };

  const sidebarItems = [
    { id: 'all', name: 'All News', icon: 'Home', color: '#6B7280' },
    { id: 'trending', name: 'Trending', icon: 'TrendingUp', color: '#EF4444' },
    ...categories.map(cat => ({
      id: cat.slug,
      name: cat.name,
      icon: cat.icon,
      color: cat.color,
      count: cat.articleCount,
    })),
  ];

  return (
    <aside className={cn(
      'hidden lg:block w-64 bg-white dark:bg-gray-900 border-r border-gray-200 dark:border-gray-700 h-screen overflow-y-auto',
      'sticky top-16'
    )}>
      <div className="p-6">
        {/* Navigation Menu */}
        <nav className="space-y-2">
          <h2 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
            Categories
          </h2>
          
          {sidebarItems.map((item) => {
            const IconComponent = iconMap[item.icon as keyof typeof iconMap] || Home;
            const isActive = currentCategory === item.id;
            
            return (
              <button
                key={item.id}
                onClick={() => handleCategoryClick(item.id)}
                className={cn(
                  'w-full flex items-center justify-between px-3 py-2 text-sm font-medium rounded-lg transition-all duration-200',
                  'hover:bg-gray-100 dark:hover:bg-gray-800',
                  isActive && 'bg-blue-50 dark:bg-blue-900/20 text-blue-600 dark:text-blue-400 border border-blue-200 dark:border-blue-800'
                )}
                style={{ 
                  color: isActive ? item.color : undefined,
                  borderColor: isActive ? `${item.color}40` : undefined,
                  backgroundColor: isActive ? `${item.color}10` : undefined,
                }}
              >
                <div className="flex items-center space-x-3">
                  <IconComponent 
                    size={18} 
                    style={{ color: item.color }}
                  />
                  <span className={cn(
                    'text-gray-700 dark:text-gray-300',
                    isActive && 'font-semibold'
                  )}>
                    {item.name}
                  </span>
                </div>
                {item.count && (
                  <span className="bg-gray-200 dark:bg-gray-700 text-gray-600 dark:text-gray-400 px-2 py-1 rounded-full text-xs">
                    {item.count}
                  </span>
                )}
              </button>
            );
          })}
        </nav>

        {/* Quick Links */}
        <div className="mt-8 pt-6 border-t border-gray-200 dark:border-gray-700">
          <h3 className="text-xs font-semibold text-gray-500 dark:text-gray-400 uppercase tracking-wide mb-4">
            Quick Links
          </h3>
          
          <div className="space-y-2">
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
              <BookOpen size={18} className="text-purple-500" />
              <span>Reading List</span>
            </button>
            
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
              <Star size={18} className="text-yellow-500" />
              <span>Bookmarks</span>
            </button>
            
            <button className="w-full flex items-center space-x-3 px-3 py-2 text-sm text-gray-700 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-800 rounded-lg transition-colors">
              <Clock size={18} className="text-green-500" />
              <span>History</span>
            </button>
          </div>
        </div>

        {/* Premium Upgrade Card */}
        <div className="mt-8 p-4 bg-gradient-to-br from-yellow-50 to-orange-50 dark:from-yellow-900/20 dark:to-orange-900/20 rounded-xl border border-yellow-200 dark:border-yellow-800">
          <div className="text-center">
            <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center mx-auto mb-3">
              <Star className="text-white" size={24} />
            </div>
            <h3 className="font-semibold text-gray-900 dark:text-white mb-2">
              Upgrade to Premium
            </h3>
            <p className="text-xs text-gray-600 dark:text-gray-400 mb-3">
              Get unlimited access to premium articles and AI-powered features
            </p>
            <button
              onClick={() => dispatch({ type: 'TOGGLE_PREMIUM_MODAL' })}
              className="w-full py-2 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-lg font-medium text-sm hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105"
            >
              Upgrade Now
            </button>
          </div>
        </div>
      </div>
    </aside>
  );
};