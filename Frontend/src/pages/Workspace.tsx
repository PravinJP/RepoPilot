import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from '../components/workspace/Sidebar';
import { ChatArea } from '../components/workspace/ChatArea';
import { EvidencePanel } from '../components/workspace/EvidencePanel';
import type { Message, EvidenceChunk } from '../types';
import { apiClient } from '../api/client';

export function Workspace() {
  const location = useLocation();
  const { repoName = 'httpie/cli', repoId = 11, fileCount = 0 } = location.state || {}; 
  
  const [activeRepo, setActiveRepo] = useState(repoName);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeCitationId, setActiveCitationId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<EvidenceChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  // Ensure this repo is in the sidebar
  useEffect(() => {
    const recent = JSON.parse(localStorage.getItem('recentRepos') || '[]');
    if (!recent.find((r: any) => r.name === repoName)) {
       const newRepo = { name: repoName, url: `https://github.com/${repoName}` };
       localStorage.setItem('recentRepos', JSON.stringify([newRepo, ...recent].slice(0, 5)));
    }
  }, [repoName]);

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await apiClient.queryRepo(repoId, text);
      
      const newChunks: EvidenceChunk[] = response.sources.map((src: any, i: number) => ({
        id: `chunk-${i}`,
        filePath: src.file,
        lines: src.lines,
        content: src.content || 'Code content not provided by backend.',
        distance: src.distance || 0.0
      }));
      setChunks(newChunks);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer, // No longer wrapping in <p> here, let ReactMarkdown handle it
        sources: newChunks
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `✈️ Pilot error: Could not reach the backend. Make sure Uvicorn is running.`,
      };
      setMessages(prev => [...prev, errorMsg]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-background text-white">
      <Sidebar activeRepo={activeRepo} onSelectRepo={setActiveRepo} />
      <ChatArea 
        activeRepo={activeRepo} 
        fileCount={fileCount}
        messages={messages} 
        onSendMessage={handleSendMessage} 
        onCitationClick={setActiveCitationId}
        isLoading={isLoading}
      />
      <EvidencePanel chunks={chunks} activeCitationId={activeCitationId} />
    </div>
  );
}