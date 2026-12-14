import type { EvidenceChunk } from '../../types';

export function EvidencePanel({ chunks, activeCitationId }: { chunks: EvidenceChunk[], activeCitationId: string | null }) {
  return (
    <aside className="w-full lg:w-[400px] shrink-0 bg-surface-low border-l border-outline flex flex-col min-h-screen max-h-screen">
      <div className="px-4 py-3 border-b border-outline flex items-center justify-between shrink-0">
        <div className="flex items-center gap-2">
          <span className="text-[18px] text-accent">📄</span>
          <h2 className="text-[14px] font-semibold text-white">Retrieved Evidence</h2>
        </div>
        <span className="font-code text-[11px] text-muted">{chunks.length} chunks</span>
      </div>

      <div className="flex-1 overflow-y-auto p-4 flex flex-col gap-3">
        {chunks.map((chunk) => (
          <article 
            key={chunk.id} 
            id={chunk.id}
            className={`rounded-sm bg-surface border overflow-hidden transition-colors flex flex-col ${
              activeCitationId === chunk.id ? 'border-accent' : 'border-outline'
            }`}
          >
            <header className="flex items-center justify-between gap-2 px-3 py-2 bg-surface-high border-b border-outline shrink-0">
              <div className="flex flex-col min-w-0">
                <span className="font-code text-[11px] text-white truncate">{chunk.filePath}</span>
                <span className="font-code text-[11px] text-muted">Lines {chunk.lines}</span>
              </div>
              <span className="font-code text-[11px] text-accent bg-black border border-outline px-2 py-1 rounded-sm shrink-0">
                {chunk.distance.toFixed(2)} dist
              </span>
            </header>
            {/* FIXED: Added max-height and overflow-y for long code */}
            <div className="p-3 bg-black overflow-x-auto overflow-y-auto max-h-[300px]">
              <pre className="font-code text-[11px] text-slate-300 leading-relaxed"><code>{chunk.content}</code></pre>
            </div>
          </article>
        ))}
      </div>
    </aside>
  );
}