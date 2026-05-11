import { useState, useEffect } from "react";

const CATEGORIES = ["Career", "Health", "Finance", "Relationships", "Personal Growth", "Education", "Lifestyle"];

const CATEGORY_COLORS = {
  Career: { bg: "#1a1a2e", accent: "#e94560", light: "#ff6b6b" },
  Health: { bg: "#0f3460", accent: "#00b4d8", light: "#90e0ef" },
  Finance: { bg: "#1b4332", accent: "#52b788", light: "#b7e4c7" },
  Relationships: { bg: "#3d0066", accent: "#c77dff", light: "#e0aaff" },
  "Personal Growth": { bg: "#7f4f24", accent: "#fca311", light: "#ffd166" },
  Education: { bg: "#1a2e4a", accent: "#4cc9f0", light: "#a8dadc" },
  Lifestyle: { bg: "#2d1b69", accent: "#f72585", light: "#ff85a1" },
};

const TIMEFRAMES = ["This Week", "This Month", "3 Months", "6 Months", "1 Year", "3 Years", "5+ Years"];

function generateId() {
  return Math.random().toString(36).slice(2, 9);
}

function ProgressRing({ percent, color, size = 56 }) {
  const r = (size - 8) / 2;
  const circ = 2 * Math.PI * r;
  const offset = circ - (percent / 100) * circ;
  return (
    <svg width={size} height={size} style={{ transform: "rotate(-90deg)" }}>
      <circle cx={size / 2} cy={size / 2} r={r} fill="none" stroke="#ffffff12" strokeWidth={4} />
      <circle
        cx={size / 2} cy={size / 2} r={r} fill="none"
        stroke={color} strokeWidth={4}
        strokeDasharray={circ} strokeDashoffset={offset}
        strokeLinecap="round"
        style={{ transition: "stroke-dashoffset 0.6s ease" }}
      />
      <text
        x={size / 2} y={size / 2 + 1}
        textAnchor="middle" dominantBaseline="middle"
        fill="#fff" fontSize={size > 50 ? 11 : 9}
        style={{ transform: `rotate(90deg) translate(0, -${size}px)`, transformOrigin: `${size / 2}px ${size / 2}px`, fontFamily: "monospace" }}
      >
        {percent}%
      </text>
    </svg>
  );
}

export default function LifeGoalPlanner() {
  const [goals, setGoals] = useState([
    {
      id: "g1", title: "Launch my side business", category: "Career",
      timeframe: "6 Months", why: "Financial freedom and creative fulfillment",
      steps: [
        { id: "s1", text: "Research market and competitors", done: true },
        { id: "s2", text: "Build MVP product or service", done: true },
        { id: "s3", text: "Create brand identity & website", done: false },
        { id: "s4", text: "Get first 3 paying customers", done: false },
        { id: "s5", text: "Hit $1,000 MRR milestone", done: false },
      ],
      notes: ""
    },
    {
      id: "g2", title: "Run a half-marathon", category: "Health",
      timeframe: "3 Months", why: "Build discipline and improve cardiovascular health",
      steps: [
        { id: "s6", text: "Run 3x per week consistently", done: true },
        { id: "s7", text: "Complete 10K without stopping", done: false },
        { id: "s8", text: "Follow 12-week training plan", done: false },
        { id: "s9", text: "Race day — finish strong!", done: false },
      ],
      notes: ""
    }
  ]);

  const [activeGoal, setActiveGoal] = useState(null);
  const [view, setView] = useState("dashboard"); // dashboard | detail | add
  const [form, setForm] = useState({ title: "", category: "Career", timeframe: "3 Months", why: "", stepText: "", steps: [] });
  const [filter, setFilter] = useState("All");
  const [addingStep, setAddingStep] = useState(false);

  const filtered = filter === "All" ? goals : goals.filter(g => g.category === filter);

  function getProgress(goal) {
    if (!goal.steps.length) return 0;
    return Math.round((goal.steps.filter(s => s.done).length / goal.steps.length) * 100);
  }

  function toggleStep(goalId, stepId) {
    setGoals(gs => gs.map(g => g.id !== goalId ? g : {
      ...g, steps: g.steps.map(s => s.id !== stepId ? s : { ...s, done: !s.done })
    }));
    if (activeGoal?.id === goalId) {
      setActiveGoal(prev => ({
        ...prev, steps: prev.steps.map(s => s.id !== stepId ? s : { ...s, done: !s.done })
      }));
    }
  }

  function addGoal() {
    if (!form.title.trim()) return;
    const newGoal = {
      id: generateId(), title: form.title, category: form.category,
      timeframe: form.timeframe, why: form.why, steps: form.steps, notes: ""
    };
    setGoals(g => [newGoal, ...g]);
    setForm({ title: "", category: "Career", timeframe: "3 Months", why: "", stepText: "", steps: [] });
    setView("dashboard");
  }

  function addFormStep() {
    if (!form.stepText.trim()) return;
    setForm(f => ({ ...f, steps: [...f.steps, { id: generateId(), text: f.stepText, done: false }], stepText: "" }));
  }

  function deleteGoal(id) {
    setGoals(g => g.filter(x => x.id !== id));
    setView("dashboard");
    setActiveGoal(null);
  }

  function updateNotes(goalId, notes) {
    setGoals(gs => gs.map(g => g.id !== goalId ? g : { ...g, notes }));
    setActiveGoal(prev => ({ ...prev, notes }));
  }

  const totalGoals = goals.length;
  const completedGoals = goals.filter(g => getProgress(g) === 100).length;
  const overallProgress = totalGoals ? Math.round(goals.reduce((acc, g) => acc + getProgress(g), 0) / totalGoals) : 0;

  const colors = activeGoal ? CATEGORY_COLORS[activeGoal.category] : null;

  return (
    <div style={{
      minHeight: "100vh", background: "#080c14", color: "#e8e8f0",
      fontFamily: "'Georgia', serif", padding: "0"
    }}>
      <style>{`
        @import url('https://fonts.googleapis.com/css2?family=Playfair+Display:wght@400;700;900&family=DM+Mono:wght@300;400;500&display=swap');
        * { box-sizing: border-box; }
        ::-webkit-scrollbar { width: 4px; background: #111; }
        ::-webkit-scrollbar-thumb { background: #333; border-radius: 4px; }
        .goal-card { transition: transform 0.2s, box-shadow 0.2s; cursor: pointer; }
        .goal-card:hover { transform: translateY(-3px); box-shadow: 0 12px 40px rgba(0,0,0,0.5) !important; }
        .step-row { transition: background 0.15s; border-radius: 8px; }
        .step-row:hover { background: rgba(255,255,255,0.05); }
        .btn-pill { transition: all 0.2s; cursor: pointer; border: none; }
        .btn-pill:hover { transform: scale(1.04); }
        .filter-btn { transition: all 0.15s; cursor: pointer; border: none; }
        .fade-in { animation: fadeIn 0.35s ease; }
        @keyframes fadeIn { from { opacity: 0; transform: translateY(10px); } to { opacity: 1; transform: translateY(0); } }
        input, textarea, select { outline: none; }
        input::placeholder, textarea::placeholder { color: #555; }
      `}</style>

      {/* Header */}
      <div style={{ background: "#0a0e1a", borderBottom: "1px solid #1e2535", padding: "18px 28px", display: "flex", alignItems: "center", justifyContent: "space-between", position: "sticky", top: 0, zIndex: 100, backdropFilter: "blur(10px)" }}>
        <div>
          <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 900, letterSpacing: "-0.5px", color: "#fff" }}>
            ✦ LifeMap
          </div>
          <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, marginTop: 2 }}>
            GOAL ARCHITECTURE SYSTEM
          </div>
        </div>
        <div style={{ display: "flex", gap: 10, alignItems: "center" }}>
          {view !== "dashboard" && (
            <button className="btn-pill" onClick={() => { setView("dashboard"); setActiveGoal(null); }} style={{ background: "transparent", color: "#7a8ba0", fontSize: 13, padding: "6px 14px", borderRadius: 20, border: "1px solid #1e2535", fontFamily: "'DM Mono', monospace" }}>
              ← Back
            </button>
          )}
          {view === "dashboard" && (
            <button className="btn-pill" onClick={() => setView("add")} style={{ background: "linear-gradient(135deg, #e94560, #c23152)", color: "#fff", fontSize: 12, padding: "8px 18px", borderRadius: 20, fontFamily: "'DM Mono', monospace", letterSpacing: 1 }}>
              + NEW GOAL
            </button>
          )}
        </div>
      </div>

      <div style={{ maxWidth: 820, margin: "0 auto", padding: "28px 20px" }}>

        {/* DASHBOARD VIEW */}
        {view === "dashboard" && (
          <div className="fade-in">
            {/* Stats Row */}
            <div style={{ display: "grid", gridTemplateColumns: "repeat(3,1fr)", gap: 14, marginBottom: 28 }}>
              {[
                { label: "Total Goals", value: totalGoals, icon: "◈", color: "#e94560" },
                { label: "Completed", value: completedGoals, icon: "✓", color: "#52b788" },
                { label: "Avg Progress", value: `${overallProgress}%`, icon: "◎", color: "#fca311" },
              ].map(s => (
                <div key={s.label} style={{ background: "#0e1520", border: "1px solid #1a2235", borderRadius: 14, padding: "18px 20px", display: "flex", alignItems: "center", gap: 14 }}>
                  <div style={{ fontSize: 22, color: s.color }}>{s.icon}</div>
                  <div>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 22, fontWeight: 700, color: "#fff" }}>{s.value}</div>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 1 }}>{s.label.toUpperCase()}</div>
                  </div>
                </div>
              ))}
            </div>

            {/* Filters */}
            <div style={{ display: "flex", gap: 8, flexWrap: "wrap", marginBottom: 22 }}>
              {["All", ...CATEGORIES].map(c => (
                <button key={c} className="filter-btn" onClick={() => setFilter(c)} style={{
                  background: filter === c ? "#e94560" : "transparent",
                  color: filter === c ? "#fff" : "#4a5270",
                  border: `1px solid ${filter === c ? "#e94560" : "#1e2535"}`,
                  borderRadius: 20, padding: "5px 13px",
                  fontFamily: "'DM Mono', monospace", fontSize: 11, letterSpacing: 0.5
                }}>{c}</button>
              ))}
            </div>

            {/* Goal Cards */}
            {filtered.length === 0 && (
              <div style={{ textAlign: "center", color: "#2a3248", padding: "60px 0", fontFamily: "'Playfair Display', serif", fontSize: 18 }}>
                No goals yet. Create your first one →
              </div>
            )}
            <div style={{ display: "grid", gap: 14 }}>
              {filtered.map(goal => {
                const pct = getProgress(goal);
                const col = CATEGORY_COLORS[goal.category];
                return (
                  <div key={goal.id} className="goal-card" onClick={() => { setActiveGoal(goal); setView("detail"); }}
                    style={{ background: "#0e1520", border: `1px solid #1a2235`, borderRadius: 16, padding: "22px 24px", position: "relative", overflow: "hidden" }}>
                    <div style={{ position: "absolute", top: 0, left: 0, width: `${pct}%`, height: 3, background: `linear-gradient(90deg, ${col.accent}, ${col.light})`, transition: "width 0.5s ease", borderRadius: "3px 0 0 0" }} />
                    <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                      <div style={{ flex: 1, paddingRight: 16 }}>
                        <div style={{ display: "flex", gap: 8, alignItems: "center", marginBottom: 8 }}>
                          <span style={{ background: col.bg, color: col.accent, border: `1px solid ${col.accent}33`, borderRadius: 20, padding: "3px 10px", fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 1 }}>
                            {goal.category.toUpperCase()}
                          </span>
                          <span style={{ color: "#3a4558", fontFamily: "'DM Mono', monospace", fontSize: 10 }}>
                            ◷ {goal.timeframe}
                          </span>
                        </div>
                        <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 18, fontWeight: 700, color: "#e8e8f0", marginBottom: 6 }}>
                          {goal.title}
                        </div>
                        {goal.why && (
                          <div style={{ color: "#4a5270", fontSize: 13, fontStyle: "italic" }}>"{goal.why}"</div>
                        )}
                        <div style={{ marginTop: 14, display: "flex", gap: 6, flexWrap: "wrap" }}>
                          {goal.steps.slice(0, 4).map(s => (
                            <span key={s.id} style={{ fontSize: 11, color: s.done ? col.accent : "#2a3248", fontFamily: "'DM Mono', monospace" }}>
                              {s.done ? "✓" : "○"} {s.text.length > 22 ? s.text.slice(0, 22) + "…" : s.text}
                            </span>
                          ))}
                          {goal.steps.length > 4 && <span style={{ fontSize: 11, color: "#2a3248", fontFamily: "'DM Mono', monospace" }}>+{goal.steps.length - 4} more</span>}
                        </div>
                      </div>
                      <ProgressRing percent={pct} color={col.accent} size={60} />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}

        {/* DETAIL VIEW */}
        {view === "detail" && activeGoal && (() => {
          const pct = getProgress(activeGoal);
          const col = CATEGORY_COLORS[activeGoal.category];
          const syncedGoal = goals.find(g => g.id === activeGoal.id) || activeGoal;
          return (
            <div className="fade-in">
              <div style={{ background: col.bg, border: `1px solid ${col.accent}33`, borderRadius: 20, padding: "28px 28px 24px", marginBottom: 20, position: "relative", overflow: "hidden" }}>
                <div style={{ position: "absolute", right: -20, top: -20, width: 140, height: 140, borderRadius: "50%", background: `${col.accent}0d` }} />
                <div style={{ display: "flex", justifyContent: "space-between", alignItems: "flex-start" }}>
                  <div>
                    <span style={{ background: `${col.accent}22`, color: col.accent, borderRadius: 20, padding: "4px 12px", fontFamily: "'DM Mono', monospace", fontSize: 10, letterSpacing: 2 }}>
                      {activeGoal.category.toUpperCase()} · {activeGoal.timeframe.toUpperCase()}
                    </span>
                    <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 26, fontWeight: 900, color: "#fff", marginTop: 10, marginBottom: 6 }}>
                      {activeGoal.title}
                    </div>
                    {activeGoal.why && (
                      <div style={{ color: `${col.light}aa`, fontStyle: "italic", fontSize: 14 }}>
                        Why: "{activeGoal.why}"
                      </div>
                    )}
                  </div>
                  <ProgressRing percent={pct} color={col.accent} size={72} />
                </div>
                <div style={{ marginTop: 16, background: "#00000030", borderRadius: 8, height: 6, overflow: "hidden" }}>
                  <div style={{ width: `${pct}%`, height: "100%", background: `linear-gradient(90deg, ${col.accent}, ${col.light})`, borderRadius: 8, transition: "width 0.5s ease" }} />
                </div>
              </div>

              {/* Steps */}
              <div style={{ background: "#0e1520", border: "1px solid #1a2235", borderRadius: 16, padding: "22px 24px", marginBottom: 16 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, marginBottom: 16, color: "#c8cce0" }}>
                  Action Steps
                </div>
                {syncedGoal.steps.map((step, i) => (
                  <div key={step.id} className="step-row" onClick={() => toggleStep(activeGoal.id, step.id)}
                    style={{ display: "flex", alignItems: "center", gap: 14, padding: "11px 10px", cursor: "pointer", borderBottom: i < syncedGoal.steps.length - 1 ? "1px solid #1a2235" : "none" }}>
                    <div style={{
                      width: 22, height: 22, borderRadius: 6, flexShrink: 0,
                      background: step.done ? col.accent : "transparent",
                      border: `2px solid ${step.done ? col.accent : "#2a3248"}`,
                      display: "flex", alignItems: "center", justifyContent: "center",
                      transition: "all 0.2s", fontSize: 12, color: "#fff"
                    }}>{step.done ? "✓" : ""}</div>
                    <div style={{ flex: 1, fontFamily: "'DM Mono', monospace", fontSize: 13, color: step.done ? "#4a5270" : "#c8cce0", textDecoration: step.done ? "line-through" : "none", transition: "all 0.2s" }}>
                      {step.text}
                    </div>
                    <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#2a3248" }}>Step {i + 1}</div>
                  </div>
                ))}
                {!addingStep ? (
                  <button onClick={() => setAddingStep(true)} style={{ marginTop: 14, background: "transparent", border: `1px dashed #2a3248`, color: "#3a4558", borderRadius: 8, padding: "8px 16px", fontFamily: "'DM Mono', monospace", fontSize: 12, cursor: "pointer", width: "100%" }}>
                    + Add a step
                  </button>
                ) : (
                  <div style={{ marginTop: 14, display: "flex", gap: 8 }}>
                    <input
                      autoFocus
                      value={form.stepText}
                      onChange={e => setForm(f => ({ ...f, stepText: e.target.value }))}
                      onKeyDown={e => {
                        if (e.key === "Enter") {
                          if (!form.stepText.trim()) return;
                          const newStep = { id: generateId(), text: form.stepText, done: false };
                          setGoals(gs => gs.map(g => g.id !== activeGoal.id ? g : { ...g, steps: [...g.steps, newStep] }));
                          setActiveGoal(prev => ({ ...prev, steps: [...prev.steps, newStep] }));
                          setForm(f => ({ ...f, stepText: "" }));
                          setAddingStep(false);
                        }
                        if (e.key === "Escape") setAddingStep(false);
                      }}
                      placeholder="Describe the action step... (Enter to save)"
                      style={{ flex: 1, background: "#060a12", border: "1px solid #2a3248", borderRadius: 8, padding: "9px 14px", color: "#e8e8f0", fontFamily: "'DM Mono', monospace", fontSize: 13 }}
                    />
                    <button onClick={() => setAddingStep(false)} style={{ background: "transparent", border: "1px solid #2a3248", color: "#4a5270", borderRadius: 8, padding: "9px 14px", cursor: "pointer", fontFamily: "'DM Mono', monospace", fontSize: 12 }}>✕</button>
                  </div>
                )}
              </div>

              {/* Notes */}
              <div style={{ background: "#0e1520", border: "1px solid #1a2235", borderRadius: 16, padding: "22px 24px", marginBottom: 16 }}>
                <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 16, fontWeight: 700, marginBottom: 12, color: "#c8cce0" }}>Notes & Reflections</div>
                <textarea
                  value={syncedGoal.notes}
                  onChange={e => updateNotes(activeGoal.id, e.target.value)}
                  placeholder="Track your progress, obstacles, insights..."
                  rows={4}
                  style={{ width: "100%", background: "#060a12", border: "1px solid #1a2235", borderRadius: 10, padding: "12px 16px", color: "#8090a0", fontFamily: "'Georgia', serif", fontSize: 13, lineHeight: 1.7, resize: "vertical" }}
                />
              </div>

              <button onClick={() => deleteGoal(activeGoal.id)} style={{ background: "transparent", border: "1px solid #2a1a1a", color: "#5a3040", borderRadius: 10, padding: "9px 18px", fontFamily: "'DM Mono', monospace", fontSize: 12, cursor: "pointer", letterSpacing: 1 }}>
                DELETE GOAL
              </button>
            </div>
          );
        })()}

        {/* ADD GOAL VIEW */}
        {view === "add" && (
          <div className="fade-in">
            <div style={{ fontFamily: "'Playfair Display', serif", fontSize: 28, fontWeight: 900, color: "#fff", marginBottom: 6 }}>
              Define Your Goal
            </div>
            <div style={{ fontFamily: "'DM Mono', monospace", fontSize: 12, color: "#3a4558", marginBottom: 28, letterSpacing: 1 }}>
              CLARITY IS THE FIRST STEP TO ACHIEVEMENT
            </div>

            <div style={{ display: "grid", gap: 16 }}>
              {/* Title */}
              <div>
                <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, display: "block", marginBottom: 8 }}>GOAL TITLE *</label>
                <input value={form.title} onChange={e => setForm(f => ({ ...f, title: e.target.value }))}
                  placeholder="What do you want to achieve?"
                  style={{ width: "100%", background: "#0e1520", border: "1px solid #1e2535", borderRadius: 12, padding: "14px 18px", color: "#e8e8f0", fontFamily: "'Playfair Display', serif", fontSize: 18 }} />
              </div>

              {/* Category + Timeframe */}
              <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: 12 }}>
                <div>
                  <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, display: "block", marginBottom: 8 }}>CATEGORY</label>
                  <select value={form.category} onChange={e => setForm(f => ({ ...f, category: e.target.value }))}
                    style={{ width: "100%", background: "#0e1520", border: "1px solid #1e2535", borderRadius: 12, padding: "12px 16px", color: "#e8e8f0", fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
                    {CATEGORIES.map(c => <option key={c}>{c}</option>)}
                  </select>
                </div>
                <div>
                  <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, display: "block", marginBottom: 8 }}>TIMEFRAME</label>
                  <select value={form.timeframe} onChange={e => setForm(f => ({ ...f, timeframe: e.target.value }))}
                    style={{ width: "100%", background: "#0e1520", border: "1px solid #1e2535", borderRadius: 12, padding: "12px 16px", color: "#e8e8f0", fontFamily: "'DM Mono', monospace", fontSize: 12 }}>
                    {TIMEFRAMES.map(t => <option key={t}>{t}</option>)}
                  </select>
                </div>
              </div>

              {/* Why */}
              <div>
                <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, display: "block", marginBottom: 8 }}>YOUR WHY</label>
                <input value={form.why} onChange={e => setForm(f => ({ ...f, why: e.target.value }))}
                  placeholder="Why does this goal matter to you?"
                  style={{ width: "100%", background: "#0e1520", border: "1px solid #1e2535", borderRadius: 12, padding: "13px 18px", color: "#8090a0", fontFamily: "'Georgia', serif", fontSize: 14, fontStyle: "italic" }} />
              </div>

              {/* Steps */}
              <div>
                <label style={{ fontFamily: "'DM Mono', monospace", fontSize: 10, color: "#4a5270", letterSpacing: 2, display: "block", marginBottom: 8 }}>ACTION STEPS</label>
                <div style={{ background: "#0e1520", border: "1px solid #1e2535", borderRadius: 12, padding: "16px" }}>
                  {form.steps.map((s, i) => (
                    <div key={s.id} style={{ display: "flex", alignItems: "center", gap: 10, padding: "8px 0", borderBottom: i < form.steps.length - 1 ? "1px solid #1a2235" : "none" }}>
                      <div style={{ width: 20, height: 20, borderRadius: 5, border: "1px solid #2a3248", flexShrink: 0 }} />
                      <div style={{ flex: 1, fontFamily: "'DM Mono', monospace", fontSize: 13, color: "#8090a0" }}>{s.text}</div>
                      <button onClick={() => setForm(f => ({ ...f, steps: f.steps.filter(x => x.id !== s.id) }))} style={{ background: "transparent", border: "none", color: "#3a4558", cursor: "pointer", fontSize: 14 }}>✕</button>
                    </div>
                  ))}
                  <div style={{ display: "flex", gap: 8, marginTop: form.steps.length ? 12 : 0 }}>
                    <input value={form.stepText} onChange={e => setForm(f => ({ ...f, stepText: e.target.value }))}
                      onKeyDown={e => { if (e.key === "Enter") addFormStep(); }}
                      placeholder="Add a step (Enter to add)"
                      style={{ flex: 1, background: "transparent", border: "1px dashed #2a3248", borderRadius: 8, padding: "9px 14px", color: "#e8e8f0", fontFamily: "'DM Mono', monospace", fontSize: 12 }} />
                    <button onClick={addFormStep} style={{ background: "#1a2235", border: "1px solid #2a3248", color: "#8090a0", borderRadius: 8, padding: "9px 14px", cursor: "pointer", fontFamily: "'DM Mono', monospace", fontSize: 12 }}>Add</button>
                  </div>
                </div>
              </div>

              <button className="btn-pill" onClick={addGoal} style={{
                background: form.title.trim() ? "linear-gradient(135deg, #e94560, #c23152)" : "#1a2235",
                color: form.title.trim() ? "#fff" : "#3a4558",
                borderRadius: 14, padding: "16px", fontSize: 14, fontFamily: "'DM Mono', monospace", letterSpacing: 2
              }}>
                CREATE GOAL →
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}