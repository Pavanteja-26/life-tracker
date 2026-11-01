import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Check, CheckSquare } from 'lucide-react';
import { taskService } from '../services/api';

const CATEGORIES = ['Study', 'Work', 'Health', 'Personal'];

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [title, setTitle] = useState('');
  const [category, setCategory] = useState('Personal');
  const [submitting, setSubmitting] = useState(false);
  const [filter, setFilter] = useState('all');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.getAll();
      setTasks(data);
    } catch { setError('Failed to load tasks. Check if the server is running.'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleAdd = async (e) => {
    e.preventDefault();
    if (!title.trim()) { setError('Task title cannot be empty.'); return; }
    setSubmitting(true); setError('');
    try {
      const task = await taskService.create({ title: title.trim(), category });
      setTasks(prev => [task, ...prev]);
      setTitle('');
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    }
    setSubmitting(false);
  };

  const toggleTask = async (task) => {
    try {
      const updated = await taskService.update(task._id, { completed: !task.completed });
      setTasks(prev => prev.map(t => t._id === task._id ? updated : t));
    } catch { setError('Failed to update task.'); }
  };

  const deleteTask = async (id) => {
    try {
      await taskService.delete(id);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch { setError('Failed to delete task.'); }
  };

  const filtered = filter === 'all' ? tasks
    : filter === 'active' ? tasks.filter(t => !t.completed)
    : tasks.filter(t => t.completed);

  const completed = tasks.filter(t => t.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="page">
      <p className="page-subtitle">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Add task form */}
      <div className="card" style={{ marginBottom: 20 }}>
        <div className="card-title">Add New Task</div>
        <form onSubmit={handleAdd}>
          <div className="form-row">
            <div className="form-group" style={{ flex: 2 }}>
              <label>Task Title *</label>
              <input
                className="form-control"
                placeholder="What do you need to do?"
                value={title}
                onChange={e => setTitle(e.target.value)}
              />
            </div>
            <div className="form-group">
              <label>Category</label>
              <select className="form-select" value={category} onChange={e => setCategory(e.target.value)}>
                {CATEGORIES.map(c => <option key={c}>{c}</option>)}
              </select>
            </div>
          </div>
          <button className="btn btn-primary" type="submit" disabled={submitting}>
            <Plus size={16} /> {submitting ? 'Adding…' : 'Add Task'}
          </button>
        </form>
      </div>

      {/* Task list */}
      <div className="card">
        <div className="card-title">
          Today's Tasks
          <div style={{ display: 'flex', gap: 6 }}>
            {['all', 'active', 'done'].map(f => (
              <button
                key={f}
                className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`}
                onClick={() => setFilter(f)}
              >
                {f.charAt(0).toUpperCase() + f.slice(1)}
              </button>
            ))}
          </div>
        </div>

        {tasks.length > 0 && (
          <div style={{ marginBottom: 16 }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: 12, color: 'var(--text-muted)', marginBottom: 6 }}>
              <span>{completed} of {tasks.length} completed</span><span>{progress}%</span>
            </div>
            <div className="progress-bar-wrap">
              <div className="progress-bar" style={{ width: `${progress}%` }} />
            </div>
          </div>
        )}

        {loading ? (
          <div className="loading"><div className="spinner" /></div>
        ) : filtered.length === 0 ? (
          <div className="empty-state">
            <CheckSquare size={40} />
            <p>{tasks.length === 0 ? 'No tasks yet. Add your first task!' : `No ${filter} tasks.`}</p>
          </div>
        ) : (
          filtered.map(task => (
            <div key={task._id} className="task-item">
              <div
                className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                onClick={() => toggleTask(task)}
                role="checkbox"
                aria-checked={task.completed}
                tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && toggleTask(task)}
              >
                {task.completed && <Check size={12} />}
              </div>
              <span className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</span>
              <span className={`task-category cat-${task.category?.toLowerCase()}`}>{task.category}</span>
              <span style={{ fontSize: 12, color: 'var(--text-light)' }}>
                {new Date(task.createdAt).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
              </span>
              <button className="icon-btn" onClick={() => deleteTask(task._id)} aria-label="Delete task">
                <Trash2 size={15} />
              </button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
