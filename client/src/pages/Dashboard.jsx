import { useState, useEffect, useCallback } from 'react';
import { CheckSquare, Utensils, Moon, ListTodo, Plus, Trash2, Check } from 'lucide-react';
import { taskService, foodService, sleepService } from '../services/api';

function StatCard({ icon: Icon, iconClass, title, value, sub }) {
  return (
    <div className="stat-card">
      <div className="stat-info">
        <h3>{title}</h3>
        <div className="stat-value">{value}</div>
        {sub && <div className="stat-sub">{sub}</div>}
      </div>
      <div className={`stat-icon ${iconClass}`}><Icon size={22} /></div>
    </div>
  );
}

function formatDuration(mins) {
  if (!mins) return '—';
  return `${Math.floor(mins / 60)}h ${mins % 60}m`;
}

export default function Dashboard() {
  const [tasks, setTasks] = useState([]);
  const [food, setFood] = useState([]);
  const [sleep, setSleep] = useState(null);
  const [loading, setLoading] = useState(true);
  const [newTask, setNewTask] = useState('');
  const [adding, setAdding] = useState(false);
  const [error, setError] = useState('');

  const loadAll = useCallback(async () => {
    setLoading(true);
    try {
      const [t, f, s] = await Promise.all([
        taskService.getAll(),
        foodService.getAll(),
        sleepService.getLatest(),
      ]);
      setTasks(t); setFood(f); setSleep(s);
    } catch {
      setError('Could not load data. Is the server running?');
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { loadAll(); }, [loadAll]);

  const addTask = async (e) => {
    e.preventDefault();
    if (!newTask.trim()) return;
    setAdding(true);
    try {
      const task = await taskService.create({ title: newTask.trim(), category: 'Personal' });
      setTasks(prev => [task, ...prev]);
      setNewTask('');
    } catch { setError('Failed to add task'); }
    setAdding(false);
  };

  const toggleTask = async (task) => {
    try {
      const updated = await taskService.update(task._id, { completed: !task.completed });
      setTasks(prev => prev.map(t => t._id === task._id ? updated : t));
    } catch { setError('Failed to update task'); }
  };

  const deleteTask = async (id) => {
    try {
      await taskService.delete(id);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch { setError('Failed to delete task'); }
  };

  const completed = tasks.filter(t => t.completed).length;
  const totalCal = food.reduce((sum, f) => sum + (f.calories || 0), 0);
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  if (loading) return <div className="loading"><div className="spinner" /></div>;

  return (
    <div className="page">
      {error && <div className="alert alert-error">{error}</div>}

      <div className="stats-grid">
        <StatCard icon={ListTodo} iconClass="icon-blue" title="Total Tasks" value={tasks.length} sub="Today" />
        <StatCard icon={CheckSquare} iconClass="icon-green" title="Completed" value={completed} sub={`${progress}% done`} />
        <StatCard icon={Utensils} iconClass="icon-orange" title="Calories" value={totalCal > 0 ? totalCal : '—'} sub={`${food.length} entries`} />
        <StatCard icon={Moon} iconClass="icon-purple" title="Sleep" value={sleep ? formatDuration(sleep.durationMinutes) : '—'} sub="Last recorded" />
      </div>

      <div className="dashboard-grid">
        {/* Tasks Panel */}
        <div className="card">
          <div className="card-title">
            Today's Tasks
            <span style={{ fontSize: 13, color: 'var(--text-muted)', fontWeight: 400 }}>{completed}/{tasks.length} done</span>
          </div>

          {tasks.length > 0 && (
            <div style={{ marginBottom: 16 }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
                <span>Progress</span><span>{progress}%</span>
              </div>
              <div className="progress-bar-wrap">
                <div className="progress-bar" style={{ width: `${progress}%` }} />
              </div>
            </div>
          )}

          <form onSubmit={addTask} style={{ display: 'flex', gap: 8, marginBottom: 16 }}>
            <input
              className="form-control"
              placeholder="Add a quick task…"
              value={newTask}
              onChange={e => setNewTask(e.target.value)}
              style={{ flex: 1 }}
            />
            <button className="btn btn-primary" type="submit" disabled={adding}>
              <Plus size={16} />
            </button>
          </form>

          {tasks.length === 0 ? (
            <div className="empty-state">
              <CheckSquare size={40} />
              <p>No tasks yet. Add your first task above!</p>
            </div>
          ) : (
            tasks.map(task => (
              <div key={task._id} className="task-item">
                <div
                  className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                  onClick={() => toggleTask(task)}
                >
                  {task.completed && <Check size={12} />}
                </div>
                <span className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</span>
                <span className={`task-category cat-${task.category?.toLowerCase()}`}>{task.category}</span>
                <button className="icon-btn" onClick={() => deleteTask(task._id)}><Trash2 size={15} /></button>
              </div>
            ))
          )}
        </div>

        {/* Right column */}
        <div style={{ display: 'flex', flexDirection: 'column', gap: 16 }}>
          {/* Food summary */}
          <div className="card">
            <div className="card-title">Food Summary</div>
            {food.length === 0 ? (
              <div className="empty-state" style={{ padding: '16px 0' }}>
                <Utensils size={32} />
                <p>No food logged today</p>
              </div>
            ) : (
              <>
                {food.slice(0, 4).map(entry => (
                  <div key={entry._id} className="food-item">
                    <span className={`meal-badge meal-${entry.mealType?.toLowerCase()}`}>{entry.mealType}</span>
                    <span className="food-name">{entry.name}</span>
                    {entry.calories && <span className="food-cal">{entry.calories} cal</span>}
                  </div>
                ))}
                {food.length > 4 && <p style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 8 }}>+{food.length - 4} more entries</p>}
                {totalCal > 0 && (
                  <div style={{ marginTop: 12, padding: '10px 14px', background: 'var(--bg)', borderRadius: 8, display: 'flex', justifyContent: 'space-between' }}>
                    <span style={{ fontSize: 13, fontWeight: 600 }}>Total Calories</span>
                    <span style={{ fontSize: 13, fontWeight: 700, color: 'var(--primary)' }}>{totalCal} cal</span>
                  </div>
                )}
              </>
            )}
          </div>

          {/* Sleep summary */}
          <div className="card">
            <div className="card-title">Sleep Summary</div>
            {!sleep ? (
              <div className="empty-state" style={{ padding: '16px 0' }}>
                <Moon size={32} />
                <p>No sleep recorded yet</p>
              </div>
            ) : (
              <div className="sleep-display" style={{ padding: '10px 0' }}>
                <div className="sleep-hours">{formatDuration(sleep.durationMinutes)}</div>
                <div className="sleep-label">Last recorded sleep</div>
                <div className="sleep-times">
                  <div className="sleep-time-item">
                    <div className="time-label">Bedtime</div>
                    <div className="time-value">{new Date(sleep.sleepStart).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                  <div className="sleep-time-item">
                    <div className="time-label">Wake Up</div>
                    <div className="time-value">{new Date(sleep.wakeUp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}</div>
                  </div>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
