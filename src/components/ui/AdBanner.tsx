import React from 'react';
import { X } from 'lucide-react';
import { AdCampaign } from '../../types';

interface AdBannerProps {
  ad: AdCampaign;
  onClose?: () => void;
}

export const AdBanner: React.FC<AdBannerProps> = ({ ad, onClose }) => {
  if (!ad.isActive) return null;

  const handleClick = () => {
    // In a real app, this would track clicks and handle programmatic bidding
    window.open(ad.targetUrl, '_blank');
  };

  return (
    <div className="relative bg-gradient-to-r from-blue-50 to-purple-50 dark:from-blue-900/20 dark:to-purple-900/20 border border-gray-200 dark:border-gray-700 rounded-xl p-4 group hover:shadow-lg transition-all duration-300">
      {onClose && (
        <button
          onClick={onClose}
          className="absolute top-2 right-2 p-1 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 opacity-0 group-hover:opacity-100 transition-opacity"
        >
          <X size={16} className="text-gray-500" />
        </button>
      )}
      
      <div 
        onClick={handleClick}
        className="cursor-pointer flex items-center space-x-4"
      >
        <img
          src={ad.imageUrl}
          alt={ad.title}
          className="w-16 h-16 object-cover rounded-lg"
        />
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900 dark:text-white mb-1">
            {ad.title}
          </h3>
          <p className="text-sm text-gray-600 dark:text-gray-400">
            Sponsored Content
          </p>
        </div>
        <div className="text-xs text-gray-500 bg-gray-100 dark:bg-gray-700 px-2 py-1 rounded-full">
          Ad
        </div>
      </div>
    </div>
  );
};