import { useState, useEffect, useCallback } from 'react';
import { Moon, Save, Trash2, Edit2, X } from 'lucide-react';
import { sleepService } from '../services/api';
import { useAuth } from '../context/AuthContext';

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

function formatDate(dateStr) {
  if (!dateStr) return '';
  return new Date(dateStr).toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' });
}

export default function SleepTracker() {
  const { user } = useAuth();
  const [records, setRecords] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [success, setSuccess] = useState('');
  const [sleepStart, setSleepStart] = useState('');
  const [wakeUp, setWakeUp] = useState('');
  const [notes, setNotes] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editRecord, setEditRecord] = useState(null);

  const sleepGoalMins = user?.preferences?.sleepGoal || 480;

  const loadRecords = useCallback(async () => {
    setLoading(true);
    try {
      const data = await sleepService.getAll();
      setRecords(data);
    } catch { setError('Failed to load sleep data. Is the server running?'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadRecords(); }, [loadRecords]);

  const handleSave = async (e) => {
    e.preventDefault();
    if (!sleepStart || !wakeUp) { setError('Please enter both sleep start and wake-up times.'); return; }
    setSubmitting(true); setError(''); setSuccess('');

    const today = new Date().toISOString().split('T')[0];
    const startDT = new Date(`${today}T${sleepStart}`);
    const endDT = new Date(`${today}T${wakeUp}`);

    try {
      const record = await sleepService.create({ sleepStart: startDT.toISOString(), wakeUp: endDT.toISOString(), notes });
      setRecords(prev => [record, ...prev]);
      setSleepStart(''); setWakeUp(''); setNotes('');
      setSuccess('Sleep record saved successfully!');
      setTimeout(() => setSuccess(''), 3000);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to save sleep record.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this sleep record?')) return;
    try {
      await sleepService.delete(id);
      setRecords(prev => prev.filter(r => r._id !== id));
    } catch { setError('Failed to delete record.'); }
  };

  const handleEditSave = async (e) => {
    e.preventDefault();
    setSubmitting(true);
    try {
      const updated = await sleepService.update(editRecord._id, { notes: editRecord.notes });
      setRecords(prev => prev.map(r => r._id === updated._id ? updated : r));
      setEditRecord(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update.');
    }
    setSubmitting(false);
  };

  // Preview
  let preview = null;
  if (sleepStart && wakeUp) {
    const today = new Date().toISOString().split('T')[0];
    let start = new Date(`${today}T${sleepStart}`);
    let end = new Date(`${today}T${wakeUp}`);
    if (end <= start) end.setDate(end.getDate() + 1);
    const mins = Math.round((end - start) / 60000);
    if (mins > 0) preview = formatDuration(mins);
  }

  const avgSleep = records.length ? Math.round(records.slice(0, 7).reduce((s, r) => s + r.durationMinutes, 0) / Math.min(records.length, 7)) : 0;

  return (
    <div className="page">
      <p className="page-subtitle">Track your sleep schedule and duration</p>
      {error && <div className="alert alert-error">{error}</div>}
      {success && <div className="alert alert-success">{success}</div>}

      {/* Stats */}
      {records.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--primary)' }}>{formatDuration(records[0]?.durationMinutes)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Last Night</div>
          </div>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: 'var(--success)' }}>{formatDuration(avgSleep)}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>7-Day Average</div>
          </div>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 22, fontWeight: 700, color: avgSleep >= sleepGoalMins ? 'var(--success)' : 'var(--warning)' }}>
              {records.length ? Math.round((records.slice(0, 7).filter(r => r.durationMinutes >= sleepGoalMins).length / Math.min(records.length, 7)) * 100) : 0}%
            </div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Goal Achievement</div>
          </div>
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 340px', gap: 20 }}>
        {/* History */}
        <div>
          <div className="card" style={{ marginBottom: 20 }}>
            <div className="card-title">Sleep History</div>
            {loading ? (
              <div className="loading"><div className="spinner" /></div>
            ) : records.length === 0 ? (
              <div className="empty-state">
                <Moon size={40} />
                <p>No sleep records yet. Log your first sleep!</p>
              </div>
            ) : (
              records.map(r => (
                <div key={r._id} style={{ display: 'flex', alignItems: 'center', gap: 12, padding: '12px 0', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ width: 60, height: 60, borderRadius: 12, background: 'var(--primary-light)', display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
                    <span style={{ fontSize: 18, fontWeight: 700, color: 'var(--primary)' }}>{Math.floor(r.durationMinutes / 60)}h</span>
                  </div>
                  <div style={{ flex: 1 }}>
                    <div style={{ fontWeight: 600, fontSize: 14 }}>{formatDuration(r.durationMinutes)}</div>
                    <div style={{ fontSize: 12, color: 'var(--text-muted)' }}>
                      {formatDate(r.sleepStart)} · {formatTime(r.sleepStart)} → {formatTime(r.wakeUp)}
                    </div>
                    {r.notes && <div style={{ fontSize: 12, color: 'var(--text-light)', marginTop: 2 }}>{r.notes}</div>}
                  </div>
                  <div style={{ display: 'flex', alignItems: 'center', gap: 4 }}>
                    <span style={{
                      fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99,
                      background: r.durationMinutes >= sleepGoalMins ? '#d1fae5' : '#fee2e2',
                      color: r.durationMinutes >= sleepGoalMins ? '#065f46' : '#b91c1c',
                    }}>
                      {r.durationMinutes >= sleepGoalMins ? '✓ Goal' : '✗ Goal'}
                    </span>
                    <button className="icon-btn edit" onClick={() => setEditRecord({ ...r })}><Edit2 size={14} /></button>
                    <button className="icon-btn" onClick={() => handleDelete(r._id)}><Trash2 size={15} /></button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Log form */}
        <div>
          <div className="card" style={{ alignSelf: 'start', marginBottom: 16 }}>
            <div className="card-title">Log Sleep</div>
            <form onSubmit={handleSave}>
              <div className="form-group">
                <label>Sleep Start Time *</label>
                <input className="form-control" type="time" value={sleepStart} onChange={e => setSleepStart(e.target.value)} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>Enter the time you went to bed</span>
              </div>
              <div className="form-group">
                <label>Wake Up Time *</label>
                <input className="form-control" type="time" value={wakeUp} onChange={e => setWakeUp(e.target.value)} />
                <span style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 4, display: 'block' }}>Crosses midnight automatically if wake time is earlier</span>
              </div>
              <div className="form-group">
                <label>Notes (optional)</label>
                <input className="form-control" placeholder="How did you sleep?" value={notes} onChange={e => setNotes(e.target.value)} />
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

          {editRecord && (
            <div className="card" style={{ border: '2px solid var(--primary)' }}>
              <div className="card-title">Edit Notes <button className="icon-btn" onClick={() => setEditRecord(null)}><X size={16} /></button></div>
              <form onSubmit={handleEditSave}>
                <div className="form-group">
                  <label>Notes</label>
                  <input className="form-control" value={editRecord.notes || ''} onChange={e => setEditRecord(r => ({ ...r, notes: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" type="submit" disabled={submitting} style={{ flex: 1 }}>{submitting ? 'Saving…' : 'Save'}</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setEditRecord(null)}>Cancel</button>
                </div>
              </form>
            </div>
          )}

          <div className="card" style={{ marginTop: 16 }}>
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
      </div>
    </div>
  );
}
