export function IngestionStepper({ repoName }: { repoName: string }) {
  return (
    <section className="w-full rounded bg-surface border border-outline p-5 text-left flex flex-col gap-4 mt-4">
      <div className="flex items-center justify-between border-b border-outline pb-3">
        <span className="font-code text-[12px] text-white">Indexing {repoName}...</span>
        <span className="font-code text-[12px] text-accent tabular-nums">57%</span>
      </div>

      <ol className="flex flex-col gap-3">
        <li className="flex items-center gap-3">
          <span className="text-[16px] text-success shrink-0">✓</span>
          <span className="font-body text-[13px] text-white">Cloning repository</span>
        </li>
        <li className="flex items-center gap-3">
          <span className="text-[16px] text-success shrink-0">✓</span>
          <span className="font-body text-[13px] text-white">Walking file tree</span>
        </li>
        <li className="flex items-center gap-3">
          <span className="w-4 flex items-center justify-center shrink-0">
            <span className="w-2 h-2 rounded-full bg-accent active-dot-pulse"></span>
          </span>
          <span className="font-semibold text-[14px] text-white">Parsing AST chunks</span>
        </li>
        <li className="flex items-center gap-3">
          <span className="w-4 flex items-center justify-center shrink-0">
            <span className="w-3 h-3 rounded-full border border-outline"></span>
          </span>
          <span className="font-body text-[13px] text-muted">Generating embeddings</span>
        </li>
        <li className="flex items-center gap-3">
          <span className="w-4 flex items-center justify-center shrink-0">
            <span className="w-3 h-3 rounded-full border border-outline"></span>
          </span>
          <span className="font-body text-[13px] text-muted">Building vector index</span>
        </li>
      </ol>

      <div className="w-full bg-black border border-outline rounded-sm p-3 font-code text-[12px] leading-relaxed overflow-x-auto">
        <div className="flex flex-col gap-1">
          <div><span className="text-success tabular-nums">[10:02:14]</span> <span className="text-muted">Cloning repository...</span></div>
          <div><span className="text-success tabular-nums">[10:02:17]</span> <span className="text-muted">Found 133 Python files.</span></div>
          <div><span className="text-success tabular-nums">[10:02:18]</span> <span className="text-white">Parsing httpie/core.py -&gt; 12 chunks.</span></div>
          <div><span className="text-success tabular-nums">[10:02:19]</span> <span className="text-white">Parsing httpie/cli/argparser.py -&gt; 34 chunks.</span></div>
          <div className="text-white"><span className="terminal-cursor">▌</span></div>
        </div>
      </div>
    </section>
  );
}