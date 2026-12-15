import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';

interface RepoItem {
  name: string;
  url: string;
}

export function Sidebar({ activeRepo, onSelectRepo }: { activeRepo: string, onSelectRepo: (repo: string) => void }) {
  const navigate = useNavigate();
  const [repos, setRepos] = useState<RepoItem[]>([]);

  useEffect(() => {
    const stored = JSON.parse(localStorage.getItem('recentRepos') || '[]');
    if (stored.length > 0) {
      setRepos(stored);
    } else {
      // Fallback if localStorage is empty
      setRepos([
        { name: 'httpie/cli', url: 'https://github.com/httpie/cli' },
        { name: 'pallets/flask', url: 'https://github.com/pallets/flask' },
        { name: 'psf/requests', url: 'https://github.com/psf/requests' },
      ]);
    }
  }, [activeRepo]); 

  const handleNewRepo = () => {
    navigate('/');
  };

  return (
    <aside className="w-full lg:w-[280px] shrink-0 bg-surface-low border-r border-outline flex flex-col justify-between h-screen max-h-screen">
      <div className="flex flex-col">
        
        <div className="px-4 py-4 border-b border-outline flex items-center gap-3">
          <div className="w-8 h-8 rounded-sm bg-surface-high border border-outline flex items-center justify-center shrink-0">
            <img src="logo.png h-[18px]" alt="" />
          </div>
          <div className="flex flex-col">
            <span className="font-bold text-[18px] text-white tracking-tight">RepoPilot</span>
            <span className="text-[11px] font-medium text-muted">AI Software Engineer</span>
          </div>
        </div>

        
        <div className="px-3 py-4 flex flex-col gap-2">
          <div className="px-2 flex items-center justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted">Recent Repos</h2>
            <span className="font-code text-[11px] text-muted">{repos.length}</span>
          </div>

          <nav className="flex flex-col gap-1 overflow-y-auto max-h-[calc(100vh-250px)]">
            {repos.map((repo) => (
              <button 
                key={repo.url}
                onClick={() => onSelectRepo(repo.name)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm border text-left transition-colors ${
                  activeRepo === repo.name 
                    ? 'bg-surface-high border-outline' 
                    : 'bg-transparent border-transparent hover:bg-surface'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-[16px] shrink-0 ${activeRepo === repo.name ? 'text-accent' : 'text-muted'}`}>📁</span>
                  <span className={`font-code text-[12px] truncate ${activeRepo === repo.name ? 'text-white' : 'text-slate-300'}`}>
                    {repo.name}
                  </span>
                </div>
                {activeRepo === repo.name && (
                  <span className="w-2 h-2 rounded-full bg-success shrink-0"></span>
                )}
              </button>
            ))}
          </nav>
        </div>
      </div>

      
      <div className="p-4 border-t border-outline">
        <button 
          onClick={handleNewRepo}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-surface text-white border border-outline hover:bg-surface-high hover:border-accent transition-colors"
        >
          <span className="text-[16px] text-accent">+</span>
          <span className="text-[12px] font-medium">Connect New Repo</span>
        </button>
      </div>
    </aside>
  );
}