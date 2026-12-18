import { useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import type { RepoMetadata } from '../../types';
import { useAuth } from '../../context/AuthContext';
import Logo2 from '../../assets/Logo2.png';

export function Sidebar({ 
  activeRepoName, 
  onSelectRepo 
}: { 
  activeRepoName: string, 
  onSelectRepo: (id: number, name: string) => void 
}) {
  const navigate = useNavigate();
  const [repos, setRepos] = useState<RepoMetadata[]>([]);
  const { user } = useAuth();
const storageKey = user ? `recentRepos_${user.id}` : 'recentRepos_guest';


  useEffect(() => {
  const stored = JSON.parse(localStorage.getItem(storageKey) || '[]');
  setRepos(stored);
}, [storageKey]);

  return (
    <aside className="w-full lg:w-[280px] shrink-0 bg-surface-low border-r border-outline flex flex-col justify-between h-screen max-h-screen">
      <div className="flex flex-col">
        <div className="px-4 py-4 border-b border-outline flex items-center gap-3">
          <div className="w-12 h-12 rounded-sm bg-surface-high border border-outline flex items-center justify-center shrink-0 overflow-hidden">
  <img src={Logo2} alt="RepoPilot Logo" className="w-full h-full object-contain p-1" />
</div>
          <div className="flex flex-col">
            <span className="font-bold text-[18px] text-white tracking-tight">RepoPilot</span>
            <span className="text-[11px] font-medium text-muted">AI Software Engineer</span>
          </div>
        </div>

        <div className="px-3 py-4 flex flex-col gap-2">
          <div className="px-2 flex items-center justify-between">
            <h2 className="text-[11px] font-medium uppercase tracking-wider text-muted">Recent Repos</h2>
          </div>

          <nav className="flex flex-col gap-1 overflow-y-auto">
            {repos.map((repo) => (
              <button 
                key={repo.id}
                onClick={() => onSelectRepo(repo.id, repo.name)}
                className={`w-full flex items-center justify-between gap-2 px-3 py-2 rounded-sm border text-left transition-colors ${
                  activeRepoName === repo.name 
                    ? 'bg-surface-high border-outline' 
                    : 'bg-transparent border-transparent hover:bg-surface'
                }`}
              >
                <div className="flex items-center gap-2 min-w-0">
                  <span className={`text-[16px] shrink-0 ${activeRepoName === repo.name ? 'text-accent' : 'text-muted'}`}>📁</span>
                  <span className={`font-code text-[12px] truncate ${activeRepoName === repo.name ? 'text-white' : 'text-slate-300'}`}>
                    {repo.name}
                  </span>
                </div>
              </button>
            ))}
          </nav>
        </div>
      </div>

      <div className="p-4 border-t border-outline">
        <button 
          onClick={() => navigate('/')}
          className="w-full flex items-center justify-center gap-2 px-3 py-2 rounded-sm bg-surface text-white border border-outline hover:bg-surface-high hover:border-accent transition-colors"
        >
          <span className="text-[16px] text-accent">+</span>
          <span className="text-[12px] font-medium">Connect New Repo</span>
        </button>
      </div>
    </aside>
  );
}