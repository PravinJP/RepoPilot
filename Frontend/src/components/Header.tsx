import logo from '../assets/logo.png';
import { Badge } from './ui/Badge';

export function Header() {
  return (
    
    <header className="w-full px-8 py-5 flex items-center justify-between gap-3 border-b border-outline bg-background/50 backdrop-blur-sm fixed top-0 z-50">
      
      
      <div className="flex items-center gap-3">
        <img src={logo} alt="RepoPilot Logo" className="h-12 w-auto" />
        
        <Badge>BETA</Badge>
      </div>

      
      <nav className="flex items-center gap-6">
        <a href="#github" className="text-[13px] font-medium text-muted hover:text-white transition-colors">
          GitHub
        </a>
        <a href="#docs" className="text-[13px] font-medium text-muted hover:text-white transition-colors">
          Docs
        </a>
      </nav>
      
    </header>
  );
}