import ReactMarkdown from 'react-markdown';
import remarkGfm from 'remark-gfm';
import type { Message } from '../../types';

export function ChatMessage({ message, onCitationClick }: { message: Message, onCitationClick: (id: string) => void }) {
  if (message.role === 'user') {
    return (
      <div className="flex justify-end">
        <div className="max-w-xl rounded-sm bg-surface-high border border-outline px-4 py-3">
          <p className="text-[14px] text-white">{message.content}</p>
        </div>
      </div>
    );
  }

  
  return (
    <div className="flex justify-start">
      <div className="w-full max-w-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-accent">RepoPilot</span>
          <span className="font-code text-[11px] text-muted">{message.sources?.length || 0} chunks retrieved</span>
        </div>

        
        <div className="flex flex-col gap-3 text-slate-200 text-[14px] leading-relaxed">
          <ReactMarkdown 
            remarkPlugins={[remarkGfm]}
            components={{
              
              ul: ({node, ...props}) => <ul className="list-disc pl-5 space-y-1 my-2" {...props} />,
              ol: ({node, ...props}) => <ol className="list-decimal pl-5 space-y-1 my-2" {...props} />,
              
              strong: ({node, ...props}) => <strong className="font-semibold text-white" {...props} />,
              
              code: ({node, inline, ...props}: any) => 
                inline 
                  ? <code className="font-code text-[12px] bg-black border border-outline px-1.5 py-0.5 rounded-sm text-white" {...props} />
                  : <code className="block font-code text-[12px] bg-black border border-outline p-3 rounded-sm overflow-x-auto my-2 text-white" {...props} />,
              
              pre: ({node, ...props}) => <pre className="bg-black border border-outline rounded-sm my-2 overflow-hidden" {...props} />,
              // Style tables (in case the LLM returns one)
              table: ({node, ...props}) => <table className="w-full text-left border-collapse my-4 border border-outline" {...props} />,
              th: ({node, ...props}) => <th className="px-3 py-2 bg-surface-high border-b border-outline font-semibold text-white" {...props} />,
              td: ({node, ...props}) => <td className="px-3 py-2 border-b border-outline text-slate-300" {...props} />,
            }}
          >
            {message.content}
          </ReactMarkdown>
        </div>

        
        {message.sources && message.sources.length > 0 && (
          <div className="flex flex-wrap items-center gap-2 pt-1">
            <span className="text-[11px] font-medium text-muted mr-1">Sources:</span>
            {message.sources.map((source) => (
              <button 
                key={source.id}
                onClick={() => onCitationClick(source.id)}
                className="inline-flex items-center px-3 py-1 rounded-full bg-black border border-outline text-accent hover:border-accent transition-colors"
              >
                <span className="font-code text-[11px]">
                  [{source.filePath}:{source.lines}]
                </span>
              </button>
            ))}
          </div>
        )}
      </div>
    </div>
  );
}