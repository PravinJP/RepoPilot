import { BrowserRouter, Routes, Route } from 'react-router';
import { Home } from './pages/Home';
import { Processing } from './pages/Processing';
import { Workspace } from './pages/Workspace'; // <-- New Import

function App() {
  return (
    <BrowserRouter>
      <div className="dark bg-background text-white min-h-screen">
        <Routes>
          <Route path="/" element={<Home />} />
          <Route path="/processing" element={<Processing />} />
          <Route path="/workspace" element={<Workspace />} /> {/* <-- New Route */}
        </Routes>
      </div>
    </BrowserRouter>
  );
}

export default App;