// App.tsx
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import { AuthProvider } from './context/AuthContext';
import { Home } from './pages/Home';
import { Processing } from './pages/Processing';
import { Workspace } from './pages/Workspace';
import { Auth } from './pages/Auth';

function App() {
  return (
    <BrowserRouter>
      <AuthProvider>
        <div className="dark bg-background text-white min-h-screen">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/auth" element={<Auth />} />
            <Route path="/processing" element={<Processing />} />
            <Route path="/workspace" element={<Workspace />} />
          </Routes>
        </div>
      </AuthProvider>
    </BrowserRouter>
  );
}

export default App;