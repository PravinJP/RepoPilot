interface ProcessingCardProps {
  repoName: string;
  localPath: string;
  currentStep: number;
  progressPercent: number;
  fileCount: number;
}

export function ProcessingCard({ repoName, localPath, currentStep, progressPercent, fileCount }: ProcessingCardProps) {
  const getStepState = (stepNumber: number) => {
    if (stepNumber < currentStep) return 'completed';
    if (stepNumber === currentStep) return 'active';
    return 'pending';
  };

  return (
    <section className="w-full max-w-[800px] bg-surface border border-outline rounded-none flex flex-col mt-24">
      
      <header className="px-6 py-5 border-b border-outline flex flex-col gap-1">
        <span className="font-code text-[11px] uppercase tracking-widest text-muted">INGESTING</span>
        <h1 className="font-headline text-[24px] text-white">
          <span className="text-muted font-normal">Repository:</span> <span className="font-bold">{repoName}</span>
        </h1>
        <p className="font-code text-[11px] text-muted">
          Cloned to {localPath}
        </p>
      </header>

      <div className="px-6 py-5 border-b border-outline flex flex-col gap-5">
        <ol className="flex flex-col gap-5">

          {/* Step 1: Cloning */}
          <li className="flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              {getStepState(1) === 'completed' && <span className="text-[18px] text-success">✓</span>}
              {getStepState(1) === 'active' && <span className="w-2.5 h-2.5 rounded-full bg-accent active-dot-pulse"></span>}
              {getStepState(1) === 'pending' && <span className="w-3.5 h-3.5 rounded-full border-2 border-outline"></span>}
            </div>
            <div className="flex flex-col gap-1">
              <span className={`font-semibold text-[14px] ${getStepState(1) === 'pending' ? 'text-muted' : 'text-white'}`}>Cloning repository</span>
              <span className="font-body text-[13px] text-muted">
                {getStepState(1) === 'completed' ? `${fileCount} files detected` : 'Waiting...'}
              </span>
            </div>
          </li>

          {/* Step 2: Walking */}
          <li className="flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              {getStepState(2) === 'completed' && <span className="text-[18px] text-success">✓</span>}
              {getStepState(2) === 'active' && <span className="w-2.5 h-2.5 rounded-full bg-accent active-dot-pulse"></span>}
              {getStepState(2) === 'pending' && <span className="w-3.5 h-3.5 rounded-full border-2 border-outline"></span>}
            </div>
            <div className="flex flex-col gap-1">
              <span className={`font-semibold text-[14px] ${getStepState(2) === 'pending' ? 'text-muted' : 'text-white'}`}>Walking file tree</span>
              <span className="font-code text-[11px] text-muted">
                {getStepState(2) === 'completed' ? 'Skipped .git, venv, __pycache__.' : 'Waiting...'}
              </span>
            </div>
          </li>

          {/* Step 3: Parsing */}
          <li className="flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              {getStepState(3) === 'completed' && <span className="text-[18px] text-success">✓</span>}
              {getStepState(3) === 'active' && <span className="w-2.5 h-2.5 rounded-full bg-accent active-dot-pulse"></span>}
              {getStepState(3) === 'pending' && <span className="w-3.5 h-3.5 rounded-full border-2 border-outline"></span>}
            </div>
            <div className="flex-1 min-w-0 flex flex-col gap-2">
              <div className="flex flex-col gap-1">
                <span className={`font-semibold text-[14px] ${getStepState(3) === 'pending' ? 'text-muted' : 'text-white'}`}>Parsing AST chunks</span>
                <span className="font-body text-[13px] text-muted">
                  {getStepState(3) === 'completed' ? 'Extracted all functions.' : `Extracting functions and classes... ${progressPercent}%`}
                </span>
              </div>
              
              {getStepState(3) === 'active' && (
                <div className="w-full h-1 bg-outline rounded-none overflow-hidden mt-1">
                  <div className="h-full bg-accent rounded-none transition-all duration-300" style={{ width: `${progressPercent}%` }}></div>
                </div>
              )}
            </div>
          </li>

          {/* Step 4: Embeddings */}
          <li className="flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              {getStepState(4) === 'completed' && <span className="text-[18px] text-success">✓</span>}
              {getStepState(4) === 'active' && <span className="w-2.5 h-2.5 rounded-full bg-accent active-dot-pulse"></span>}
              {getStepState(4) === 'pending' && <span className="w-3.5 h-3.5 rounded-full border-2 border-outline"></span>}
            </div>
            <div className="flex flex-col gap-1">
              <span className={`font-semibold text-[14px] ${getStepState(4) === 'pending' ? 'text-muted' : 'text-white'}`}>Generating embeddings</span>
              <span className="font-body text-[13px] text-muted">
                {getStepState(4) === 'pending' ? 'Waiting...' : 'Embedding chunks via Gemini...'}
              </span>
            </div>
          </li>

          {/* Step 5: Vector Index */}
          <li className="flex items-start gap-3">
            <div className="w-5 h-5 flex items-center justify-center shrink-0 mt-0.5">
              {getStepState(5) === 'completed' && <span className="text-[18px] text-success">✓</span>}
              {getStepState(5) === 'active' && <span className="w-2.5 h-2.5 rounded-full bg-accent active-dot-pulse"></span>}
              {getStepState(5) === 'pending' && <span className="w-3.5 h-3.5 rounded-full border-2 border-outline"></span>}
            </div>
            <div className="flex flex-col gap-1">
              <span className={`font-semibold text-[14px] ${getStepState(5) === 'pending' ? 'text-muted' : 'text-white'}`}>Building vector index</span>
              <span className="font-body text-[13px] text-muted">
                {getStepState(5) === 'pending' ? 'Waiting...' : 'Finalizing database...'}
              </span>
            </div>
          </li>

        </ol>
      </div>

      <div className="px-6 py-5 flex flex-col gap-5">
        <div className="w-full bg-black border border-outline rounded-none p-4 font-code text-[12px] leading-relaxed overflow-x-auto">
          <div className="flex flex-col gap-1">
            <div><span className="text-success tabular-nums">[10:02:14]</span> <span className="text-white">Cloning {repoName}...</span></div>
            <div><span className="text-success tabular-nums">[10:02:16]</span> <span className="text-white">Cloned successfully (depth=1).</span></div>
            <div><span className="text-success tabular-nums">[10:02:17]</span> <span className="text-white">Found {fileCount} Python files.</span></div>
            {currentStep >= 3 && <div><span className="text-success tabular-nums">[10:02:18]</span> <span className="text-white">Parsing AST chunks...</span></div>}
            {currentStep >= 4 && <div><span className="text-success tabular-nums">[10:02:22]</span> <span className="text-white">Embedding chunks with Gemini...</span></div>}
            <div className="text-white"><span className="terminal-cursor">▌</span></div>
          </div>
        </div>

        <div className="flex items-center justify-end">
          <button className="px-3 py-2 rounded-none bg-transparent border border-outline text-muted hover:text-white hover:border-muted transition-colors cursor-pointer">
            <span className="text-[12px] font-medium">Cancel Ingestion</span>
          </button>
        </div>
      </div>

    </section>
  );
}