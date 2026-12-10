import { useState } from 'react';
import { Sidebar } from '../components/workspace/Sidebar';
import { ChatArea } from '../components/workspace/ChatArea';
import { EvidencePanel } from '../components/workspace/EvidencePanel';
import type { Message, EvidenceChunk } from '../types';


const MOCK_EVIDENCE: EvidenceChunk[] = [
  {
    id: 'chunk-1',
    filePath: 'httpie/core.py',
    lines: '146-167',
    content: 'def main(\n    args: List[str] = sys.argv,\n    env: Environment = Environment(),\n) -> ExitStatus:\n    program_name, *args = args\n    return raw_main(\n        parser=get_parser(),\n        args=args,\n        env=env,\n    )',
    distance: 0.87
  },
  {
    id: 'chunk-2',
    filePath: 'httpie/argparser.py',
    lines: '81-125',
    content: 'class HTTPieArgumentParser(argparse.ArgumentParser):\n    def parse_args(self, env, args=None, namespace=None):\n        self.env = env\n        self.args = super().parse_args(args, namespace)\n        self._process_request_type()\n        return self.args',
    distance: 0.82
  }
];

const MOCK_MESSAGES: Message[] = [
  {
    id: 'msg-1',
    role: 'user',
    content: 'How does HTTPie parse CLI arguments and dispatch the main request pipeline?'
  },
  {
    id: 'msg-2',
    role: 'assistant',
    content: '<p>HTTPie separates CLI flag parsing from request execution across three modules. The entry point in <code class="font-code text-[12px] bg-black border border-outline px-1 py-0.5 rounded-sm text-white">httpie/core.py</code> initializes the parser and delegates parsed options to <code class="font-code text-[12px] bg-black border border-outline px-1 py-0.5 rounded-sm text-white">raw_main()</code>.</p>',
    sources: MOCK_EVIDENCE
  }
];

export function Workspace() {
  const [activeRepo, setActiveRepo] = useState('httpie/cli');
  const [messages, setMessages] = useState<Message[]>(MOCK_MESSAGES);
  const [activeCitationId, setActiveCitationId] = useState<string | null>(null);

  const handleSendMessage = (text: string) => {
    
    const userMsg: Message = { id: Date.now().toString(), role: 'user', content: text };
    setMessages(prev => [...prev, userMsg]);

    
    setTimeout(() => {
      const aiMsg: Message = {
        id: (Date.now() + 1).toString(),
        role: 'assistant',
        content: `<p>This is a simulated AI response to: <strong>${text}</strong>. In the final version, this will come from the backend RAG pipeline.</p>`,
        sources: MOCK_EVIDENCE
      };
      setMessages(prev => [...prev, aiMsg]);
    }, 1000);
  };

  const handleCitationClick = (id: string) => {
    setActiveCitationId(id);
    
    document.getElementById(id)?.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  };

  return (
    <div className="min-h-screen w-full flex flex-col lg:flex-row bg-background text-white">
      <Sidebar activeRepo={activeRepo} onSelectRepo={setActiveRepo} />
      <ChatArea 
        activeRepo={activeRepo} 
        messages={messages} 
        onSendMessage={handleSendMessage} 
        onCitationClick={handleCitationClick}
      />
      <EvidencePanel chunks={MOCK_EVIDENCE} activeCitationId={activeCitationId} />
    </div>
  );
}