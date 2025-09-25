// src/pages/NewTask.jsx
import React, { useMemo, useState } from "react";
import { useNavigate } from "react-router-dom";
import "../styles/newtask.css";

function formatYMD(date) { return date.toISOString().slice(0, 10); }
function generateCalendar(year, month) {
  const first = new Date(year, month, 1);
  const startDay = first.getDay(); // 0..6 Sun-Sat
  const start = new Date(year, month, 1 - startDay);
  const arr = [];
  for (let i = 0; i < 42; i++) {
    const d = new Date(start);
    d.setDate(start.getDate() + i);
    arr.push(d);
  }
  return arr;
}

const COLOR_PRESETS = [
  "#ADF7B6","#D88AD8","#FFD1BF","#B0FFFF","#FCFF52","#4EFF31","#5BFFD8",
  "#0038FF","#625BFF","#D21DFF","#B92350","#FF0000","#E9E3E8"
];

export default function NewTask(){
  const navigate = useNavigate();
  const today = new Date();

  // calendar view
  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());
  const calendarDays = useMemo(()=> generateCalendar(viewYear, viewMonth), [viewYear, viewMonth]);

  // form state
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [color, setColor] = useState("");
  const [repeatEnabled, setRepeatEnabled] = useState(false);
  const [repeatCycle, setRepeatCycle] = useState("weekly");
  const [selectedWeekdays, setSelectedWeekdays] = useState([]);
  const [tags, setTags] = useState(["Daily Routine","Study Routine"]);
  const [selectedDate, setSelectedDate] = useState(formatYMD(today));
  const [loading, setLoading] = useState(false);

  function toggleWeekday(i){
    setSelectedWeekdays(s => s.includes(i) ? s.filter(x=>x!==i) : [...s, i]);
  }

  async function submit(e){
    if(e) e.preventDefault();
    setLoading(true);
    try {
      const payload = { title, description, color, repeatEnabled, repeatCycle, selectedWeekdays, tags, dueDate: selectedDate };
      console.log("Submitting new task:", payload);
      // TODO: call your API here (safeApi or fetch)
      // await safeApi('/api/tasks', { method:'POST', body: payload });
      setLoading(false);
      navigate("/tasks");
    } catch(err){
      console.error(err);
      setLoading(false);
      alert("Save failed");
    }
  }

  const prevMonth = () => {
    if (viewMonth === 0) { setViewMonth(11); setViewYear(y=>y-1); } else setViewMonth(m=>m-1);
  };
  const nextMonth = () => {
    if (viewMonth === 11) { setViewMonth(0); setViewYear(y=>y+1); } else setViewMonth(m=>m+1);
  };

  return (
    <div className="nt-page">
      <aside className="nt-sidebar">
        <div className="nt-brand">
          <div className="logo-box">L</div>
          <div className="brand">Listify</div>
        </div>

        <div className="calendar-card">
          <div className="cal-header">
            <div className="cal-nav">
              <button onClick={prevMonth} className="cal-nav-btn" aria-label="Previous month">‹</button>
              <div className="cal-month">{new Date(viewYear, viewMonth).toLocaleString(undefined, { month:'long', year:'numeric' })}</div>
              <button onClick={nextMonth} className="cal-nav-btn" aria-label="Next month">›</button>
            </div>
            <button className="today-btn" onClick={() => { setViewYear(today.getFullYear()); setViewMonth(today.getMonth()); setSelectedDate(formatYMD(today)); }}>
              Today
            </button>
          </div>

          <div className="calendar-grid">
            {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(w => <div key={w} className="cal-weekday">{w}</div>)}

            {calendarDays.map((d, i) => {
              const isCurrentMonth = d.getMonth() === viewMonth;
              const ymd = formatYMD(d);
              const selected = selectedDate === ymd;
              return (
                <button
                  key={i}
                  className={`cal-cell ${isCurrentMonth ? '' : 'muted'} ${selected ? 'selected' : ''}`}
                  onClick={() => setSelectedDate(ymd)}
                  aria-label={d.toDateString()}
                >
                  <div className="cal-day">{d.getDate()}</div>
                </button>
              );
            })}
          </div>

        </div>

        <div className="sidebar-section">
          <div className="section-title">Tasks</div>
          <div className="sidebar-item selected">Today <span className="count">2</span></div>
        </div>

        <div className="sidebar-section lists">
          <div className="section-title">Lists</div>
          <div className="sidebar-item">Daily Routine <span className="count">1</span></div>
          <div className="sidebar-item">Study <span className="count">0</span></div>
        </div>
      </aside>

      <main className="nt-main">
        <header className="nt-header">
          <h1 className="page-title">New Task</h1>
          <div className="header-icons">
            <button className="icon-btn" title="Toggle theme">🌙</button>
            <button className="icon-btn" title="Notifications">🔔</button>
            <img src="/assets/avatar-placeholder.png" alt="avatar" className="avatar" />
          </div>
        </header>

        <section className="nt-content">
          <form className="nt-form" onSubmit={submit}>
            <div className="inputs">
              <div className="input-pill">
                <input placeholder="Name your new task" value={title} onChange={(e)=>setTitle(e.target.value)} />
              </div>
              <div className="input-pill">
                <input placeholder="Describe your new task" value={description} onChange={(e)=>setDescription(e.target.value)} />
              </div>
            </div>

            <div className="card-color-row">
              <div className="card-color-title">Card Color</div>
              <div className="color-pills">
                {COLOR_PRESETS.map((c, idx) => (
                  <button
                    key={c}
                    type="button"
                    className={`color-pill ${color === c ? 'active' : ''}`}
                    style={{ background: c }}
                    onClick={() => setColor(c)}
                    aria-label={`color ${idx+1}`}
                  />
                ))}
              </div>
            </div>

            <div className="repeat-tags-card">
              <div className="repeat-left">
                <div className="repeat-row">
                  <div className="repeat-title">Repeat</div>
                  <div className="repeat-toggle">
                    <label className="switch">
                      <input type="checkbox" checked={repeatEnabled} onChange={e=>setRepeatEnabled(e.target.checked)} />
                      <span className="slider" />
                    </label>
                  </div>
                </div>

                <div className="repeat-sub">Set a cycle for your task</div>

                <div className="repeat-buttons">
                  <button type="button" className={`seg ${repeatCycle==='daily' ? 'seg-active':''}`} onClick={()=>setRepeatCycle('daily')}>Daily</button>
                  <button type="button" className={`seg ${repeatCycle==='weekly' ? 'seg-active':''}`} onClick={()=>setRepeatCycle('weekly')}>Weekly</button>
                  <button type="button" className={`seg ${repeatCycle==='monthly' ? 'seg-active':''}`} onClick={()=>setRepeatCycle('monthly')}>Monthly</button>
                </div>

                <div className="weekday-row">
                  {['Mon','Tue','Wed','Thu','Fri','Sat','Sun'].map((wd, i) => {
                    const idx = i+1;
                    const active = selectedWeekdays.includes(idx);
                    return (
                      <button key={wd} type="button" className={`day-pill ${active? 'day-active':''}`} onClick={()=>toggleWeekday(idx)}>{wd}</button>
                    )
                  })}
                </div>

                <div className="repeat-meta">
                  <div>Repeat</div>
                  <div className="meta-right">Every {repeatCycle} ›</div>
                </div>
              </div>

              <div className="tags-right">
                <div className="tag-title">Set a tag for your task</div>
                <div className="tag-input-pill">
                  <input placeholder="Add tag" />
                </div>
                <div className="tag-list">
                  {tags.map(t => <div key={t} className="tag-chip">{t}</div>)}
                </div>
              </div>
            </div>

            <div className="btn-row">
              <button type="submit" className="save-btn" disabled={loading}>{loading ? "Saving..." : "Register"}</button>
            </div>
          </form>

          <button aria-label="save" className="floating-check" onClick={submit}>✔</button>
        </section>
      </main>
    </div>
  );
}
