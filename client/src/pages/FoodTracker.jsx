import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Utensils } from 'lucide-react';
import { foodService } from '../services/api';

const MEAL_TYPES = ['Breakfast', 'Lunch', 'Dinner', 'Snack'];

export default function FoodTracker() {
  const [entries, setEntries] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [name, setName] = useState('');
  const [mealType, setMealType] = useState('Snack');
  const [calories, setCalories] = useState('');
  const [submitting, setSubmitting] = useState(false);

  const loadEntries = useCallback(async () => {
    setLoading(true);
    try {
      const data = await foodService.getAll();
      setEntries(data);
    } catch { setError('Failed to load food entries. Is the server running?'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadEntries(); }, [loadEntries]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!name.trim()) { setError('Food name cannot be empty.'); return; }
    if (calories && (isNaN(calories) || Number(calories) < 0)) {
      setError('Calories must be a positive number.'); return;
    }
    setSubmitting(true); setError('');
    try {
      const entry = await foodService.create({ name: name.trim(), mealType, calories: calories || null });
      setEntries(prev => [entry, ...prev]);
      setName(''); setCalories('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to add food entry.');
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

  // Group by meal type for display
  const grouped = MEAL_TYPES.reduce((acc, m) => {
    const items = entries.filter(e => e.mealType === m);
    if (items.length) acc[m] = items;
    return acc;
  }, {});

  return (
    <div className="page">
      <p className="page-subtitle">Track your daily meals and calorie intake</p>

      {error && <div className="alert alert-error">{error}</div>}

      <div style={{ display: 'grid', gridTemplateColumns: '1fr 320px', gap: 20 }}>
        {/* Left: grouped entries */}
        <div>
          {loading ? (
            <div className="loading"><div className="spinner" /></div>
          ) : entries.length === 0 ? (
            <div className="card">
              <div className="empty-state">
                <Utensils size={40} />
                <p>No food logged today. Add your first meal!</p>
              </div>
            </div>
          ) : (
            <>
              {Object.entries(grouped).map(([meal, items]) => (
                <div key={meal} className="card" style={{ marginBottom: 16 }}>
                  <div className="card-title">
                    <span className={`meal-badge meal-${meal.toLowerCase()}`} style={{ fontSize: 13, padding: '4px 10px' }}>{meal}</span>
                    <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>
                      {items.reduce((s, i) => s + (i.calories || 0), 0) > 0
                        ? `${items.reduce((s, i) => s + (i.calories || 0), 0)} cal`
                        : `${items.length} item${items.length > 1 ? 's' : ''}`}
                    </span>
                  </div>
                  {items.map(entry => (
                    <div key={entry._id} className="food-item">
                      <span className="food-name">{entry.name}</span>
                      {entry.calories ? (
                        <span className="food-cal">{entry.calories} cal</span>
                      ) : (
                        <span style={{ fontSize: 12, color: 'var(--text-light)' }}>No calories</span>
                      )}
                      <span style={{ fontSize: 12, color: 'var(--text-light)' }}>
                        {new Date(entry.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </span>
                      <button className="icon-btn" onClick={() => handleDelete(entry._id)} aria-label="Delete">
                        <Trash2 size={15} />
                      </button>
                    </div>
                  ))}
                </div>
              ))}

              {totalCal > 0 && (
                <div className="card" style={{ background: 'linear-gradient(135deg, var(--primary), var(--secondary))', border: 'none' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', color: 'white' }}>
                    <span style={{ fontWeight: 600, fontSize: 15 }}>Total Calories Today</span>
                    <span style={{ fontSize: 28, fontWeight: 700 }}>{totalCal}</span>
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Right: add form */}
        <div>
          <div className="card">
            <div className="card-title">Log Food</div>
            <form onSubmit={handleAdd}>
              <div className="form-group">
                <label>Food Name *</label>
                <input
                  className="form-control"
                  id="food-name"
                  placeholder="e.g. Oatmeal, Chicken Rice…"
                  value={name}
                  onChange={e => setName(e.target.value)}
                />
              </div>
              <div className="form-group">
                <label>Meal Type</label>
                <select className="form-select" id="meal-type" value={mealType} onChange={e => setMealType(e.target.value)}>
                  {MEAL_TYPES.map(m => <option key={m}>{m}</option>)}
                </select>
              </div>
              <div className="form-group">
                <label>Calories (optional)</label>
                <input
                  className="form-control"
                  id="food-calories"
                  type="number"
                  placeholder="e.g. 350"
                  value={calories}
                  onChange={e => setCalories(e.target.value)}
                  min="0"
                />
              </div>
              <button className="btn btn-primary" type="submit" disabled={submitting} style={{ width: '100%' }}>
                <Plus size={16} /> {submitting ? 'Adding…' : 'Add Entry'}
              </button>
            </form>
          </div>

          {/* Quick summary */}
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
                      {items.reduce((s, i) => s + (i.calories || 0), 0) > 0
                        ? ` · ${items.reduce((s, i) => s + (i.calories || 0), 0)} cal`
                        : ''}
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
