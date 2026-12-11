import { useState } from 'react';
import { useLocation } from 'react-router-dom';
import { Sidebar } from '../components/workspace/Sidebar';
import { ChatArea } from '../components/workspace/ChatArea';
import { EvidencePanel } from '../components/workspace/EvidencePanel';
import { Message, EvidenceChunk } from '../types';
import { apiClient } from '../api/client';

export function Workspace() {
  const location = useLocation();
  // Destructure repoId from the state. Fallback to 11 just in case, but it should exist.
  const { repoName = 'httpie/cli', repoId = 11 } = location.state || {}; 
  
  const [activeRepo, setActiveRepo] = useState(repoName);
  const [messages, setMessages] = useState<Message[]>([]);
  const [activeCitationId, setActiveCitationId] = useState<string | null>(null);
  const [chunks, setChunks] = useState<EvidenceChunk[]>([]);
  const [isLoading, setIsLoading] = useState(false);

  const handleSendMessage = async (text: string) => {
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);
    setIsLoading(true);

    try {
      // Use the dynamic repoId here
      const response = await apiClient.queryRepo(repoId, text);
      
      const newChunks: EvidenceChunk[] = response.sources.map((src: any, i: number) => ({
  id: `chunk-${i}`,
  filePath: src.file,
  lines: src.lines,
  content: src.content,     
  distance: src.distance    
}));
      setChunks(newChunks);

      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `<p>${response.answer}</p>`,
        sources: newChunks
      };
      setMessages(prev => [...prev, aiMsg]);

    } catch (error) {
      console.error(error);
      const errorMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `<p class="text-error">✈️ Pilot error: Could not reach the backend. Make sure Uvicorn is running.</p>`,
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
        messages={messages} 
        onSendMessage={handleSendMessage} 
        onCitationClick={setActiveCitationId}
        isLoading={isLoading} // Passing the loading state
      />
      <EvidencePanel chunks={chunks} activeCitationId={activeCitationId} />
    </div>
  );
}