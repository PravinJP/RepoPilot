import type{ Message } from '../../types';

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

  // AI Message
  return (
    <div className="flex justify-start">
      <div className="w-full max-w-3xl flex flex-col gap-4">
        <div className="flex items-center gap-2">
          <span className="text-[11px] font-medium uppercase tracking-wider text-accent">RepoPilot</span>
          <span className="font-code text-[11px] text-muted">{message.sources?.length || 0} chunks retrieved</span>
        </div>

        <div className="flex flex-col gap-3 text-slate-200 text-[14px]">
          <p dangerouslySetInnerHTML={{ __html: message.content }} />
        </div>

        {/* Source Citations Row */}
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