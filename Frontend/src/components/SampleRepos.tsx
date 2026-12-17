import { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';


interface RecentRepo {
  name: string;
  url: string;
}

export function SampleRepos({ onSelect }: { onSelect: (url: string) => void }) {
  const [recentRepos, setRecentRepos] = useState<RecentRepo[]>([]);
  const { user } = useAuth();
const storageKey = user ? `recentRepos_${user.id}` : 'recentRepos_guest';


  useEffect(() => {
  const stored = localStorage.getItem(storageKey);
  if (stored) setRecentRepos(JSON.parse(stored));
  else setRecentRepos([{ name: 'httpie/cli', url: 'https://github.com/httpie/cli' },
        { name: 'pallets/flask', url: 'https://github.com/pallets/flask' },
        { name: 'psf/requests', url: 'https://github.com/psf/requests' },]);
}, [storageKey]);

  return (
    <section className="w-full flex flex-col gap-3 pt-4">
      <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted text-left">
        Recently Indexed
      </h2>
      <div className="w-full grid grid-cols-1 md:grid-cols-3 gap-3 items-stretch text-left">
        {recentRepos.map((repo) => (
          <button 
            key={repo.url}
            type="button" 
            onClick={() => onSelect(repo.url)}
            className="h-full rounded bg-surface border border-outline p-3 flex flex-col justify-between gap-1 hover:bg-surface-high hover:border-muted transition-colors text-left"
          >
            <span className="font-code text-[12px] text-white">{repo.name}</span>
            <span className="font-code text-[11px] text-muted">Click to analyze</span>
          </button>
        ))}
      </div>
    </section>
  );
}