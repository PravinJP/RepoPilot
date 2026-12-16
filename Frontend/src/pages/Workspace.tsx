import { useState, useEffect } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from '../components/workspace/Sidebar';
import { ChatArea } from '../components/workspace/ChatArea';
import { EvidencePanel } from '../components/workspace/EvidencePanel';
import type { Message, EvidenceChunk } from '../types';
import { apiClient } from '../api/client';

export function Workspace() {
  const location = useLocation();
  const { repoName = 'httpie/cli', repoId: initialRepoId = 11, fileCount: initialFileCount = 0 } = location.state || {};

  const [activeRepoName, setActiveRepoName] = useState(repoName);
  const [activeRepoId, setActiveRepoId] = useState(initialRepoId);
  const [messages, setMessages] = useState<Message[]>([]);
  const [chunks, setChunks] = useState<EvidenceChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  
  useEffect(() => {
    const saved = localStorage.getItem(`chat_${activeRepoId}`);
    if (saved) {
      setMessages(JSON.parse(saved));
    } else {
      setMessages([]);
    }
    setChunks([]); 
  }, [activeRepoId]);

  
  useEffect(() => {
    localStorage.setItem(`chat_${activeRepoId}`, JSON.stringify(messages));
  }, [messages, activeRepoId]);

  const handleSelectRepo = (id: number, name: string) => {
    setActiveRepoId(id);
    setActiveRepoName(name);
  };

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      const response = await apiClient.queryRepo(activeRepoId, text);
      
      const newChunks: EvidenceChunk[] = response.sources.map((src: any, i: number) => ({
        id: `chunk-${i}`,
        filePath: src.file,
        lines: src.lines,
        content: src.content || 'Code content not provided.',
        distance: src.distance || 0.0
      }));
      setChunks(newChunks);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: response.answer,
        sources: newChunks
      };
      setMessages(prev => [...prev, aiMsg]);
    } catch (error) {
      console.error(error);
      setMessages(prev => [...prev, { id: Date.now().toString(), role: 'assistant', content: '✈️ Error: Could not reach backend.' }]);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-background text-white">
      <Sidebar 
        activeRepoName={activeRepoName} 
        onSelectRepo={handleSelectRepo} 
      />
      <ChatArea 
        activeRepo={activeRepoName} 
        fileCount={initialFileCount}
        messages={messages} 
        onSendMessage={handleSendMessage} 
        onCitationClick={setActiveRepoId as any} // Fix this type later
        isLoading={isLoading}
      />
      <EvidencePanel chunks={chunks} activeCitationId={null} />
    </div>
  );
}