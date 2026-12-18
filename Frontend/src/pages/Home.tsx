import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Header } from '../components/Header';
import { Input } from '../components/ui/Input';
import { Button } from '../components/ui/Button';
import { SampleRepos } from '../components/SampleRepos';
import { useAuth } from '../context/AuthContext';


export function Home() {
  const [url, setUrl] = useState('');
  const [error, setError] = useState('');
  const { user } = useAuth();
  const storageKey = user ? `recentRepos_${user.id}` : 'recentRepos_guest';

  const navigate = useNavigate();

 const handleAnalyze = (e: React.FormEvent) => {
    e.preventDefault();
    if (!url) return;

    if (!url.includes('github.com')) {
      setError('Please enter a valid GitHub URL (e.g., https://github.com/owner/repo).');
      return;
    }

    
    const normalizedUrl = url.trim().replace(/\/$/, '');
    
    
    const recent = JSON.parse(localStorage.getItem(storageKey) || '[]');
    const existing = recent.find((r: any) => r.url === normalizedUrl);

    if (existing && existing.id) {
      
      navigate('/workspace', {
        state: { 
          repoId: existing.id, 
          repoName: existing.name,
          fileCount: existing.fileCount || 0
        }
      });
      return;
    }

    
    navigate('/processing', { state: { url: normalizedUrl } });
  };

  return (
    <div className="min-h-screen w-full bg-grid-spotlight text-white flex flex-col justify-between">
      <Header />

      <main className="flex-1 flex flex-col items-center justify-center px-6 pt-32 pb-12">
        <div className="w-full max-w-[700px] flex flex-col items-center text-center gap-6">
          
          <div className="flex flex-col items-center gap-3">
            <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-surface border border-outline">
              <span className="inline-block w-2 h-2 rounded-full bg-success"></span>
              <span className="text-[12px] font-medium text-white">AI Software Engineer</span>
            </div>
            <h1 className="text-3xl md:text-[44px] md:leading-[52px] font-bold text-white tracking-tight">
              {user && (
  <p className="text-[12px] text-muted">
    You're logged in. Upload a new repo below to start.
  </p>
)}
            </h1>
            <p className="text-[14px] text-muted max-w-xl">
              Paste a GitHub repository. RepoPilot parses the code, indexes it, and lets you ask questions with verified file citations.
            </p>
          </div>

          <div className="w-full flex flex-col items-center gap-2">
            <form onSubmit={handleAnalyze} className="w-full flex flex-col md:flex-row items-center gap-2">
              <Input 
                type="url" 
                placeholder="https://github.com/owner/repo" 
                value={url}
                onChange={(e) => setUrl(e.target.value)}
                className="flex-1"
              />
              <Button type="submit" className="w-full md:w-auto h-[64px]">
                Analyze Repo
              </Button>
            </form>
            {error && <p className="text-error text-[12px] text-left w-full pl-1">{error}</p>}
            {!error && (
              <p className="text-[11px] font-medium text-muted text-left w-full pl-1">
                Paste the full URL (including https://). Only Python repos are supported in MVP.
              </p>
            )}
          </div>

          <SampleRepos onSelect={setUrl} />
          
        </div>
      </main>

      <footer className="w-full px-8 py-5 flex items-end justify-between text-muted border-t border-outline mt-auto">
        <span className="font-code text-[11px]">RepoPilot v0.1.0-beta</span>
        <span className="text-[11px] font-medium">AST-backed semantic indexing</span>
      </footer>
    </div>
  );
}