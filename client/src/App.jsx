import { useState } from 'react';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import Dashboard from './pages/Dashboard';
import Tasks from './pages/Tasks';
import FoodTracker from './pages/FoodTracker';
import SleepTracker from './pages/SleepTracker';
import Settings from './pages/Settings';
import './index.css';

const PAGES = { dashboard: Dashboard, tasks: Tasks, food: FoodTracker, sleep: SleepTracker, settings: Settings };

export default function App() {
  const [page, setPage] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const PageComponent = PAGES[page] || Dashboard;

  return (
    <div className="app-layout">
      <Sidebar
        active={page}
        onNavigate={setPage}
        isOpen={sidebarOpen}
        onClose={() => setSidebarOpen(false)}
      />
      <div className="main-content">
        <Header page={page} onMenuClick={() => setSidebarOpen(true)} />
        <PageComponent />
      </div>
    </div>
  );
}
