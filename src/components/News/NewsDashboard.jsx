import React, { useState, useMemo } from 'react';
import { Newspaper, RefreshCw, LayoutDashboard } from 'lucide-react';
import { useNews, CATEGORIES } from '../../hooks/useNews';
import NewsCard from './NewsCard';
import NewsSearch from './NewsSearch';
import SkeletonCard from '../UI/SkeletonCard';
import NewsDistributionChart from '../Charts/NewsDistributionChart';

export default function NewsDashboard({ articlesByCategory, refreshAll }) {
  const [activeCategory, setActiveCategory] = useState(CATEGORIES[0]);
  const [searchQuery, setSearchQuery] = useState('');
  const [sortBy, setSortBy] = useState('newest'); // 'newest', 'oldest', 'source'

  const { articles, isLoading, error, refreshNews } = useNews(activeCategory);

  // Update articlesByCategory to keep track of counts for the chart
  // This would ideally be handled higher up if we fetched all at once, 
  // but to avoid API spam, we'll only chart the categories we've fetched so far
  // which will be passed in from App.jsx as `articlesByCategory`.

  const filteredAndSortedArticles = useMemo(() => {
    let result = [...articles];

    // Filter
    if (searchQuery) {
      const q = searchQuery.toLowerCase();
      result = result.filter(
        a => a.title?.toLowerCase().includes(q) || a.description?.toLowerCase().includes(q)
      );
    }

    // Sort
    result.sort((a, b) => {
      if (sortBy === 'newest') {
        return new Date(b.pubDate) - new Date(a.pubDate);
      } else if (sortBy === 'oldest') {
        return new Date(a.pubDate) - new Date(b.pubDate);
      } else if (sortBy === 'source') {
        return (a.source_id || '').localeCompare(b.source_id || '');
      }
      return 0;
    });

    return result;
  }, [articles, searchQuery, sortBy]);

  return (
    <div className="space-y-6">
      {/* Header and Chart Row */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6 flex flex-col justify-between">
          <div>
            <h2 className="text-2xl font-bold flex items-center gap-2 mb-2">
              <Newspaper className="text-primary dark:text-primary-dark" />
              Global News Feed
            </h2>
            <p className="text-gray-500 dark:text-gray-400 mb-6">
              Stay updated with the latest news across various categories, powered by NewsData.io.
            </p>
          </div>

          <NewsSearch 
            searchQuery={searchQuery} 
            setSearchQuery={setSearchQuery} 
            sortBy={sortBy} 
            setSortBy={setSortBy} 
          />
        </div>

        <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 p-6">
          <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
            <LayoutDashboard className="w-5 h-5 text-gray-500" />
            Article Distribution
          </h3>
          <div className="h-48 relative">
            {Object.keys(articlesByCategory).length > 0 ? (
              <NewsDistributionChart 
                articlesByCategory={articlesByCategory} 
                onCategorySelect={setActiveCategory}
              />
            ) : (
              <div className="h-full flex items-center justify-center text-gray-400 text-sm">
                Chart populates as categories load
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Tabs and Content */}
      <div className="bg-white dark:bg-gray-800 rounded-2xl shadow-sm border border-gray-100 dark:border-gray-700 overflow-hidden">
        {/* Tab Header */}
        <div className="flex items-center justify-between p-4 border-b border-gray-100 dark:border-gray-700 bg-gray-50 dark:bg-gray-900/50 overflow-x-auto custom-scrollbar">
          <div className="flex gap-2">
            {CATEGORIES.map(category => (
              <button
                key={category}
                onClick={() => setActiveCategory(category)}
                className={`px-4 py-2 rounded-full text-sm font-medium transition-all whitespace-nowrap ${
                  activeCategory === category
                    ? 'bg-primary text-white shadow-md shadow-primary/20'
                    : 'bg-white dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-100 dark:hover:bg-gray-700 border border-gray-200 dark:border-gray-600'
                }`}
              >
                {category.charAt(0).toUpperCase() + category.slice(1)}
              </button>
            ))}
          </div>
          <button
            onClick={refreshNews}
            disabled={isLoading}
            className="ml-4 p-2 rounded-full hover:bg-gray-200 dark:hover:bg-gray-700 text-gray-500 dark:text-gray-400 disabled:opacity-50 flex-shrink-0"
            title="Refresh current category"
          >
            <RefreshCw className={`w-5 h-5 ${isLoading ? 'animate-spin text-primary' : ''}`} />
          </button>
        </div>

        {/* Article Grid */}
        <div className="p-6">
          {error && (
            <div className="bg-red-50 dark:bg-red-900/20 text-red-600 dark:text-red-400 p-4 rounded-lg mb-6 flex flex-col items-center">
              <p className="mb-4">{error}</p>
              <button 
                onClick={refreshNews}
                className="px-4 py-2 bg-red-100 dark:bg-red-900/40 rounded-lg hover:bg-red-200 dark:hover:bg-red-900/60 transition-colors"
              >
                Try Again
              </button>
            </div>
          )}

          {isLoading ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {[1, 2, 3, 4, 5, 6].map(i => <SkeletonCard key={i} />)}
            </div>
          ) : filteredAndSortedArticles.length > 0 ? (
            <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-6">
              {filteredAndSortedArticles.map((article, idx) => (
                <NewsCard key={article.article_id || idx} article={article} />
              ))}
            </div>
          ) : !error && (
            <div className="text-center py-12 text-gray-500 dark:text-gray-400">
              No articles found matching your criteria.
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
