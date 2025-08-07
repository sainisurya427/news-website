export interface User {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  preferences: UserPreferences;
  isPremium: boolean;
  joinedAt: Date;
}

export interface UserPreferences {
  categories: string[];
  readingHistory: string[];
  likedCategories: string[];
  darkMode: boolean;
  fontSize: 'small' | 'medium' | 'large';
  notifications: boolean;
}

export interface Article {
  id: string;
  title: string;
  content: string;
  summary?: string;
  excerpt: string;
  author: string;
  publishedAt: Date;
  updatedAt: Date;
  category: string;
  tags: string[];
  imageUrl?: string;
  source: string;
  readTime: number;
  views: number;
  likes: number;
  shares: number;
  isPremium: boolean;
  sentiment?: 'positive' | 'negative' | 'neutral';
  credibilityScore?: number;
}

export interface Comment {
  id: string;
  articleId: string;
  userId: string;
  userName: string;
  userAvatar?: string;
  content: string;
  createdAt: Date;
  likes: number;
  replies: Comment[];
  sentiment?: 'positive' | 'negative' | 'neutral';
}

export interface Poll {
  id: string;
  articleId: string;
  question: string;
  options: PollOption[];
  totalVotes: number;
  createdAt: Date;
  endsAt: Date;
}

export interface PollOption {
  id: string;
  text: string;
  votes: number;
}

export interface AdCampaign {
  id: string;
  title: string;
  imageUrl: string;
  targetUrl: string;
  category: string;
  placement: 'banner' | 'sidebar' | 'inline' | 'popup';
  isActive: boolean;
}

export interface NewsCategory {
  id: string;
  name: string;
  slug: string;
  color: string;
  icon: string;
  description: string;
  articleCount: number;
}