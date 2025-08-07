import React, { useState, useEffect } from 'react';
import { Header } from './components/layout/Header';
import { Sidebar } from './components/layout/Sidebar';
import { ArticleList } from './components/news/ArticleList';
import { ArticleDetail } from './components/news/ArticleDetail';
import { PremiumModal } from './components/ui/PremiumModal';
import { AdBanner } from './components/ui/AdBanner';
import { LoadingSpinner } from './components/ui/LoadingSpinner';
import { AppProvider, useApp } from './context/AppContext';
import { Article } from './types';
import { mockAds } from './utils/mockData';
import { cn } from './utils/cn';

const AppContent: React.FC = () => {
  const { state } = useApp();
  const [selectedArticle, setSelectedArticle] = useState<Article | null>(null);
  const [showSidebar, setShowSidebar] = useState(false);
  
  const { darkMode, isLoading, fontSize } = state;

  // Handle article selection
  const handleArticleClick = (article: Article) => {
    setSelectedArticle(article);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  const handleBackToList = () => {
    setSelectedArticle(null);
  };

  // Apply dark mode and font size to document
  useEffect(() => {
    if (darkMode) {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }

    // Apply font size
    const fontSizes = {
      small: '14px',
      medium: '16px',
      large: '18px'
    };
    
    document.documentElement.style.fontSize = fontSizes[fontSize];
  }, [darkMode, fontSize]);

  // Get relevant ads
  const sidebarAds = mockAds.filter(ad => ad.placement === 'sidebar').slice(0, 2);

  return (
    <div className={cn(
      'min-h-screen bg-gray-50 dark:bg-gray-900 transition-colors duration-300',
      darkMode && 'dark'
    )}>
      <Header />
      
      <div className="flex">
        <Sidebar />
        
        <main className="flex-1 lg:ml-0">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
            <div className="grid grid-cols-1 lg:grid-cols-4 gap-8">
              {/* Main Content */}
              <div className="lg:col-span-3">
                {isLoading ? (
                  <div className="flex items-center justify-center h-64">
                    <LoadingSpinner size="lg" />
                  </div>
                ) : selectedArticle ? (
                  <ArticleDetail 
                    article={selectedArticle} 
                    onBack={handleBackToList}
                  />
                ) : (
                  <ArticleList />
                )}
              </div>

              {/* Sidebar Content */}
              <div className="lg:col-span-1 space-y-6">
                {/* Trending Topics */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4 flex items-center">
                    <span className="w-2 h-2 bg-red-500 rounded-full mr-2"></span>
                    Trending Now
                  </h3>
                  <div className="space-y-3">
                    {['AI Revolution in Healthcare', 'Climate Summit Results', 'Tech Stock Analysis', 'Space Exploration Update'].map((topic, index) => (
                      <div key={index} className="flex items-center space-x-2 p-2 hover:bg-gray-50 dark:hover:bg-gray-700 rounded-lg cursor-pointer transition-colors">
                        <span className="text-xs font-bold text-gray-400 w-6">#{index + 1}</span>
                        <span className="text-sm text-gray-700 dark:text-gray-300 line-clamp-1">{topic}</span>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Newsletter Signup */}
                <div className="bg-gradient-to-br from-blue-600 to-purple-600 rounded-xl p-6 text-white">
                  <h3 className="font-bold text-lg mb-2">Stay Informed</h3>
                  <p className="text-sm opacity-90 mb-4">
                    Get the latest news delivered to your inbox every morning.
                  </p>
                  <div className="space-y-3">
                    <input
                      type="email"
                      placeholder="Enter your email"
                      className="w-full px-3 py-2 bg-white/20 border border-white/30 rounded-lg placeholder-white/70 text-white focus:outline-none focus:ring-2 focus:ring-white/50"
                    />
                    <button className="w-full py-2 bg-white text-blue-600 font-semibold rounded-lg hover:bg-gray-100 transition-colors">
                      Subscribe
                    </button>
                  </div>
                </div>

                {/* Ads */}
                <div className="space-y-4">
                  {sidebarAds.map(ad => (
                    <AdBanner key={ad.id} ad={ad} />
                  ))}
                </div>

                {/* Social Media */}
                <div className="bg-white dark:bg-gray-800 rounded-xl p-6 shadow-sm border border-gray-200 dark:border-gray-700">
                  <h3 className="font-bold text-lg text-gray-900 dark:text-white mb-4">
                    Follow Us
                  </h3>
                  <div className="flex space-x-3">
                    {['Twitter', 'Facebook', 'LinkedIn', 'YouTube'].map(platform => (
                      <button
                        key={platform}
                        className="flex-1 py-2 px-3 bg-gray-100 dark:bg-gray-700 hover:bg-gray-200 dark:hover:bg-gray-600 rounded-lg text-xs font-medium text-gray-700 dark:text-gray-300 transition-colors"
                      >
                        {platform}
                      </button>
                    ))}
                  </div>
                </div>

                {/* Weather Widget (Mock) */}
                <div className="bg-gradient-to-br from-sky-400 to-blue-500 rounded-xl p-6 text-white">
                  <div className="flex items-center justify-between mb-2">
                    <h3 className="font-semibold">Weather</h3>
                    <span className="text-2xl">☀️</span>
                  </div>
                  <div className="flex items-center justify-between">
                    <div>
                      <p className="text-2xl font-bold">22°C</p>
                      <p className="text-sm opacity-90">New York</p>
                    </div>
                    <div className="text-right">
                      <p className="text-sm opacity-90">Sunny</p>
                      <p className="text-xs opacity-75">H: 25° L: 18°</p>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </main>
      </div>

      <PremiumModal />

      {/* Footer */}
      <footer className="bg-white dark:bg-gray-800 border-t border-gray-200 dark:border-gray-700 mt-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-8">
            <div className="col-span-2">
              <div className="flex items-center space-x-3 mb-4">
                <div className="w-10 h-10 bg-gradient-to-br from-blue-600 to-purple-600 rounded-lg flex items-center justify-center">
                  <span className="text-white font-bold text-lg">NG</span>
                </div>
                <h3 className="text-xl font-bold text-gray-900 dark:text-white">
                  NextGen News
                </h3>
              </div>
              <p className="text-gray-600 dark:text-gray-400 mb-6">
                Stay informed with the latest news, powered by AI and personalized for you. 
                Experience the future of digital journalism.
              </p>
              <div className="flex space-x-4">
                {['Terms', 'Privacy', 'Contact', 'About'].map(link => (
                  <a
                    key={link}
                    href="#"
                    className="text-gray-500 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
                  >
                    {link}
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Categories</h4>
              <div className="space-y-2">
                {['Technology', 'Business', 'Science', 'Health', 'Sports'].map(category => (
                  <a
                    key={category}
                    href="#"
                    className="block text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
                  >
                    {category}
                  </a>
                ))}
              </div>
            </div>
            
            <div>
              <h4 className="font-semibold text-gray-900 dark:text-white mb-4">Connect</h4>
              <div className="space-y-2">
                {['Newsletter', 'RSS Feed', 'Mobile App', 'API Access'].map(item => (
                  <a
                    key={item}
                    href="#"
                    className="block text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white text-sm transition-colors"
                  >
                    {item}
                  </a>
                ))}
              </div>
            </div>
          </div>
          
          <div className="border-t border-gray-200 dark:border-gray-700 mt-8 pt-8 text-center">
            <p className="text-gray-500 dark:text-gray-400 text-sm">
              © 2025 NextGen News. All rights reserved. Powered by advanced AI technology.
            </p>
          </div>
        </div>
      </footer>
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <AppContent />
    </AppProvider>
  );
}

export default App;