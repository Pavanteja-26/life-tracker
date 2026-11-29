import { useState, useEffect } from 'react';
import { BarChart, Bar, LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, Legend } from 'recharts';
import { analyticsService } from '../services/api';
import { BarChart2, TrendingUp, Moon, Flame } from 'lucide-react';

function ChartCard({ title, icon: Icon, children, loading }) {
  return (
    <div className="card">
      <div className="card-title">
        <span style={{ display: 'flex', alignItems: 'center', gap: 8 }}><Icon size={18} /> {title}</span>
      </div>
      {loading ? <div className="loading"><div className="spinner" /></div> : children}
    </div>
  );
}

export default function Analytics() {
  const [weekly, setWeekly] = useState([]);
  const [monthly, setMonthly] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      try {
        const [w, m] = await Promise.all([analyticsService.getWeekly(), analyticsService.getMonthly()]);
        setWeekly(w);
        setMonthly(m);
      } catch {
        setError('Failed to load analytics. Is the server running?');
      } finally {
        setLoading(false);
      }
    };
    load();
  }, []);

  const totalTasksWeek = weekly.reduce((s, d) => s + d.tasksCompleted, 0);
  const avgCalWeek = weekly.length ? Math.round(weekly.reduce((s, d) => s + d.calories, 0) / weekly.length) : 0;
  const avgSleepWeek = weekly.length ? Math.round(weekly.reduce((s, d) => s + d.sleepMinutes, 0) / weekly.filter(d => d.sleepMinutes > 0).length || 0) : 0;

  if (error) return <div className="page"><div className="alert alert-error">{error}</div></div>;

  return (
    <div className="page">
      <p className="page-subtitle">Visualize your lifestyle trends and progress</p>

      {/* Monthly summary cards */}
      {monthly && (
        <div className="stats-grid" style={{ marginBottom: 24 }}>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Tasks Completed</h3>
              <div className="stat-value">{monthly.tasks.completed}</div>
              <div className="stat-sub">{monthly.tasks.rate}% completion rate</div>
            </div>
            <div className="stat-icon icon-blue"><TrendingUp size={22} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Avg Daily Calories</h3>
              <div className="stat-value">{monthly.food.avgDailyCalories || '—'}</div>
              <div className="stat-sub">{monthly.food.totalEntries} food entries</div>
            </div>
            <div className="stat-icon icon-orange"><BarChart2 size={22} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Avg Sleep</h3>
              <div className="stat-value">{monthly.sleep.avgDurationMinutes ? `${Math.floor(monthly.sleep.avgDurationMinutes / 60)}h ${monthly.sleep.avgDurationMinutes % 60}m` : '—'}</div>
              <div className="stat-sub">{monthly.sleep.totalRecords} records</div>
            </div>
            <div className="stat-icon icon-purple"><Moon size={22} /></div>
          </div>
          <div className="stat-card">
            <div className="stat-info">
              <h3>Week's Tasks Done</h3>
              <div className="stat-value">{totalTasksWeek}</div>
              <div className="stat-sub">this week</div>
            </div>
            <div className="stat-icon icon-green"><Flame size={22} /></div>
          </div>
        </div>
      )}

      {/* Charts grid */}
      <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: 20 }}>
        <ChartCard title="Weekly Tasks" icon={TrendingUp} loading={loading}>
          {weekly.length === 0 ? (
            <div className="empty-state"><p>No task data for this week.</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Legend />
                <Bar dataKey="tasksCompleted" name="Completed" fill="#6366f1" radius={[4, 4, 0, 0]} />
                <Bar dataKey="tasksTotal" name="Total" fill="#e0e7ff" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Weekly Calories" icon={BarChart2} loading={loading}>
          {weekly.every(d => d.calories === 0) ? (
            <div className="empty-state"><p>No calorie data for this week.</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="calories" name="Calories" fill="#f97316" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Sleep Duration (min)" icon={Moon} loading={loading}>
          {weekly.every(d => d.sleepMinutes === 0) ? (
            <div className="empty-state"><p>No sleep data for this week.</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <LineChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip formatter={val => [`${Math.floor(val / 60)}h ${val % 60}m`, 'Sleep']} />
                <Line type="monotone" dataKey="sleepMinutes" name="Sleep (min)" stroke="#8b5cf6" strokeWidth={2} dot={{ r: 4 }} />
              </LineChart>
            </ResponsiveContainer>
          )}
        </ChartCard>

        <ChartCard title="Daily Habit Completions" icon={Flame} loading={loading}>
          {weekly.every(d => d.habitsCompleted === 0) ? (
            <div className="empty-state"><p>No habit data for this week.</p></div>
          ) : (
            <ResponsiveContainer width="100%" height={220}>
              <BarChart data={weekly} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                <CartesianGrid strokeDasharray="3 3" stroke="var(--border)" />
                <XAxis dataKey="label" tick={{ fontSize: 12 }} />
                <YAxis tick={{ fontSize: 12 }} />
                <Tooltip />
                <Bar dataKey="habitsCompleted" name="Habits Done" fill="#10b981" radius={[4, 4, 0, 0]} />
              </BarChart>
            </ResponsiveContainer>
          )}
        </ChartCard>
      </div>
    </div>
  );
}

