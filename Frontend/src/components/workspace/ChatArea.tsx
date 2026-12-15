import { useState, useRef, useEffect } from 'react';
import type { Message } from '../../types';
import { ChatMessage } from './ChatMessage';

interface ChatAreaProps {
  activeRepo: string;
  fileCount: number;
  messages: Message[];
  onSendMessage: (text: string) => void;
  onCitationClick: (id: string) => void;
  isLoading: boolean;
}

const SUGGESTIONS = [
  "Explain the overall architecture.",
  "How does the backend handle embeddings?",
  "Where is the check_connection function?"
];

export function ChatArea({ activeRepo, fileCount, messages, onSendMessage, onCitationClick, isLoading }: ChatAreaProps) {
  const [input, setInput] = useState('');
  const scrollRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = scrollRef.current.scrollHeight;
    }
  }, [messages, isLoading]);

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!input.trim() || isLoading) return;
    onSendMessage(input);
    setInput('');
  };

  return (
    <main className="flex-1 min-w-0 flex flex-col bg-grid-spotlight h-screen max-h-screen relative overflow-hidden">
      
      
      <header className="px-6 py-3 border-b border-outline bg-surface-low/80 flex items-center justify-between gap-3 shrink-0 z-10 backdrop-blur-sm">
        <div className="flex items-center gap-3 min-w-0">
          <span className="text-[18px] text-muted">📄</span>
          <h1 className="font-code text-[14px] text-white truncate">{activeRepo}</h1>
          {fileCount > 0 && (
            <span className="inline-flex items-center px-2 py-1 rounded-sm bg-surface border border-outline text-muted shrink-0">
              <span className="font-code text-[11px]">{fileCount} files indexed</span>
            </span>
          )}
        </div>
      </header>

      
      <div 
        ref={scrollRef} 
        className="flex-1 overflow-y-auto px-6 py-6 flex flex-col gap-6"
      >
        {messages.length === 0 ? (
          <div className="flex-1 flex flex-col items-center justify-center text-center gap-6 mt-20">
            <div className="flex flex-col items-center gap-2">
              <div className="w-10 h-10 rounded-sm bg-surface border border-outline flex items-center justify-center mb-2">
                <span className="text-[20px] text-accent">💻</span>
              </div>
              <h2 className="text-[24px] font-semibold text-white">Ask anything about this repository.</h2>
              <p className="text-[14px] text-muted max-w-md">Query architecture, request flows, or specific symbols with grounded line-level citations.</p>
            </div>
            
            <div className="grid grid-cols-1 md:grid-cols-3 gap-3 w-full max-w-2xl">
              {SUGGESTIONS.map((s) => (
                <button 
                  key={s}
                  onClick={() => onSendMessage(s)}
                  disabled={isLoading}
                  className="text-left p-3 rounded-sm bg-surface border border-outline hover:border-accent transition-colors flex flex-col justify-between h-24 disabled:opacity-50 disabled:cursor-not-allowed"
                >
                  <span className="text-[18px] text-accent mb-2">✨</span>
                  <p className="text-[13px] font-medium text-white">{s}</p>
                </button>
              ))}
            </div>
          </div>
        ) : (
          <>
            {messages.map((msg) => (
              <ChatMessage key={msg.id} message={msg} onCitationClick={onCitationClick} />
            ))}
            {isLoading && (
              <div className="flex justify-start">
                <div className="flex items-center gap-3 px-2 py-1">
                  <span className="w-2 h-2 rounded-full bg-accent animate-pulse"></span>
                  <span className="text-[13px] font-medium text-muted">RepoPilot is scanning the codebase...</span>
                </div>
              </div>
            )}
          </>
        )}
      </div>

      
      <footer className="px-6 py-4 border-t border-outline bg-surface-low shrink-0 z-10">
        <form onSubmit={handleSubmit} className="flex items-center gap-2">
          <input 
            type="text" 
            value={input}
            onChange={(e) => setInput(e.target.value)}
            placeholder={isLoading ? "Waiting for response..." : "Ask about this codebase..."}
            disabled={isLoading}
            className="flex-1 rounded-sm bg-black border border-outline px-3 py-2 text-[14px] text-white placeholder:text-muted focus:border-accent focus:outline-none disabled:opacity-50"
          />
          <button 
            type="submit" 
            disabled={isLoading || !input.trim()}
            className="px-4 py-2 rounded-sm bg-primary text-white border border-accent hover:bg-blue-600 transition-colors shrink-0 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            <span className="text-[12px] font-medium">{isLoading ? '...' : 'Send'}</span>
          </button>
        </form>
      </footer>
    </main>
  );
}