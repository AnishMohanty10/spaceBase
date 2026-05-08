import React from 'react';
import { formatDistanceToNow } from 'date-fns';
import { ExternalLink, Image as ImageIcon } from 'lucide-react';

export default function NewsCard({ article }) {
  const { title, source_id, creator, pubDate, image_url, description, link } = article;

  return (
    <div className="group flex flex-col bg-white dark:bg-gray-800 rounded-xl overflow-hidden shadow-sm hover:shadow-xl transition-all duration-300 border border-gray-100 dark:border-gray-700 hover:-translate-y-1">
      {/* Image Container */}
      <div className="relative h-48 w-full bg-gray-100 dark:bg-gray-900 overflow-hidden flex items-center justify-center">
        {image_url ? (
          <img 
            src={image_url} 
            alt={title} 
            className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
            onError={(e) => {
              e.target.onerror = null;
              e.target.style.display = 'none';
              e.target.nextSibling.style.display = 'flex';
            }}
          />
        ) : null}
        
        {/* Placeholder if no image or image fails */}
        <div className={`absolute inset-0 flex flex-col items-center justify-center text-gray-400 ${image_url ? 'hidden' : 'flex'}`}>
          <ImageIcon className="w-12 h-12 mb-2 opacity-50" />
          <span className="text-sm">No Image</span>
        </div>

        {/* Source Badge */}
        <div className="absolute top-3 left-3 bg-white/90 dark:bg-black/80 backdrop-blur text-xs font-bold px-2 py-1 rounded-md shadow">
          {source_id || 'Unknown Source'}
        </div>
      </div>

      {/* Content */}
      <div className="flex flex-col flex-1 p-5">
        <h3 className="text-lg font-bold line-clamp-2 mb-2 group-hover:text-primary transition-colors text-gray-900 dark:text-white">
          {title}
        </h3>
        
        <div className="flex items-center text-xs text-gray-500 dark:text-gray-400 mb-3 gap-2">
          {creator && creator.length > 0 && (
            <span className="line-clamp-1 max-w-[50%] border-r border-gray-300 dark:border-gray-600 pr-2">
              {creator[0]}
            </span>
          )}
          <span>
            {pubDate ? formatDistanceToNow(new Date(pubDate), { addSuffix: true }) : ''}
          </span>
        </div>

        <p className="text-sm text-gray-600 dark:text-gray-300 line-clamp-3 mb-4 flex-1">
          {description || "No description available for this article."}
        </p>

        <a 
          href={link} 
          target="_blank" 
          rel="noopener noreferrer"
          className="inline-flex items-center justify-center w-full gap-2 px-4 py-2 bg-gray-50 dark:bg-gray-700/50 hover:bg-primary hover:text-white dark:hover:bg-primary dark:hover:text-white text-primary dark:text-primary-dark font-medium rounded-lg transition-colors group-hover:shadow-md"
        >
          Read Article <ExternalLink className="w-4 h-4" />
        </a>
      </div>
    </div>
  );
}
