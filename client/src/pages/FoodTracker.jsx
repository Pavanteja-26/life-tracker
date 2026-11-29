import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Utensils, Edit2, X } from 'lucide-react';
import { foodService } from '../services/api';
import { useAuth } from '../context/AuthContext';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function FoodTracker() {
  const { user } = useAuth();
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState('Snack');
  const [calories, setCalories] = useState('');
  const [servingSize, setServingSize] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [editEntry, setEditEntry] = useState(null);
  const [selectedDate, setSelectedDate] = useState(new Date().toISOString().split('T')[0]);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await foodService.getAll({ date: selectedDate });
      setEntries(data);
    } catch { setError('Failed to load food entries. Is the server running?'); }
    setLoading(false);
  }, [selectedDate]);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Food name cannot be empty.'); return; }
    if (calories && (isNaN(calories) || Number(calories) < 0)) { setError('Calories must be a positive number.'); return; }
    setSubmitting(true); setError('');
    try {
      const entry = await foodService.create({ name: name.trim(), mealType, calories: calories || null, servingSize, date: selectedDate });
      setEntries(prev => [entry, ...prev]);
      setName(''); setCalories(''); setServingSize('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add food entry.');
    }
    setSubmitting(false);
  };

  const handleEdit = async (e) => {
    e.preventDefault();
    setSubmitting(true); setError('');
    try {
      const updated = await foodService.update(editEntry._id, {
        name: editEntry.name, mealType: editEntry.mealType,
        calories: editEntry.calories || null, servingSize: editEntry.servingSize,
      });
      setEntries(prev => prev.map(e => e._id === updated._id ? updated : e));
      setEditEntry(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update entry.');
    }
    setSubmitting(false);
  };

  const handleDelete = async (id) => {
    try {
      await foodService.delete(id);
      setEntries(prev => prev.filter(e => e._id !== id));
    } catch { setError('Failed to delete entry.'); }
  };

  const totalCal = entries.reduce((sum, e) => sum + (e.calories || 0), 0);
  const calorieGoal = user?.preferences?.calorieGoal || 2000;
  const remaining = calorieGoal - totalCal;

  const grouped = MEAL_TYPES.reduce((acc, m) => {
    const items = entries.filter(e => e.mealType === m);
    if (items.length) acc[m] = items;
    return acc;
  }, {});

  return (
    <div className="page">
      <p className="page-subtitle">Track your daily meals and calorie intake</p>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Date selector */}
      <div style={{ display: 'flex', alignItems: 'center', gap: 12, marginBottom: 20 }}>
        <label style={{ fontSize: 14, fontWeight: 500 }}>Date:</label>
        <input className="form-control" type="date" value={selectedDate} onChange={e => setSelectedDate(e.target.value)} style={{ width: 'auto' }} />
      </div>

      {/* Calorie summary */}
      {entries.length > 0 && (
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: 12, marginBottom: 20 }}>
          {[
            { label: 'Consumed', value: totalCal, color: 'var(--primary)' },
            { label: 'Goal', value: calorieGoal, color: 'var(--success)' },
            { label: remaining >= 0 ? 'Remaining' : 'Over Goal', value: Math.abs(remaining), color: remaining < 0 ? 'var(--danger)' : 'var(--success)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ padding: '14px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 22, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Left: grouped entries */}
        <div>
          {loading ? (
            <div className="loading"><div className="spinner" /></div>
          ) : entries.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <Utensils size={40} />
                <p>No food logged for this date. Add your first meal!</p>
              </div>
            </div>
          ) : (
            <>
              {Object.entries(grouped).map(([meal, items]) => (
                <div key={meal} className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title">
                    <span className={`meal-badge meal-${meal.toLowerCase()}`} style={{ fontSize: 13, padding: '4px 10px' }}>{meal}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                      {items.reduce((s, i) => s + (i.calories || 0), 0) > 0 ? `${items.reduce((s, i) => s + (i.calories || 0), 0)} cal` : `${items.length} item${items.length > 1 ? 's' : ''}`}
                    </span>
                  </div>
                  {items.map(entry => (
                    <div key={entry._id} className="food-item">
                      <div style={{ flex: 1 }}>
                        <span className="food-name">{entry.name}</span>
                        {entry.servingSize && <span style={{ fontSize: 12, color: 'var(--text-light)', marginLeft: 8 }}>{entry.servingSize}</span>}
                      </div>
                      {entry.calories ? <span className="food-cal">{entry.calories} cal</span> : <span style={{ fontSize: 12, color: 'var(--text-light)' }}>No cal</span>}
                      <button className="icon-btn edit" onClick={() => setEditEntry({ ...entry })}><Edit2 size={14} /></button>
                      <button className="icon-btn" onClick={() => handleDelete(entry._id)}><Trash2 size={15} /></button>
                    </div>
                  ))}
                </div>
              ))}

              {totalCal > 0 && (
                <div className="progress-bar-wrap" style={{ marginBottom: 8 }}>
                  <div className="progress-bar" style={{ width: `${Math.min((totalCal / calorieGoal) * 100, 100)}%`, background: totalCal > calorieGoal ? '#ef4444' : undefined }} />
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: add/edit form */}
        <div>
          <div className="card">
            <div className="card-title">{editEntry ? 'Edit Entry' : 'Log Food'}{editEntry && <button className="icon-btn" onClick={() => setEditEntry(null)}><X size={16} /></button>}</div>
            {editEntry ? (
              <form onSubmit={handleEdit}>
                <div className="form-group"><label>Food Name *</label>
                  <input className="form-control" value={editEntry.name} onChange={e => setEditEntry(f => ({ ...f, name: e.target.value }))} />
                </div>
                <div className="form-group"><label>Meal Type</label>
                  <select className="form-select" value={editEntry.mealType} onChange={e => setEditEntry(f => ({ ...f, mealType: e.target.value }))}>
                    {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Calories</label>
                  <input className="form-control" type="number" value={editEntry.calories || ''} min="0" onChange={e => setEditEntry(f => ({ ...f, calories: e.target.value }))} />
                </div>
                <div className="form-group"><label>Serving Size</label>
                  <input className="form-control" placeholder="e.g. 1 cup, 200g" value={editEntry.servingSize || ''} onChange={e => setEditEntry(f => ({ ...f, servingSize: e.target.value }))} />
                </div>
                <div style={{ display: 'flex', gap: 8 }}>
                  <button className="btn btn-primary" type="submit" disabled={submitting} style={{ flex: 1 }}>{submitting ? 'Saving…' : 'Save'}</button>
                  <button className="btn btn-ghost" type="button" onClick={() => setEditEntry(null)}>Cancel</button>
                </div>
              </form>
            ) : (
              <form onSubmit={handleAdd}>
                <div className="form-group"><label>Food Name *</label>
                  <input className="form-control" placeholder="e.g. Oatmeal, Chicken Rice…" value={name} onChange={e => setName(e.target.value)} />
                </div>
                <div className="form-group"><label>Meal Type</label>
                  <select className="form-select" value={mealType} onChange={e => setMealType(e.target.value)}>
                    {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
                  </select>
                </div>
                <div className="form-group"><label>Calories (optional)</label>
                  <input className="form-control" type="number" placeholder="e.g. 350" value={calories} onChange={e => setCalories(e.target.value)} min="0" />
                </div>
                <div className="form-group"><label>Serving Size (optional)</label>
                  <input className="form-control" placeholder="e.g. 1 cup, 200g" value={servingSize} onChange={e => setServingSize(e.target.value)} />
                </div>
                <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
                  <Plus size={16} /> {submitting ? 'Adding…' : 'Add Entry'}
                </button>
              </form>
            )}
          </div>

          {entries.length > 0 && (
            <div className="card" style={{ marginTop: 16 }}>
              <div className="card-title">Today's Summary</div>
              {MEAL_TYPES.map(m => {
                const items = entries.filter(e => e.mealType === m);
                if (!items.length) return null;
                return (
                  <div key={m} style={{ display: 'flex', justifyContent: 'space-between', padding: '6px 0', borderBottom: '1px solid var(--border)', fontSize: 13 }}>
                    <span>{m}</span>
                    <span style={{ color: 'var(--text-muted)' }}>
                      {items.length} item{items.length > 1 ? 's' : ''}
                      {items.reduce((s, i) => s + (i.calories || 0), 0) > 0 ? ` · ${items.reduce((s, i) => s + (i.calories || 0), 0)} cal` : ''}
                    </span>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
