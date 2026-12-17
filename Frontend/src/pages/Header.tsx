import { useNavigate } from 'react-router-dom';
import logo from '../assets/logo.png';
import { Badge } from '../components/ui/Badge';
import { useAuth } from '../context/AuthContext';

export function Header() {
  const navigate = useNavigate();
  const { user, logout } = useAuth();

  return (
    <header className="w-full px-8 py-4 flex items-center justify-between gap-3 border-b border-outline bg-background/50 backdrop-blur-sm fixed top-0 z-50">
      <div className="flex items-center gap-3">
        <img src={logo} alt="RepoPilot Logo" className="h-10 w-auto" />
        <Badge>BETA</Badge>
      </div>

      <nav className="flex items-center gap-4">
        <a href="#github" className="text-[13px] font-medium text-muted hover:text-white transition-colors">
          GitHub
        </a>
        <a href="#docs" className="text-[13px] font-medium text-muted hover:text-white transition-colors">
          Docs
        </a>
        
        {user ? (
          <>
            <span className="text-[12px] text-muted">Hi, {user.email}</span>
            <button 
              onClick={logout} 
              className="text-[12px] text-red-400 hover:text-red-300 transition-colors"
            >
              Logout
            </button>
          </>
        ) : (
          <button 
            onClick={() => navigate('/auth')} 
            className="px-3 py-1.5 rounded-sm bg-primary text-white text-[12px] font-medium border border-accent hover:bg-blue-600 transition-colors"
          >
            Login / Sign Up
          </button>
        )}
      </nav>
    </header>
  );
}