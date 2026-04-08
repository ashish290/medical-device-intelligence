import { BrowserRouter as Router, Routes, Route, Navigate } from 'react-router-dom';
import { Navbar } from './components/layout/Navbar';
import { Sidebar } from './components/layout/Sidebar';
import { Toast } from './components/ui/Toast';

// Pages
import { Dashboard } from './pages/Dashboard';
import { EventsExplorer } from './pages/EventsExplorer';
import { Analytics } from './pages/Analytics';
import { AISearch } from './pages/AISearch';
import { Pipeline } from './pages/Pipeline';

function App() {
  return (
    <Router>
      <div className="min-h-screen bg-[#0f1117] flex flex-col">
        <Navbar />
        <div className="flex flex-1 overflow-hidden">
          <Sidebar />
          <main className="flex-1 overflow-y-auto px-4 md:px-8 py-8 custom-scrollbar">
            <Routes>
              <Route path="/" element={<Dashboard />} />
              <Route path="/explorer" element={<EventsExplorer />} />
              <Route path="/analytics" element={<Analytics />} />
              <Route path="/ai-search" element={<AISearch />} />
              <Route path="/pipeline" element={<Pipeline />} />
              <Route path="*" element={<Navigate to="/" replace />} />
            </Routes>
          </main>
        </div>
        <Toast />
      </div>
    </Router>
  );
}

export default App;
