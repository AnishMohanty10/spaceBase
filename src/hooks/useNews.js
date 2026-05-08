import { useState, useEffect, useCallback } from 'react';
import axios from 'axios';
import { storage } from '../utils/localStorage';

export const CATEGORIES = ['technology', 'science', 'world', 'health', 'entertainment'];

export function useNews(category = 'technology') {
  const [articles, setArticles] = useState([]);
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState(null);

  const fetchNews = useCallback(async (forceRefresh = false) => {
    const cacheKey = `news_${category}`;
    
    // Check cache first if not forcing refresh
    if (!forceRefresh) {
      const cached = storage.getCached(cacheKey);
      if (cached && cached.data) {
        setArticles(cached.data);
        return;
      }
    }

    setIsLoading(true);
    setError(null);

    try {
      const apiKey = import.meta.env.VITE_NEWS_API_KEY;
      if (!apiKey || apiKey === 'your_key_here') {
        throw new Error('News API key is not configured');
      }

      const response = await axios.get(`https://newsdata.io/api/1/news`, {
        params: {
          apikey: apiKey,
          category,
          language: 'en',
          size: 10
        }
      });

      if (response.data && response.data.results) {
        const fetchedArticles = response.data.results;
        setArticles(fetchedArticles);
        // Cache for 15 minutes
        storage.setCached(cacheKey, fetchedArticles, 15);
      } else {
        throw new Error('Invalid response format from News API');
      }
    } catch (err) {
      console.error(`Failed to fetch news for ${category}:`, err);
      setError(err.message || 'Failed to fetch news. Please try again.');
    } finally {
      setIsLoading(false);
    }
  }, [category]);

  useEffect(() => {
    fetchNews();
  }, [fetchNews]);

  const refreshNews = useCallback(() => {
    return fetchNews(true);
  }, [fetchNews]);

  return { articles, isLoading, error, refreshNews };
}
