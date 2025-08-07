import React from 'react';
import { X, Crown, Check, Sparkles, Zap, Shield } from 'lucide-react';
import { useApp } from '../../context/AppContext';

export const PremiumModal: React.FC = () => {
  const { state, dispatch } = useApp();
  const { showPremiumModal } = state;

  if (!showPremiumModal) return null;

  const features = [
    { icon: Sparkles, title: 'AI-Powered Summaries', description: 'Get instant AI-generated summaries of any article' },
    { icon: Zap, title: 'Ad-Free Experience', description: 'Enjoy uninterrupted reading without any advertisements' },
    { icon: Crown, title: 'Premium Content', description: 'Access exclusive premium articles and in-depth analysis' },
    { icon: Shield, title: 'Priority Support', description: 'Get priority customer support and early feature access' },
  ];

  const handleClose = () => {
    dispatch({ type: 'TOGGLE_PREMIUM_MODAL' });
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/50 backdrop-blur-sm">
      <div className="bg-white dark:bg-gray-900 rounded-2xl shadow-2xl max-w-2xl w-full max-h-[90vh] overflow-y-auto">
        {/* Header */}
        <div className="relative p-8 bg-gradient-to-r from-yellow-400 to-orange-500 text-white rounded-t-2xl">
          <button
            onClick={handleClose}
            className="absolute top-4 right-4 p-2 rounded-full hover:bg-white/20 transition-colors"
          >
            <X size={24} />
          </button>
          
          <div className="text-center">
            <div className="w-16 h-16 bg-white/20 rounded-full flex items-center justify-center mx-auto mb-4">
              <Crown size={32} className="text-white" />
            </div>
            <h2 className="text-3xl font-bold mb-2">Upgrade to Premium</h2>
            <p className="text-lg opacity-90">
              Unlock the full power of NextGen News with AI-enhanced features
            </p>
          </div>
        </div>

        {/* Content */}
        <div className="p-8">
          {/* Pricing */}
          <div className="text-center mb-8">
            <div className="flex items-center justify-center space-x-2 mb-2">
              <span className="text-4xl font-bold text-gray-900 dark:text-white">$9.99</span>
              <span className="text-gray-500 dark:text-gray-400">/month</span>
            </div>
            <p className="text-gray-600 dark:text-gray-400">
              Start your 7-day free trial • Cancel anytime
            </p>
          </div>

          {/* Features */}
          <div className="space-y-6 mb-8">
            {features.map((feature, index) => (
              <div key={index} className="flex items-start space-x-4">
                <div className="w-12 h-12 bg-gradient-to-br from-yellow-400 to-orange-500 rounded-full flex items-center justify-center flex-shrink-0">
                  <feature.icon size={20} className="text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
                    {feature.title}
                  </h3>
                  <p className="text-gray-600 dark:text-gray-400 text-sm">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* What's Included */}
          <div className="bg-gradient-to-br from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 rounded-xl p-6 mb-8">
            <h3 className="font-semibold text-gray-900 dark:text-white mb-4">
              What's included in Premium:
            </h3>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
              {[
                'Unlimited article access',
                'AI sentiment analysis',
                'Personalized recommendations',
                'Offline reading mode',
                'Export articles to PDF',
                'Advanced search filters',
                'Real-time market data',
                'Expert analysis content'
              ].map((item, index) => (
                <div key={index} className="flex items-center space-x-2">
                  <Check size={16} className="text-green-600 flex-shrink-0" />
                  <span className="text-sm text-gray-700 dark:text-gray-300">{item}</span>
                </div>
              ))}
            </div>
          </div>

          {/* CTA Buttons */}
          <div className="space-y-3">
            <button className="w-full py-4 bg-gradient-to-r from-yellow-400 to-orange-500 text-white font-semibold rounded-lg hover:from-yellow-500 hover:to-orange-600 transition-all duration-200 transform hover:scale-105">
              Start Free Trial
            </button>
            <button
              onClick={handleClose}
              className="w-full py-3 text-gray-600 dark:text-gray-400 hover:text-gray-900 dark:hover:text-white transition-colors"
            >
              Maybe later
            </button>
          </div>

          {/* Trust Signals */}
          <div className="text-center mt-6 pt-6 border-t border-gray-200 dark:border-gray-700">
            <p className="text-xs text-gray-500 dark:text-gray-400">
              Over 50,000+ readers trust NextGen News Premium
            </p>
            <div className="flex justify-center items-center space-x-4 mt-2">
              <span className="text-xs text-gray-400">Secure Payment</span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-400">Cancel Anytime</span>
              <span className="text-xs text-gray-400">•</span>
              <span className="text-xs text-gray-400">7-day Free Trial</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};