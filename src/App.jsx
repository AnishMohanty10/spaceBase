import React, { useState, useEffect } from 'react';
import { Toaster } from 'react-hot-toast';
import Navbar from './components/UI/Navbar';
import ISSTracker from './components/ISS/ISSTracker';
import NewsDashboard from './components/News/NewsDashboard';
import ChatBot from './components/Chatbot/ChatBot';
import { useISS } from './hooks/useISS';
import { storage } from './utils/localStorage';
import { CATEGORIES } from './hooks/useNews';

function App() {
  // Theme state
  const [theme, setTheme] = useState(storage.get('theme') || 'dark');

  // Apply theme class
  useEffect(() => {
    if (theme === 'dark') {
      document.documentElement.classList.add('dark');
    } else {
      document.documentElement.classList.remove('dark');
    }
    storage.set('theme', theme);
  }, [theme]);

  const toggleTheme = () => setTheme(prev => prev === 'dark' ? 'light' : 'dark');

  // Global ISS state (polls every 15s)
  const issData = useISS();

  // For chart data we want to know counts of cached articles per category
  // This is a rough estimation based on what's in cache, since useNews fetches on mount inside NewsDashboard
  const [articlesByCategory, setArticlesByCategory] = useState({});

  useEffect(() => {
    // Basic polling of local storage to update the chart data
    const updateChartData = () => {
      const counts = {};
      CATEGORIES.forEach(cat => {
        const cached = storage.getCached(`news_${cat}`);
        if (cached && cached.data) {
          counts[cat] = cached.data;
        }
      });
      setArticlesByCategory(counts);
    };

    updateChartData();
    const interval = setInterval(updateChartData, 5000);
    return () => clearInterval(interval);
  }, []);

  return (
    <div className="min-h-screen transition-colors duration-200 flex flex-col font-sans">
      <Navbar 
        theme={theme} 
        toggleTheme={toggleTheme} 
        lastUpdated={issData.currentPosition?.timestamp ? new Date(issData.currentPosition.timestamp * 1000) : null} 
      />

      <main className="flex-1 w-full max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
        
        {/* ISS Tracking Section */}
        <section>
          <ISSTracker {...issData} />
        </section>

        {/* Divider */}
        <hr className="border-gray-200 dark:border-gray-800" />

        {/* News Dashboard Section */}
        <section>
          <NewsDashboard articlesByCategory={articlesByCategory} />
        </section>

      </main>

      <ChatBot 
        dashboardData={{
          iss: {
            lat: issData.currentPosition?.lat.toFixed(4) || 0,
            lng: issData.currentPosition?.lng.toFixed(4) || 0,
            speed: issData.currentSpeed ? Math.round(issData.currentSpeed) : 0,
            location: issData.locationName,
            astronauts: issData.astronauts
          },
          // Just pass the technology news for the chatbot to save tokens, or a flat list of top 10 overall
          news: articlesByCategory['technology']?.slice(0, 10) || []
        }}
      />

      <Toaster 
        position="bottom-left"
        toastOptions={{
          className: 'dark:bg-gray-800 dark:text-white border dark:border-gray-700',
        }}
      />
    </div>
  );
}

export default App;
