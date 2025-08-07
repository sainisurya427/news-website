import { Article } from '../types';

// Simulated AI functions that would connect to real AI services in production

export const generateSummary = async (content: string): Promise<string> => {
  // Simulate API delay
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  // Simple extractive summarization (would be replaced with actual AI service)
  const sentences = content.split('. ').filter(s => s.length > 20);
  const summary = sentences.slice(0, 2).join('. ') + '.';
  
  return summary || 'Summary not available for this article.';
};

export const analyzeSentiment = async (text: string): Promise<'positive' | 'negative' | 'neutral'> => {
  await new Promise(resolve => setTimeout(resolve, 500));
  
  // Simple sentiment analysis simulation
  const positiveWords = ['good', 'great', 'excellent', 'amazing', 'breakthrough', 'success', 'positive'];
  const negativeWords = ['bad', 'terrible', 'awful', 'breach', 'crisis', 'problem', 'negative'];
  
  const words = text.toLowerCase().split(' ');
  const positiveCount = words.filter(word => positiveWords.some(pw => word.includes(pw))).length;
  const negativeCount = words.filter(word => negativeWords.some(nw => word.includes(nw))).length;
  
  if (positiveCount > negativeCount) return 'positive';
  if (negativeCount > positiveCount) return 'negative';
  return 'neutral';
};

export const checkCredibility = async (article: Article): Promise<number> => {
  await new Promise(resolve => setTimeout(resolve, 800));
  
  // Simulate credibility scoring based on various factors
  let score = 70; // Base score
  
  // Source reputation (simulated)
  const trustedSources = ['Science Today', 'Medical Journal Today', 'Tech Research Daily'];
  if (trustedSources.includes(article.source)) score += 20;
  
  // Author credentials (simulated)
  if (article.author.startsWith('Dr.')) score += 10;
  
  // Content length (longer articles might be more thorough)
  if (article.content.length > 500) score += 5;
  
  // Recent publication (fresher news might be more relevant)
  const daysSincePublished = Math.floor((Date.now() - article.publishedAt.getTime()) / (1000 * 60 * 60 * 24));
  if (daysSincePublished <= 1) score += 5;
  
  return Math.min(100, Math.max(0, score));
};

export const getPersonalizedRecommendations = async (userId: string, preferences: string[]): Promise<Article[]> => {
  await new Promise(resolve => setTimeout(resolve, 1200));
  
  // This would use machine learning in production
  // For now, we'll simulate by filtering articles based on user preferences
  const { mockArticles } = await import('./mockData');
  
  return mockArticles
    .filter(article => preferences.includes(article.category))
    .sort((a, b) => b.views - a.views)
    .slice(0, 6);
};