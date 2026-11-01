import { useState, useEffect, useCallback } from 'react';
import { Moon, Save } from 'lucide-react';
import { sleepService } from '../services/api';

function formatDuration(mins) {
  if (!mins) return '—';
  const h = Math.floor(mins / 60);
  const m = mins % 60;
  return `${h}h ${m}m`;
}

function formatTime(dateStr) {
  if (!dateStr) return '—';
  return new Date(dateStr).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
}

export default function SleepTracker() {
  const [latest, setLatest] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sleepStart, setSleepStart] = useState('');
  const [wakeUp, setWakeUp] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadLatest = useCallback(async () => {
    setLoading(true);
    try {
      const data = await sleepService.getLatest();
      setLatest(data);
    } catch { setError('Failed to load sleep data. Is the server running?'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadLatest(); }, [loadLatest]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!sleepStart || !wakeUp) { setError('Please enter both sleep start and wake-up times.'); return; }
    setSubmitting(true); setError(''); setSuccess('');

    // Build date-time strings using today's date
    const today = new Date().toISOString().split('T')[0];
    const startDT = new Date(`${today}T${sleepStart}`);
    const endDT = new Date(`${today}T${wakeUp}`);

    try {
      const record = await sleepService.create({ sleepStart: startDT.toISOString(), wakeUp: endDT.toISOString() });
      setLatest(record);
      setSleepStart(''); setWakeUp('');
      setSuccess('Sleep record saved successfully!');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sleep record.');
    }
    setSubmitting(false);
  };

  // Preview duration as user fills in times
  let preview = null;
  if (sleepStart && wakeUp) {
    const today = new Date().toISOString().split('T')[0];
    let start = new Date(`${today}T${sleepStart}`);
    let end = new Date(`${today}T${wakeUp}`);
    if (end <= start) end.setDate(end.getDate() + 1);
    const mins = Math.round((end - start) / 60000);
    if (mins > 0) preview = formatDuration(mins);
  }

  return (
    <div className="page">
      <p className="page-subtitle">Track your sleep schedule and duration</p>

      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* Latest record */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-title">Last Sleep Record</div>
            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : !latest ? (
              <div className="empty-state">
                <Moon size={40} />
                <p>No sleep records yet. Log your first sleep!</p>
              </div>
            ) : (
              <div className="sleep-display">
                <div className="sleep-hours">{formatDuration(latest.durationMinutes)}</div>
                <div className="sleep-label">Sleep Duration</div>
                <div className="sleep-times">
                  <div className="sleep-time-item">
                    <div className="time-label">🌙 Bedtime</div>
                    <div className="time-value">{formatTime(latest.sleepStart)}</div>
                  </div>
                  <div className="sleep-time-item">
                    <div className="time-label">☀️ Wake Up</div>
                    <div className="time-value">{formatTime(latest.wakeUp)}</div>
                  </div>
                </div>
                <div style={{ marginTop: 16, fontSize: 13, color: 'var(--text-muted)' }}>
                  Recorded on {new Date(latest.createdAt).toLocaleDateString('en-US', { weekday: 'long', month: 'short', day: 'numeric' })}
                </div>
              </div>
            )}
          </div>

          {/* Sleep tips */}
          <div className="card">
            <div className="card-title">Sleep Tips</div>
            <ul style={{ paddingLeft: 18, color: 'var(--text-muted)', fontSize: 14, lineHeight: 2 }}>
              <li>Adults need 7–9 hours of sleep per night.</li>
              <li>Try to go to bed and wake up at the same time each day.</li>
              <li>Avoid screens at least 30 minutes before bedtime.</li>
              <li>Keep your bedroom cool and dark.</li>
              <li>Avoid caffeine after 2 PM for better sleep quality.</li>
            </ul>
          </div>
        </div>

        {/* Log form */}
        <div className="card" style={{ alignSelf: 'start' }}>
          <div className="card-title">Log Sleep</div>
          <form onSubmit={handleSave}>
            <div className="form-group">
              <label>Sleep Start Time *</label>
              <input
                className="form-control"
                id="sleep-start"
                type="time"
                value={sleepStart}
                onChange={e => setSleepStart(e.target.value)}
              />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                Enter the time you went to bed
              </span>
            </div>
            <div className="form-group">
              <label>Wake Up Time *</label>
              <input
                className="form-control"
                id="wake-up"
                type="time"
                value={wakeUp}
                onChange={e => setWakeUp(e.target.value)}
              />
              <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>
                Crosses midnight automatically if wake time is earlier
              </span>
            </div>

            {preview && (
              <div style={{ background: 'var(--primary-light)', borderRadius: 8, padding: '12px 14px', marginBottom: 14, display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontSize: 13, color: 'var(--primary)', fontWeight: 500 }}>Estimated duration</span>
                <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{preview}</span>
              </div>
            )}

            <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
              <Save size={16} /> {submitting ? 'Saving…' : 'Save Sleep Record'}
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
