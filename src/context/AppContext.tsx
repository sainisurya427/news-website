import React, { createContext, useContext, useReducer, useEffect, ReactNode } from 'react';
import { User, Article, NewsCategory } from '../types';
import { mockUser, mockArticles, categories } from '../utils/mockData';

interface AppState {
  user: User | null;
  articles: Article[];
  categories: NewsCategory[];
  currentCategory: string;
  searchQuery: string;
  darkMode: boolean;
  isLoading: boolean;
  showPremiumModal: boolean;
  notifications: string[];
  fontSize: 'small' | 'medium' | 'large';
}

type AppAction =
  | { type: 'SET_USER'; payload: User | null }
  | { type: 'SET_ARTICLES'; payload: Article[] }
  | { type: 'SET_CATEGORY'; payload: string }
  | { type: 'SET_SEARCH_QUERY'; payload: string }
  | { type: 'TOGGLE_DARK_MODE' }
  | { type: 'SET_LOADING'; payload: boolean }
  | { type: 'TOGGLE_PREMIUM_MODAL' }
  | { type: 'ADD_NOTIFICATION'; payload: string }
  | { type: 'REMOVE_NOTIFICATION'; payload: number }
  | { type: 'SET_FONT_SIZE'; payload: 'small' | 'medium' | 'large' }
  | { type: 'LIKE_ARTICLE'; payload: string }
  | { type: 'ADD_TO_READING_HISTORY'; payload: string };

const initialState: AppState = {
  user: mockUser,
  articles: mockArticles,
  categories: categories,
  currentCategory: 'all',
  searchQuery: '',
  darkMode: false,
  isLoading: false,
  showPremiumModal: false,
  notifications: [],
  fontSize: 'medium',
};

const appReducer = (state: AppState, action: AppAction): AppState => {
  switch (action.type) {
    case 'SET_USER':
      return { ...state, user: action.payload };
    case 'SET_ARTICLES':
      return { ...state, articles: action.payload };
    case 'SET_CATEGORY':
      return { ...state, currentCategory: action.payload };
    case 'SET_SEARCH_QUERY':
      return { ...state, searchQuery: action.payload };
    case 'TOGGLE_DARK_MODE':
      return { ...state, darkMode: !state.darkMode };
    case 'SET_LOADING':
      return { ...state, isLoading: action.payload };
    case 'TOGGLE_PREMIUM_MODAL':
      return { ...state, showPremiumModal: !state.showPremiumModal };
    case 'ADD_NOTIFICATION':
      return { ...state, notifications: [...state.notifications, action.payload] };
    case 'REMOVE_NOTIFICATION':
      return {
        ...state,
        notifications: state.notifications.filter((_, index) => index !== action.payload),
      };
    case 'SET_FONT_SIZE':
      return { ...state, fontSize: action.payload };
    case 'LIKE_ARTICLE':
      return {
        ...state,
        articles: state.articles.map(article =>
          article.id === action.payload
            ? { ...article, likes: article.likes + 1 }
            : article
        ),
      };
    case 'ADD_TO_READING_HISTORY':
      if (!state.user) return state;
      return {
        ...state,
        user: {
          ...state.user,
          preferences: {
            ...state.user.preferences,
            readingHistory: [action.payload, ...state.user.preferences.readingHistory.slice(0, 49)],
          },
        },
      };
    default:
      return state;
  }
};

const AppContext = createContext<{
  state: AppState;
  dispatch: React.Dispatch<AppAction>;
} | null>(null);

export const AppProvider: React.FC<{ children: ReactNode }> = ({ children }) => {
  const [state, dispatch] = useReducer(appReducer, initialState);

  // Simulate real-time updates
  useEffect(() => {
    const interval = setInterval(() => {
      const notifications = [
        'Breaking: New scientific discovery announced',
        'Market update: Stocks showing positive trends',
        'Tech update: Major software release available',
        'Health alert: New wellness guidelines published',
      ];
      
      if (Math.random() > 0.7) { // 30% chance every 10 seconds
        const randomNotification = notifications[Math.floor(Math.random() * notifications.length)];
        dispatch({ type: 'ADD_NOTIFICATION', payload: randomNotification });
        
        // Auto-remove notification after 5 seconds
        setTimeout(() => {
          dispatch({ type: 'REMOVE_NOTIFICATION', payload: 0 });
        }, 5000);
      }
    }, 10000);

    return () => clearInterval(interval);
  }, []);

  return (
    <AppContext.Provider value={{ state, dispatch }}>
      {children}
    </AppContext.Provider>
  );
};

export const useApp = () => {
  const context = useContext(AppContext);
  if (!context) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return context;
};