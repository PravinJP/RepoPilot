const SAMPLE_REPOS = [
  { url: "https://github.com/httpie/cli", name: "httpie/cli", files: "133 files" },
  { url: "https://github.com/pallets/flask", name: "pallets/flask", files: "124 files" },
  { url: "https://github.com/tiangolo/fastapi", name: "tiangolo/fastapi", files: "1,020 files" },
];

export function SampleRepos({ onSelect }: { onSelect: (url: string) => void }) {
  return (
    <section className="w-full flex flex-col gap-3 pt-4">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted text-left">Recently Indexed Repositories</h2>
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch text-left">
        {SAMPLE_REPOS.map((repo) => (
          <button 
            key={repo.url}
            type="button" 
            onClick={() => onSelect(repo.url)}
            className="h-full rounded bg-surface border border-outline p-3 flex flex-col justify-between gap-1 hover:bg-surface-high hover:border-muted transition-colors text-left"
          >
            <span className="font-code text-[12px] text-white">{repo.name}</span>
            <span className="font-code text-[11px] text-muted tabular-nums">{repo.files}</span>
          </button>
        ))}
      </div>
    </section>
  );
}