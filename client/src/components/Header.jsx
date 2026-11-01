import { Menu } from 'lucide-react';

const PAGE_TITLES = {
  dashboard: { title: 'Dashboard', subtitle: 'Here\'s your daily overview' },
  tasks: { title: 'Daily Tasks', subtitle: 'Manage and track your tasks' },
  food: { title: 'Food Tracker', subtitle: 'Log your daily meals and nutrition' },
  sleep: { title: 'Sleep Tracker', subtitle: 'Monitor your sleep schedule' },
  settings: { title: 'Settings', subtitle: 'Manage your preferences' },
};

export default function Header({ page, onMenuClick }) {
  const { title, subtitle } = PAGE_TITLES[page] || PAGE_TITLES.dashboard;
  const now = new Date();
  const dateStr = now.toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric', year: 'numeric' });
  const hour = now.getHours();
  const greeting = hour < 12 ? 'Good morning' : hour < 17 ? 'Good afternoon' : 'Good evening';

  return (
    <header className="header">
      <div style={{ display: 'flex', alignItems: 'center', gap: 12 }}>
        <button className="hamburger" onClick={onMenuClick} aria-label="Open menu">
          <Menu size={22} />
        </button>
        <div className="header-left">
          <h2>{title}</h2>
          <p>{subtitle}</p>
        </div>
      </div>
      <div className="header-right">
        <span className="header-date">{dateStr}</span>
        <div className="avatar" title={greeting}>U</div>
      </div>
    </header>
  );
}
