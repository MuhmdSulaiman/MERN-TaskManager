// src/pages/TaskList.jsx
import React, { useEffect, useState, useMemo } from 'react';
import { useNavigate, Link } from 'react-router-dom';
import '../styles/tasklist.css';
import { api } from '../api'; // optional - safeApi falls back to fetch

function formatYMD(date) {
  return date.toISOString().slice(0, 10);
}

function daysInMonth(year, month) {
  return new Date(year, month + 1, 0).getDate();
}

function generateCalendar(year, month) {
  // returns Date objects filling a 6x7 grid (some may be prev/next month)
  const firstOfMonth = new Date(year, month, 1);
  const startDay = firstOfMonth.getDay(); // 0-6 (Sun-Sat)
  const startDate = new Date(year, month, 1 - startDay);
  const days = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(startDate);
    d.setDate(startDate.getDate() + i);
    days.push(d);
  }
  return days;
}

export default function TaskList() {
  const navigate = useNavigate();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  // calendar state
  const today = useMemo(() => new Date(), []);
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth()); // 0-indexed
  const [selectedDate, setSelectedDate] = useState(null); // 'YYYY-MM-DD' or null

  // safeApi: uses provided api() if available, otherwise fetch
  async function safeApi(path, opts = {}) {
    if (typeof api === 'function') return api(path, opts);
    try {
      const headers = { ...(opts.headers || {}) };
      let body = opts.body;
      if (body && typeof body === 'object' && !(body instanceof FormData)) {
        headers['Content-Type'] = 'application/json';
        body = JSON.stringify(body);
      }
      const res = await fetch(path, { method: opts.method || 'GET', headers, body });
      const text = await res.text();
      let parsed = null;
      try { parsed = text ? JSON.parse(text) : null; } catch { parsed = text; }
      return { ok: res.ok, status: res.status, body: parsed };
    } catch (err) {
      throw err;
    }
  }

  const fetchTasks = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await safeApi('/api/tasks');
      setLoading(false);
      if (res.ok) {
        setTasks(res.body.tasks || res.body || []);
      } else if (res.status === 401) {
        navigate('/login');
      } else {
        setError(res.body?.error || 'Failed to load tasks');
      }
    } catch (err) {
      console.error(err);
      setLoading(false);
      setError('Network error');
    }
  };

  useEffect(() => { fetchTasks(); }, []);

  const openTask = (id) => navigate(`/tasks/${id}`);

  // calendar days for current view
  const calendarDays = useMemo(() => generateCalendar(viewYear, viewMonth), [viewYear, viewMonth]);

  // filtered tasks for selected date (if any)
  const visibleTasks = useMemo(() => {
    if (!selectedDate) return tasks;
    return tasks.filter(t => {
      if (!t.dueDate) return false;
      try {
        return (new Date(t.dueDate).toISOString().slice(0, 10)) === selectedDate;
      } catch { return false; }
    });
  }, [tasks, selectedDate]);

  // navigate to create task with date param
  const createNewWithDate = (dateYMD) => {
    const url = dateYMD ? `/tasks/new?date=${dateYMD}` : '/tasks/new';
    navigate(url);
  };

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y => y - 1); }
    else setViewMonth(m => m - 1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y => y + 1); }
    else setViewMonth(m => m + 1);
  };

  // Toggle a task's done/undone status (optimistic)
  const toggleTaskStatus = async (task) => {
    const id = task._id || task.id;
    if (!id) return;
    const prevStatus = task.status;
    const newStatus = prevStatus === 'done' ? 'pending' : 'done';

    // optimistic update
    setTasks(prev => prev.map(t => (t._id === id || t.id === id) ? { ...t, status: newStatus } : t));

    try {
      // try to update on server (PATCH assumed). Adjust endpoint/method to your API.
      const res = await safeApi(`/api/tasks/${id}`, { method: 'PATCH', body: { status: newStatus } });
      if (!res.ok) {
        // rollback on failure
        setTasks(prev => prev.map(t => (t._id === id || t.id === id) ? { ...t, status: prevStatus } : t));
        alert(res.body?.error || 'Failed to update task status');
      }
    } catch (err) {
      console.error(err);
      setTasks(prev => prev.map(t => (t._id === id || t.id === id) ? { ...t, status: prevStatus } : t));
      alert('Network error while updating task');
    }
  };

  return (
    <div className="tl-page">
      <div className="tl-sidebar">
        <div className="tl-top">
          <div className="logo-box">L</div>
          <div className="brand">Listify</div>
        </div>

        <div className="calendar-card">
          <div className="cal-header" style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 10 }}>
            <div style={{ display: 'flex', gap: 8, alignItems: 'center' }}>
              <button onClick={prevMonth} aria-label="Previous month" className="cal-nav-btn">‹</button>
              <div style={{ fontWeight: 600 }}>
                {new Date(viewYear, viewMonth).toLocaleString(undefined, { month: 'long', year: 'numeric' })}
              </div>
              <button onClick={nextMonth} aria-label="Next month" className="cal-nav-btn">›</button>
            </div>
            <button onClick={() => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); setSelectedDate(formatYMD(today)); }} title="Go to today">Today</button>
          </div>

          <div className="calendar-grid">
            {/* week labels */}
            {['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'].map(w => <div key={w} className="cal-weekday">{w}</div>)}

            {calendarDays.map((d, idx) => {
              const isCurrentMonth = d.getMonth() === viewMonth;
              const ymd = formatYMD(d);
              const isSelected = selectedDate === ymd;
              const hasTasks = tasks.some(t => t.dueDate && (new Date(t.dueDate).toISOString().slice(0, 10) === ymd));
              return (
                <button
                  key={idx}
                  type="button"
                  className={`cal-cell ${isSelected ? 'selected' : ''} ${isCurrentMonth ? '' : 'muted'}`}
                  onClick={() => setSelectedDate(ymd)}
                  title={d.toDateString()}
                >
                  <div className="cal-day-number">{d.getDate()}</div>
                  {hasTasks && <div className="cal-dot" aria-hidden />}
                </button>
              );
            })}
          </div>

          <div style={{ marginTop: 12, display: 'flex', gap: 8 }}>
            <button className="cta-small" onClick={() => createNewWithDate(selectedDate)}>New task{selectedDate ? ` (${selectedDate})` : ''}</button>
            <button className="cta-small" onClick={() => { setSelectedDate(null); fetchTasks(); }}>Clear</button>
          </div>
        </div>

        <div className="sidebar-section">
          <div className="section-title">Tasks</div>
          <div className="sidebar-item selected">Today <span className="count"> {tasks.length} </span></div>
        </div>

        <div className="sidebar-section lists">
          <div className="section-title">Lists</div>
          <div className="sidebar-item">Daily Routine <span className="count">1</span></div>
          <div className="sidebar-item">Study <span className="count">0</span></div>
        </div>
      </div>

      <div className="tl-main">
        <header className="tl-header">
          <h1 className="page-title">{selectedDate ? `Tasks for ${selectedDate}` : 'Today'}</h1>
          <div className="header-controls">
            <button className="icon-btn" title="Toggle theme">🌙</button>
            <button className="icon-btn" title="Notifications">🔔</button>
            <img src="/assets/avatar-placeholder.png" alt="avatar" className="avatar" />
          </div>
        </header>

        <main className="tl-content">
          {loading && <div className="loading">Loading tasks…</div>}
          {error && <div className="error">{error}</div>}

          <div className="tasks-list">
            {visibleTasks.length === 0 && !loading && <div className="empty">No tasks for this date — create one with the button.</div>}
            {visibleTasks.map(t => {
              const variant = t.status === 'done' ? 'task-selected' : 'task-normal';
              return (
                <div key={t._id || t.id} className={`task-row ${variant}`}>
                  <div className="task-left" onClick={() => openTask(t._id || t.id)} role="button" tabIndex={0}>
                    <input
                      type="checkbox"
                      checked={t.status === 'done'}
                      onChange={(e) => {
                        // stop the row click navigation and toggle status instead
                        e.stopPropagation();
                        toggleTaskStatus(t);
                      }}
                      onClick={(e) => e.stopPropagation()}
                    />
                    <div className="task-icon" aria-hidden>📖</div>
                    <div className="task-title">{t.title}</div>
                  </div>

                  <div className="task-right">
                    {t.dueDate && <div className="due">{new Date(t.dueDate).toLocaleDateString()}</div>}
                  </div>
                </div>
              );
            })}
          </div>

        </main>

        <button className="fab" title="Create new task" onClick={() => createNewWithDate(selectedDate)}>+</button>
      </div>
    </div>
  );
}
