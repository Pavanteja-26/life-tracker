import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Edit2, X, Check, Flame } from 'lucide-react';
import { habitService } from '../services/api';

const CATEGORIES = ['Health', 'Fitness', 'Learning', 'Mindfulness', 'Nutrition', 'Sleep', 'Productivity', 'Other'];
const COLORS = ['#6366f1', '#10b981', '#f59e0b', '#ef4444', '#8b5cf6', '#06b6d4', '#f97316', '#ec4899'];

function HabitForm({ initial, onSave, onCancel, submitting }) {
  const [form, setForm] = useState(initial || { name: '', description: '', category: 'Health', frequency: 'daily', color: '#6366f1' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  return (
    <form onSubmit={e => { e.preventDefault(); onSave(form); }}>
      <div className="form-group">
        <label>Habit Name *</label>
        <input className="form-control" placeholder="e.g. Drink 2L of water" value={form.name} onChange={set('name')} required />
      </div>
      <div className="form-group">
        <label>Description</label>
        <input className="form-control" placeholder="Optional description…" value={form.description} onChange={set('description')} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Category</label>
          <select className="form-select" value={form.category} onChange={set('category')}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Frequency</label>
          <select className="form-select" value={form.frequency} onChange={set('frequency')}>
            <option value="daily">Daily</option>
            <option value="weekly">Weekly</option>
          </select>
        </div>
      </div>
      <div className="form-group">
        <label>Color</label>
        <div style={{ display: 'flex', gap: 8, flexWrap: 'wrap' }}>
          {COLORS.map(c => (
            <button key={c} type="button" onClick={() => setForm(f => ({ ...f, color: c }))}
              style={{ width: 28, height: 28, borderRadius: '50%', background: c, border: form.color === c ? '3px solid var(--text)' : '2px solid transparent', cursor: 'pointer' }} />
          ))}
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-primary" type="submit" disabled={submitting}>{submitting ? 'Saving…' : 'Save Habit'}</button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function HabitTracker() {
  const [habits, setHabits] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editHabit, setEditHabit] = useState(null);

  const loadHabits = useCallback(async () => {
    setLoading(true);
    try {
      const data = await habitService.getAll();
      setHabits(data);
    } catch { setError('Failed to load habits. Is the server running?'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadHabits(); }, [loadHabits]);

  const handleAdd = async (form) => {
    setSubmitting(true); setError('');
    try {
      const habit = await habitService.create(form);
      setHabits(prev => [habit, ...prev]);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create habit.');
    }
    setSubmitting(false);
  };

  const handleEdit = async (form) => {
    setSubmitting(true); setError('');
    try {
      const updated = await habitService.update(editHabit._id, form);
      setHabits(prev => prev.map(h => h._id === editHabit._id ? { ...updated, completedToday: editHabit.completedToday } : h));
      setEditHabit(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update habit.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    if (!confirm('Delete this habit and all its history?')) return;
    try {
      await habitService.delete(id);
      setHabits(prev => prev.filter(h => h._id !== id));
    } catch { setError('Failed to delete habit.'); }
  };

  const handleComplete = async (habit) => {
    try {
      const res = await habitService.complete(habit._id);
      setHabits(prev => prev.map(h => h._id === habit._id ? { ...h, completedToday: res.completed } : h));
    } catch { setError('Failed to update habit.'); }
  };

  const completedCount = habits.filter(h => h.completedToday).length;
  const completionRate = habits.length ? Math.round((completedCount / habits.length) * 100) : 0;

  return (
    <div className="page">
      <p className="page-subtitle">Build and track your daily habits</p>
      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats */}
      {habits.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--primary)' }}>{habits.length}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Total Habits</div>
          </div>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: 'var(--success)' }}>{completedCount}</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Done Today</div>
          </div>
          <div className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
            <div style={{ fontSize: 24, fontWeight: 700, color: completionRate === 100 ? 'var(--success)' : 'var(--warning)' }}>{completionRate}%</div>
            <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>Today's Rate</div>
          </div>
        </div>
      )}

      {/* Add button/form */}
      {showForm ? (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title">New Habit <button className="icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button></div>
          <HabitForm onSave={handleAdd} onCancel={() => setShowForm(false)} submitting={submitting} />
        </div>
      ) : (
        <button className="btn btn-primary" style={{ marginBottom: 20 }} onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Habit
        </button>
      )}

      {/* Edit modal */}
      {editHabit && (
        <div className="card" style={{ marginBottom: 20, border: '2px solid var(--primary)' }}>
          <div className="card-title">Edit Habit <button className="icon-btn" onClick={() => setEditHabit(null)}><X size={16} /></button></div>
          <HabitForm
            initial={{ name: editHabit.name, description: editHabit.description || '', category: editHabit.category, frequency: editHabit.frequency, color: editHabit.color }}
            onSave={handleEdit}
            onCancel={() => setEditHabit(null)}
            submitting={submitting}
          />
        </div>
      )}

      {/* Progress bar */}
      {habits.length > 0 && (
        <div className="card" style={{ marginBottom: 20 }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 13, marginBottom: 8 }}>
            <span style={{ fontWeight: 600 }}>Today's Progress</span>
            <span style={{ color: 'var(--text-muted)' }}>{completedCount}/{habits.length} completed</span>
          </div>
          <div className="progress-bar-wrap">
            <div className="progress-bar" style={{ width: `${completionRate}%` }} />
          </div>
        </div>
      )}

      {/* Habit list */}
      <div className="card">
        <div className="card-title">Your Habits ({habits.length})</div>
        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : habits.length === 0 ? (
          <div className="empty-state">
            <Flame size={40} />
            <p>No habits yet. Add your first habit to get started!</p>
            <p style={{ fontSize: 12, marginTop: 8 }}>Examples: Drink water, Exercise, Read 20 pages, Meditate</p>
          </div>
        ) : (
          habits.map(habit => (
            <div key={habit._id} className="task-item">
              <div
                className={`task-checkbox ${habit.completedToday ? 'checked' : ''}`}
                onClick={() => handleComplete(habit)}
                style={{ cursor: 'pointer', background: habit.completedToday ? habit.color : undefined, borderColor: habit.completedToday ? habit.color : undefined }}
              >
                {habit.completedToday && <Check size={12} />}
              </div>
              <div style={{ flex: 1 }}>
                <span className={`task-title ${habit.completedToday ? 'done' : ''}`}>{habit.name}</span>
                {habit.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{habit.description}</div>}
              </div>
              <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: habit.color + '20', color: habit.color }}>{habit.category}</span>
              <span style={{ fontSize: 11, color: 'var(--text-light)', padding: '2px 8px', borderRadius: 99, background: 'var(--bg)' }}>{habit.frequency}</span>
              <button className="icon-btn edit" onClick={() => setEditHabit(habit)}><Edit2 size={14} /></button>
              <button className="icon-btn" onClick={() => handleDelete(habit._id)}><Trash2 size={15} /></button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}

