import React from 'react';
import { Moon, Sun, Satellite } from 'lucide-react';
import { format } from 'date-fns';

export default function Navbar({ theme, toggleTheme, lastUpdated }) {
  return (
    <nav className="sticky top-0 z-50 w-full bg-white/80 dark:bg-gray-900/80 backdrop-blur-md border-b border-gray-200 dark:border-gray-800 transition-colors">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center space-x-3">
            <Satellite className="h-8 w-8 text-primary dark:text-primary-dark" />
            <span className="text-xl font-bold bg-clip-text text-transparent bg-gradient-to-r from-blue-600 to-purple-600 dark:from-blue-400 dark:to-purple-400">
              SpaceBase Dashboard
            </span>
          </div>

          <div className="flex items-center space-x-6">
            <div className="hidden sm:block text-sm text-gray-500 dark:text-gray-400 font-mono">
              Live: {lastUpdated ? format(lastUpdated, 'HH:mm:ss') : '--:--:--'}
            </div>
            
            <button
              onClick={toggleTheme}
              className="p-2 rounded-full bg-gray-100 dark:bg-gray-800 text-gray-600 dark:text-gray-300 hover:bg-gray-200 dark:hover:bg-gray-700 transition-colors"
              aria-label="Toggle theme"
            >
              {theme === 'dark' ? <Sun className="h-5 w-5" /> : <Moon className="h-5 w-5" />}
            </button>
          </div>
        </div>
      </div>
    </nav>
  );
}
