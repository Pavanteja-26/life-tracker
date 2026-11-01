import { useState } from 'react';
import { Activity, Info } from 'lucide-react';

export default function SettingsPage() {
  const [darkMode, setDarkMode] = useState(false);
  const [notifications, setNotifications] = useState(false);

  const toggleDark = () => {
    const next = !darkMode;
    setDarkMode(next);
    document.body.classList.toggle('dark', next);
  };

  return (
    <div className="page" style={{ maxWidth: 640 }}>
      <p className="page-subtitle">Manage your application preferences</p>

      {/* Profile */}
      <div className="settings-section">
        <h3>Profile</h3>
        <div className="profile-card">
          <div className="profile-avatar">U</div>
          <div className="profile-info">
            <h4>Demo User</h4>
            <p>Using LifeTrack as a demo prototype</p>
            <p style={{ marginTop: 4, fontSize: 12, color: 'var(--text-light)' }}>
              No authentication in this version
            </p>
          </div>
        </div>
      </div>

      {/* Preferences */}
      <div className="settings-section">
        <h3>Preferences</h3>
        <div className="card">
          <div className="toggle-wrap">
            <div>
              <div className="toggle-label">Dark Mode</div>
              <div className="toggle-sub">Switch to a darker interface</div>
            </div>
            <button className={`toggle ${darkMode ? 'on' : ''}`} onClick={toggleDark} aria-label="Toggle dark mode" />
          </div>
          <div className="toggle-wrap">
            <div>
              <div className="toggle-label">Browser Notifications</div>
              <div className="toggle-sub">Get reminders (UI only in this version)</div>
            </div>
            <button className={`toggle ${notifications ? 'on' : ''}`} onClick={() => setNotifications(n => !n)} aria-label="Toggle notifications" />
          </div>
        </div>
      </div>

      {/* About */}
      <div className="settings-section">
        <h3>About</h3>
        <div className="card">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
            <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Activity size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>LifeTrack</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Daily Routine & Lifestyle Tracker · v1.0.0</div>
            </div>
          </div>
          <div style={{ borderTop: '1px solid var(--border)', paddingTop: 14 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'flex-start', color: 'var(--text-muted)', fontSize: 13 }}>
              <Info size={15} style={{ marginTop: 1, flexShrink: 0 }} />
              <span>
                This is an academic prototype demonstrating the MERN stack (MongoDB, Express, React, Node.js).
                Data is stored per-day without user authentication. All records are shared in demo mode.
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* Stack info */}
      <div className="settings-section">
        <h3>Technology Stack</h3>
        <div className="card">
          {[
            { label: 'Frontend', value: 'React.js + Vite' },
            { label: 'Styling', value: 'Plain CSS with Flexbox & Grid' },
            { label: 'Backend', value: 'Node.js + Express.js' },
            { label: 'Database', value: 'MongoDB + Mongoose' },
            { label: 'Icons', value: 'Lucide React' },
            { label: 'HTTP Client', value: 'Axios' },
          ].map(({ label, value }) => (
            <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
              <span style={{ color: 'var(--text-muted)' }}>{label}</span>
              <span style={{ fontWeight: 500 }}>{value}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
