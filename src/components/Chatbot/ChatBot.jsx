import React, { useState, useEffect, useRef } from 'react';
import { MessageSquare, X, Send, Trash2, Bot } from 'lucide-react';
import ChatMessage from './ChatMessage';
import { storage } from '../../utils/localStorage';
import axios from 'axios';
import toast from 'react-hot-toast';

export default function ChatBot({ dashboardData }) {
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState([]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);
  const messagesEndRef = useRef(null);

  // Load history on mount
  useEffect(() => {
    const history = storage.get('chat_history');
    if (history && Array.isArray(history)) {
      setMessages(history);
    } else {
      // Initial greeting
      setMessages([
        { role: 'assistant', content: "Hello! I'm your SpaceBase Assistant. Ask me anything about the current ISS position or the latest news!" }
      ]);
    }
  }, []);

  // Save history on change
  useEffect(() => {
    if (messages.length > 0) {
      storage.set('chat_history', messages.slice(-30)); // Keep last 30
    }
  }, [messages]);

  // Scroll to bottom
  useEffect(() => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [messages, isTyping]);

  const clearChat = () => {
    setMessages([{ role: 'assistant', content: "Hello! I'm your SpaceBase Assistant. Ask me anything about the current ISS position or the latest news!" }]);
    storage.remove('chat_history');
    toast.success('Chat history cleared');
  };

  const generateSystemPrompt = () => {
    const { iss, news } = dashboardData;
    
    let newsText = "No news available.";
    if (news && news.length > 0) {
      newsText = news.slice(0, 10).map((a, i) => 
        `${i + 1}. ${a.title} (Source: ${a.source_id}, Date: ${a.pubDate})`
      ).join('\n');
    }

    let peopleText = "Unknown";
    if (iss.astronauts?.people) {
      peopleText = iss.astronauts.people.map(p => p.name).join(', ');
    }

    return `You are a dashboard assistant. You can ONLY answer questions using the data below. Do not use any outside knowledge. If the answer is not in the data, say "I don't have that information in the current dashboard data." Keep answers concise.

CURRENT ISS DATA:
- Latitude: ${iss.lat}
- Longitude: ${iss.lng}
- Speed: ${iss.speed} km/h
- Location: ${iss.location}
- People in space: ${iss.astronauts?.number || 0} — ${peopleText}

LATEST NEWS HEADLINES:
${newsText}`;
  };

  const sendMessage = async (e) => {
    e.preventDefault();
    if (!input.trim() || isTyping) return;

    const userMsg = { role: 'user', content: input.trim() };
    setMessages(prev => [...prev, userMsg]);
    setInput('');
    setIsTyping(true);

    try {
      const apiKey = import.meta.env.VITE_AI_TOKEN;
      if (!apiKey || apiKey === 'your_key_here') {
        throw new Error("AI Token is not configured");
      }

      // Prepare conversation history
      const apiMessages = messages
        .filter(m => m.role !== 'system' && m.role !== 'assistant' || (m.role === 'assistant' && m.content !== "Hello! I'm your SpaceBase Assistant. Ask me anything about the current ISS position or the latest news!"))
        .map(m => ({
          role: m.role,
          content: m.content
        }));
      
      const requestData = {
        messages: [
          { role: "system", content: generateSystemPrompt() },
          ...apiMessages,
          { role: "user", content: userMsg.content }
        ],
        model: "meta-llama/Llama-3.1-8B-Instruct:novita",
      };

      const response = await fetch(
        "https://router.huggingface.co/v1/chat/completions",
        {
          headers: {
            "Authorization": `Bearer ${apiKey}`,
            "Content-Type": "application/json",
          },
          method: "POST",
          body: JSON.stringify(requestData),
        }
      );

      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }

      const result = await response.json();
      const botReply = result.choices?.[0]?.message?.content || "I couldn't generate a response.";
      
      setMessages(prev => [...prev, { role: 'assistant', content: botReply.trim() }]);
    } catch (error) {
      console.error("AI Error:", error);
      let errorMsg = "Sorry, I encountered an error connecting to the AI.";
      if (error.response?.status === 401) errorMsg = "Invalid AI Token. Please check your .env file.";
      setMessages(prev => [...prev, { role: 'assistant', content: errorMsg }]);
    } finally {
      setIsTyping(false);
    }
  };

  return (
    <>
      {/* Floating Button */}
      <button
        onClick={() => setIsOpen(!isOpen)}
        className="fixed bottom-6 right-6 p-4 bg-primary hover:bg-primary-dark text-white rounded-full shadow-lg shadow-primary/30 transition-all hover:scale-110 z-50 flex items-center justify-center"
      >
        {isOpen ? <X className="w-6 h-6" /> : <MessageSquare className="w-6 h-6" />}
      </button>

      {/* Chat Window */}
      {isOpen && (
        <div className="fixed bottom-24 right-6 w-[350px] sm:w-[400px] h-[500px] max-h-[70vh] bg-white dark:bg-gray-800 rounded-2xl shadow-2xl border border-gray-200 dark:border-gray-700 flex flex-col overflow-hidden z-50 animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="px-4 py-3 bg-gray-50 dark:bg-gray-900 border-b border-gray-200 dark:border-gray-700 flex justify-between items-center">
            <div className="flex items-center gap-2">
              <Bot className="text-primary dark:text-primary-dark w-5 h-5" />
              <h3 className="font-bold text-gray-900 dark:text-white">AI Assistant</h3>
            </div>
            <button 
              onClick={clearChat}
              className="p-1.5 text-gray-400 hover:text-red-500 hover:bg-red-50 dark:hover:bg-red-900/30 rounded-md transition-colors"
              title="Clear Chat"
            >
              <Trash2 className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-4 custom-scrollbar bg-white dark:bg-gray-800">
            {messages.map((msg, idx) => (
              <ChatMessage key={idx} role={msg.role} content={msg.content} />
            ))}
            {isTyping && (
              <div className="flex items-start gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                  <Bot className="w-4 h-4 text-primary" />
                </div>
                <div className="bg-gray-100 dark:bg-gray-700 px-4 py-3 rounded-2xl rounded-tl-sm flex gap-1 items-center h-10">
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="w-2 h-2 bg-gray-400 rounded-full animate-bounce" style={{ animationDelay: '300ms' }} />
                </div>
              </div>
            )}
            <div ref={messagesEndRef} />
          </div>

          {/* Input Area */}
          <div className="p-3 bg-gray-50 dark:bg-gray-900 border-t border-gray-200 dark:border-gray-700">
            <form onSubmit={sendMessage} className="flex gap-2">
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about ISS or News..."
                className="flex-1 bg-white dark:bg-gray-800 border border-gray-200 dark:border-gray-700 rounded-xl px-4 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-primary dark:text-white"
                disabled={isTyping}
              />
              <button
                type="submit"
                disabled={!input.trim() || isTyping}
                className="p-2 bg-primary text-white rounded-xl hover:bg-primary-dark disabled:opacity-50 disabled:cursor-not-allowed transition-colors"
              >
                <Send className="w-4 h-4" />
              </button>
            </form>
          </div>
        </div>
      )}
    </>
  );
}
