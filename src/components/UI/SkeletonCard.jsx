import React from 'react';

export default function SkeletonCard() {
  return (
    <div className="bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-md animate-pulse">
      <div className="h-48 bg-gray-300 dark:bg-gray-700 w-full" />
      <div className="p-5">
        <div className="h-6 bg-gray-300 dark:bg-gray-700 rounded w-3/4 mb-4" />
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-full mb-2" />
        <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-5/6 mb-4" />
        <div className="flex justify-between items-center mt-4">
          <div className="h-4 bg-gray-300 dark:bg-gray-700 rounded w-1/4" />
          <div className="h-8 bg-gray-300 dark:bg-gray-700 rounded w-24" />
        </div>
      </div>
    </div>
  );
}
