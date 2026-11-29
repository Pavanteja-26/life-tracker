import { useState, useEffect } from 'react';
import { Save, User, Lock, Palette, Bell, Eye, EyeOff, AlertCircle, CheckCircle, Activity } from 'lucide-react';
import { userService } from '../services/api';
import { useAuth } from '../context/AuthContext';

function SuccessMsg({ msg }) {
  if (!msg) return null;
  return <div className="alert alert-success" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><CheckCircle size={16} /> {msg}</div>;
}

function ErrorMsg({ msg }) {
  if (!msg) return null;
  return <div className="alert alert-error" style={{ display: 'flex', alignItems: 'center', gap: 8 }}><AlertCircle size={16} /> {msg}</div>;
}

export default function Settings() {
  const { user, updateUser } = useAuth();
  const [profile, setProfile] = useState({ name: user?.name || '', email: user?.email || '' });
  const [prefs, setPrefs] = useState(user?.preferences || { theme: 'light', calorieGoal: 2000, sleepGoal: 480, notifications: false });
  const [passwords, setPasswords] = useState({ currentPassword: '', newPassword: '', confirmPassword: '' });
  const [showPass, setShowPass] = useState(false);
  const [profileMsg, setProfileMsg] = useState('');
  const [profileErr, setProfileErr] = useState('');
  const [prefMsg, setPrefMsg] = useState('');
  const [prefErr, setPrefErr] = useState('');
  const [passMsg, setPassMsg] = useState('');
  const [passErr, setPassErr] = useState('');
  const [savingProfile, setSavingProfile] = useState(false);
  const [savingPrefs, setSavingPrefs] = useState(false);
  const [savingPass, setSavingPass] = useState(false);

  // Apply theme on change
  useEffect(() => {
    document.body.classList.toggle('dark', prefs.theme === 'dark');
  }, [prefs.theme]);

  const handleProfileSave = async (e) => {
    e.preventDefault();
    if (!profile.name.trim()) { setProfileErr('Name is required'); return; }
    setSavingProfile(true); setProfileErr(''); setProfileMsg('');
    try {
      const res = await userService.updateProfile({ name: profile.name.trim() });
      updateUser(res.user);
      setProfileMsg('Profile updated successfully!');
      setTimeout(() => setProfileMsg(''), 3000);
    } catch (err) {
      setProfileErr(err.response?.data?.message || 'Failed to update profile.');
    }
    setSavingProfile(false);
  };

  const handlePrefSave = async () => {
    setSavingPrefs(true); setPrefErr(''); setPrefMsg('');
    try {
      const res = await userService.updateProfile({ preferences: prefs });
      updateUser(res.user);
      setPrefMsg('Preferences saved!');
      setTimeout(() => setPrefMsg(''), 3000);
    } catch (err) {
      setPrefErr(err.response?.data?.message || 'Failed to save preferences.');
    }
    setSavingPrefs(false);
  };

  const handlePassChange = async (e) => {
    e.preventDefault();
    if (!passwords.currentPassword || !passwords.newPassword) { setPassErr('Please fill all password fields.'); return; }
    if (passwords.newPassword !== passwords.confirmPassword) { setPassErr('New passwords do not match.'); return; }
    if (passwords.newPassword.length < 6) { setPassErr('New password must be at least 6 characters.'); return; }
    setSavingPass(true); setPassErr(''); setPassMsg('');
    try {
      await userService.changePassword({ currentPassword: passwords.currentPassword, newPassword: passwords.newPassword });
      setPassMsg('Password changed successfully!');
      setPasswords({ currentPassword: '', newPassword: '', confirmPassword: '' });
      setTimeout(() => setPassMsg(''), 3000);
    } catch (err) {
      setPassErr(err.response?.data?.message || 'Failed to change password.');
    }
    setSavingPass(false);
  };

  return (
    <div className="page" style={{ maxWidth: 700 }}>
      <p className="page-subtitle">Manage your profile and application preferences</p>

      {/* Profile */}
      <div className="settings-section">
        <h3><User size={16} style={{ display: 'inline', marginRight: 8 }} />Profile Information</h3>
        <div className="card">
          <div className="profile-card" style={{ marginBottom: 20 }}>
            <div className="profile-avatar">{user?.name?.[0]?.toUpperCase() || 'U'}</div>
            <div className="profile-info">
              <h4>{user?.name}</h4>
              <p>{user?.email}</p>
              <p style={{ marginTop: 4, fontSize: 12, color: 'var(--text-light)' }}>
                Member since {user?.createdAt ? new Date(user.createdAt).toLocaleDateString('en-US', { month: 'long', year: 'numeric' }) : 'N/A'}
              </p>
            </div>
          </div>
          <SuccessMsg msg={profileMsg} />
          <ErrorMsg msg={profileErr} />
          <form onSubmit={handleProfileSave}>
            <div className="form-row">
              <div className="form-group">
                <label>Full Name</label>
                <input className="form-control" value={profile.name} onChange={e => setProfile(p => ({ ...p, name: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Email Address</label>
                <input className="form-control" value={profile.email} disabled style={{ opacity: 0.6 }} />
                <span style={{ fontSize: 11, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>Email cannot be changed</span>
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={savingProfile}>
              <Save size={16} /> {savingProfile ? 'Saving…' : 'Save Profile'}
            </button>
          </form>
        </div>
      </div>

      {/* Preferences */}
      <div className="settings-section">
        <h3><Palette size={16} style={{ display: 'inline', marginRight: 8 }} />Preferences</h3>
        <div className="card">
          <SuccessMsg msg={prefMsg} />
          <ErrorMsg msg={prefErr} />

          <div className="toggle-wrap">
            <div>
              <div className="toggle-label">Dark Mode</div>
              <div className="toggle-sub">Switch to a darker interface</div>
            </div>
            <button
              className={`toggle ${prefs.theme === 'dark' ? 'on' : ''}`}
              onClick={() => setPrefs(p => ({ ...p, theme: p.theme === 'dark' ? 'light' : 'dark' }))}
              aria-label="Toggle dark mode"
            />
          </div>

          <div className="toggle-wrap">
            <div>
              <div className="toggle-label"><Bell size={14} style={{ display: 'inline', marginRight: 4 }} />Browser Notifications</div>
              <div className="toggle-sub">Enable daily reminder notifications</div>
            </div>
            <button
              className={`toggle ${prefs.notifications ? 'on' : ''}`}
              onClick={() => setPrefs(p => ({ ...p, notifications: !p.notifications }))}
              aria-label="Toggle notifications"
            />
          </div>

          <div className="form-row" style={{ marginTop: 16 }}>
            <div className="form-group">
              <label>Daily Calorie Goal</label>
              <input
                className="form-control"
                type="number"
                min="500"
                max="10000"
                value={prefs.calorieGoal}
                onChange={e => setPrefs(p => ({ ...p, calorieGoal: Number(e.target.value) }))}
              />
            </div>
            <div className="form-group">
              <label>Sleep Goal (hours)</label>
              <input
                className="form-control"
                type="number"
                min="1"
                max="12"
                step="0.5"
                value={prefs.sleepGoal / 60}
                onChange={e => setPrefs(p => ({ ...p, sleepGoal: Math.round(Number(e.target.value) * 60) }))}
              />
            </div>
          </div>

          <button className="btn btn-primary" onClick={handlePrefSave} disabled={savingPrefs}>
            <Save size={16} /> {savingPrefs ? 'Saving…' : 'Save Preferences'}
          </button>
        </div>
      </div>

      {/* Change Password */}
      <div className="settings-section">
        <h3><Lock size={16} style={{ display: 'inline', marginRight: 8 }} />Change Password</h3>
        <div className="card">
          <SuccessMsg msg={passMsg} />
          <ErrorMsg msg={passErr} />
          <form onSubmit={handlePassChange}>
            <div className="form-group">
              <label>Current Password</label>
              <div style={{ position: 'relative' }}>
                <input className="form-control" type={showPass ? 'text' : 'password'} value={passwords.currentPassword}
                  onChange={e => setPasswords(p => ({ ...p, currentPassword: e.target.value }))} style={{ paddingRight: 42 }} />
                <button type="button" onClick={() => setShowPass(s => !s)}
                  style={{ position: 'absolute', right: 12, top: '50%', transform: 'translateY(-50%)', background: 'none', border: 'none', cursor: 'pointer', color: 'var(--text-muted)', display: 'flex' }}>
                  {showPass ? <EyeOff size={16} /> : <Eye size={16} />}
                </button>
              </div>
            </div>
            <div className="form-row">
              <div className="form-group">
                <label>New Password</label>
                <input className="form-control" type="password" placeholder="Minimum 6 characters" value={passwords.newPassword}
                  onChange={e => setPasswords(p => ({ ...p, newPassword: e.target.value }))} />
              </div>
              <div className="form-group">
                <label>Confirm New Password</label>
                <input className="form-control" type="password" value={passwords.confirmPassword}
                  onChange={e => setPasswords(p => ({ ...p, confirmPassword: e.target.value }))} />
              </div>
            </div>
            <button className="btn btn-primary" type="submit" disabled={savingPass}>
              <Lock size={16} /> {savingPass ? 'Changing…' : 'Change Password'}
            </button>
          </form>
        </div>
      </div>

      {/* About */}
      <div className="settings-section">
        <h3>About LifeTrack</h3>
        <div className="card">
          <div style={{ display: 'flex', gap: 14, alignItems: 'center', marginBottom: 16 }}>
            <div style={{ width: 48, height: 48, background: 'linear-gradient(135deg, var(--primary), var(--secondary))', borderRadius: 12, display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'white' }}>
              <Activity size={24} />
            </div>
            <div>
              <div style={{ fontWeight: 700, fontSize: 16 }}>LifeTrack</div>
              <div style={{ color: 'var(--text-muted)', fontSize: 13 }}>Daily Routine &amp; Lifestyle Tracker · v2.0.0</div>
            </div>
          </div>
          <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 0 }}>
            {[
              { label: 'Frontend', value: 'React.js + Vite' },
              { label: 'Backend', value: 'Node.js + Express.js' },
              { label: 'Database', value: 'MongoDB + Mongoose' },
              { label: 'Auth', value: 'JWT + bcrypt' },
              { label: 'Charts', value: 'Recharts' },
              { label: 'Icons', value: 'Lucide React' },
            ].map(({ label, value }) => (
              <div key={label} style={{ display: 'flex', justifyContent: 'space-between', padding: '8px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                <span style={{ color: 'var(--text-muted)' }}>{label}</span>
                <span style={{ fontWeight: 500 }}>{value}</span>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
