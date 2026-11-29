import { useState, useEffect, useCallback } from 'react';
import { Plus, Trash2, Check, CheckSquare, Edit2, X, ChevronDown, ChevronUp } from 'lucide-react';
import { taskService } from '../services/api';

const CATEGORIES = ['Study', 'Work', 'Health', 'Personal'];
const PRIORITIES = ['Low', 'Medium', 'High'];

function PriorityBadge({ priority }) {
  const map = { Low: { bg: '#d1fae5', color: '#065f46' }, Medium: { bg: '#fef9c3', color: '#854d0e' }, High: { bg: '#fee2e2', color: '#b91c1c' } };
  const s = map[priority] || map.Medium;
  return <span style={{ fontSize: 11, fontWeight: 600, padding: '2px 8px', borderRadius: 99, background: s.bg, color: s.color }}>{priority}</span>;
}

function TaskForm({ initial, onSave, onCancel, submitting }) {
  const [form, setForm] = useState(initial || { title: '', description: '', category: 'Personal', priority: 'Medium', dueDate: '' });
  const set = k => e => setForm(f => ({ ...f, [k]: e.target.value }));
  const handleSubmit = e => { e.preventDefault(); onSave(form); };

  return (
    <form onSubmit={handleSubmit}>
      <div className="form-group">
        <label>Task Title *</label>
        <input className="form-control" placeholder="What do you need to do?" value={form.title} onChange={set('title')} required />
      </div>
      <div className="form-group">
        <label>Description</label>
        <input className="form-control" placeholder="Optional details…" value={form.description} onChange={set('description')} />
      </div>
      <div className="form-row">
        <div className="form-group">
          <label>Category</label>
          <select className="form-select" value={form.category} onChange={set('category')}>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Priority</label>
          <select className="form-select" value={form.priority} onChange={set('priority')}>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
        <div className="form-group">
          <label>Due Date</label>
          <input className="form-control" type="date" value={form.dueDate} onChange={set('dueDate')} />
        </div>
      </div>
      <div style={{ display: 'flex', gap: 8 }}>
        <button className="btn btn-primary" type="submit" disabled={submitting}>
          {submitting ? 'Saving…' : 'Save Task'}
        </button>
        <button className="btn btn-ghost" type="button" onClick={onCancel}>Cancel</button>
      </div>
    </form>
  );
}

export default function Tasks() {
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [showForm, setShowForm] = useState(false);
  const [editingTask, setEditingTask] = useState(null);
  const [filter, setFilter] = useState('all');
  const [catFilter, setCatFilter] = useState('all');
  const [priFilter, setPriFilter] = useState('all');
  const [search, setSearch] = useState('');

  const loadTasks = useCallback(async () => {
    setLoading(true);
    try {
      const data = await taskService.getAll();
      setTasks(data);
    } catch { setError('Failed to load tasks. Check if the server is running.'); }
    setLoading(false);
  }, []);

  useEffect(() => { loadTasks(); }, [loadTasks]);

  const handleAdd = async (form) => {
    if (!form.title.trim()) { setError('Task title cannot be empty.'); return; }
    setSubmitting(true); setError('');
    try {
      const task = await taskService.create({ ...form, title: form.title.trim() });
      setTasks(prev => [task, ...prev]);
      setShowForm(false);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to create task.');
    }
    setSubmitting(false);
  };

  const handleEdit = async (form) => {
    setSubmitting(true); setError('');
    try {
      const updated = await taskService.update(editingTask._id, { ...form, title: form.title.trim() });
      setTasks(prev => prev.map(t => t._id === editingTask._id ? updated : t));
      setEditingTask(null);
    } catch (err) {
      setError(err.response?.data?.message || 'Failed to update task.');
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
    if (!confirm('Delete this task?')) return;
    try {
      await taskService.delete(id);
      setTasks(prev => prev.filter(t => t._id !== id));
    } catch { setError('Failed to delete task.'); }
  };

  const filtered = tasks.filter(t => {
    if (filter === 'active' && t.completed) return false;
    if (filter === 'done' && !t.completed) return false;
    if (catFilter !== 'all' && t.category !== catFilter) return false;
    if (priFilter !== 'all' && t.priority !== priFilter) return false;
    if (search && !t.title.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  const isOverdue = (task) => !task.completed && task.dueDate && new Date(task.dueDate) < new Date();

  const completed = tasks.filter(t => t.completed).length;
  const progress = tasks.length ? Math.round((completed / tasks.length) * 100) : 0;

  return (
    <div className="page">
      <p className="page-subtitle">{new Date().toLocaleDateString('en-US', { weekday: 'long', month: 'long', day: 'numeric' })}</p>

      {error && <div className="alert alert-error">{error}</div>}

      {/* Stats row */}
      {tasks.length > 0 && (
        <div style={{ display: 'flex', gap: 16, marginBottom: 20 }}>
          {[
            { label: 'Total', value: tasks.length, color: 'var(--primary)' },
            { label: 'Completed', value: completed, color: 'var(--success)' },
            { label: 'Pending', value: tasks.length - completed, color: 'var(--warning)' },
            { label: 'Overdue', value: tasks.filter(t => isOverdue(t)).length, color: 'var(--danger)' },
          ].map(s => (
            <div key={s.label} className="card" style={{ flex: 1, padding: '14px 16px', textAlign: 'center' }}>
              <div style={{ fontSize: 24, fontWeight: 700, color: s.color }}>{s.value}</div>
              <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{s.label}</div>
            </div>
          ))}
        </div>
      )}

      {/* Add button / form */}
      {showForm ? (
        <div className="card" style={{ marginBottom: 20 }}>
          <div className="card-title">Add New Task <button className="icon-btn" onClick={() => setShowForm(false)}><X size={16} /></button></div>
          <TaskForm onSave={handleAdd} onCancel={() => setShowForm(false)} submitting={submitting} />
        </div>
      ) : (
        <button className="btn btn-primary" style={{ marginBottom: 20 }} onClick={() => setShowForm(true)}>
          <Plus size={16} /> Add Task
        </button>
      )}

      {/* Edit modal */}
      {editingTask && (
        <div className="card" style={{ marginBottom: 20, border: '2px solid var(--primary)' }}>
          <div className="card-title">Edit Task <button className="icon-btn" onClick={() => setEditingTask(null)}><X size={16} /></button></div>
          <TaskForm
            initial={{ title: editingTask.title, description: editingTask.description || '', category: editingTask.category, priority: editingTask.priority, dueDate: editingTask.dueDate ? editingTask.dueDate.split('T')[0] : '' }}
            onSave={handleEdit}
            onCancel={() => setEditingTask(null)}
            submitting={submitting}
          />
        </div>
      )}

      {/* Filters */}
      <div className="card" style={{ marginBottom: 16 }}>
        <div style={{ display: 'flex', gap: 12, flexWrap: 'wrap', alignItems: 'center' }}>
          <input className="form-control" placeholder="Search tasks…" value={search} onChange={e => setSearch(e.target.value)} style={{ flex: 1, minWidth: 160 }} />
          <div style={{ display: 'flex', gap: 4 }}>
            {['all', 'active', 'done'].map(f => (
              <button key={f} className={`btn btn-sm ${filter === f ? 'btn-primary' : 'btn-ghost'}`} onClick={() => setFilter(f)}>
                {f === 'all' ? 'All' : f === 'active' ? 'Pending' : 'Done'}
              </button>
            ))}
          </div>
          <select className="form-select" value={catFilter} onChange={e => setCatFilter(e.target.value)} style={{ width: 'auto', padding: '6px 12px' }}>
            <option value="all">All Categories</option>
            {CATEGORIES.map(c => <option key={c}>{c}</option>)}
          </select>
          <select className="form-select" value={priFilter} onChange={e => setPriFilter(e.target.value)} style={{ width: 'auto', padding: '6px 12px' }}>
            <option value="all">All Priorities</option>
            {PRIORITIES.map(p => <option key={p}>{p}</option>)}
          </select>
        </div>
      </div>

      {/* Task list */}
      <div className="card">
        <div className="card-title">
          Tasks ({filtered.length})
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
            <p>{tasks.length === 0 ? 'No tasks yet. Add your first task!' : 'No tasks match your filters.'}</p>
          </div>
        ) : (
          filtered.map(task => (
            <div key={task._id} className={`task-item ${isOverdue(task) ? 'overdue' : ''}`}>
              <div
                className={`task-checkbox ${task.completed ? 'checked' : ''}`}
                onClick={() => toggleTask(task)}
                role="checkbox" aria-checked={task.completed} tabIndex={0}
                onKeyDown={e => e.key === 'Enter' && toggleTask(task)}
              >
                {task.completed && <Check size={12} />}
              </div>
              <div style={{ flex: 1 }}>
                <span className={`task-title ${task.completed ? 'done' : ''}`}>{task.title}</span>
                {task.description && <div style={{ fontSize: 12, color: 'var(--text-muted)', marginTop: 2 }}>{task.description}</div>}
                {task.dueDate && (
                  <div style={{ fontSize: 11, color: isOverdue(task) ? 'var(--danger)' : 'var(--text-light)', marginTop: 2 }}>
                    Due: {new Date(task.dueDate).toLocaleDateString()}
                  </div>
                )}
              </div>
              <span className={`task-category cat-${task.category?.toLowerCase()}`}>{task.category}</span>
              <PriorityBadge priority={task.priority} />
              <button className="icon-btn edit" onClick={() => setEditingTask(task)} aria-label="Edit task"><Edit2 size={14} /></button>
              <button className="icon-btn" onClick={() => deleteTask(task._id)} aria-label="Delete task"><Trash2 size={15} /></button>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
