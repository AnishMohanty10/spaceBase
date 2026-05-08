import React from 'react';
import { User, Bot } from 'lucide-react';
import clsx from 'clsx';

export default function ChatMessage({ role, content }) {
  const isUser = role === 'user';

  return (
    <div className={clsx("flex gap-3", isUser ? "flex-row-reverse" : "flex-row")}>
      <div className={clsx(
        "w-8 h-8 rounded-full flex items-center justify-center flex-shrink-0",
        isUser ? "bg-blue-100 dark:bg-blue-900/50" : "bg-primary/10"
      )}>
        {isUser ? (
          <User className="w-4 h-4 text-blue-600 dark:text-blue-400" />
        ) : (
          <Bot className="w-4 h-4 text-primary" />
        )}
      </div>
      
      <div className={clsx(
        "px-4 py-3 rounded-2xl max-w-[80%] text-sm shadow-sm",
        isUser 
          ? "bg-primary text-white rounded-tr-sm" 
          : "bg-gray-100 dark:bg-gray-700 text-gray-900 dark:text-gray-100 rounded-tl-sm"
      )}>
        <p className="whitespace-pre-wrap">{content}</p>
      </div>
    </div>
  );
}
