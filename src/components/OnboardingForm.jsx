import { useState } from "react";
import { API_URL } from "../config";

const LIFE_STAGES  = ["Student", "Working Professional", "Freelancer", "Parent", "Retired"];
const PEAK_OPTIONS = ["Early Morning", "Morning", "Afternoon", "Evening", "Late Night"];
const EXERCISE_OPT = ["Daily", "3–4 times a week", "Once a week", "Rarely", "Never"];
const PRIORITIES   = ["Career Growth", "Health & Fitness", "Learning", "Family Time", "Rest & Recovery"];

const ROLE_SPECIFIC_QUESTIONS = {
  "Student": [
    {
      id: "roleQ1",
      label: "What is your primary study style?",
      hint: "Clockwork will pace your focus sessions accordingly",
      options: ["Pomodoro (25m focus / 5m break)", "Deep Focus Blocks (90m+)", "Group & Collaborative Study", "Active Recall & Flashcards"]
    },
    {
      id: "roleQ2",
      label: "What is your main academic goal this term?",
      hint: "Helps prioritize your daily learning blocks",
      options: ["Exam & Test Prep", "Project & Coding Sprints", "Lectures & Homework", "Research & Reading"]
    }
  ],
  "Working Professional": [
    {
      id: "roleQ1",
      label: "What is your work environment model?",
      hint: "Adjusts buffer times for commutes & breaks",
      options: ["Remote / Work from Home", "Hybrid (Office + Home)", "On-site / Corporate Office"]
    },
    {
      id: "roleQ2",
      label: "How heavy is your typical daily meeting load?",
      hint: "Ensures deep work isn't scheduled over meetings",
      options: ["Light (<1h daily)", "Moderate (1–3h daily)", "Heavy (>3h daily)"]
    }
  ],
  "Freelancer": [
    {
      id: "roleQ1",
      label: "How do you structure client projects?",
      hint: "Structures your daily time blocking style",
      options: ["Fixed Daily Hours", "Deadline-Driven Sprints", "Flexible & Asynchronous"]
    },
    {
      id: "roleQ2",
      label: "What is your top business focus right now?",
      hint: "Protects high-value task windows",
      options: ["Client Deliverables", "Business Growth & Pitching", "Skill Upgrading", "Admin & Invoicing"]
    }
  ],
  "Parent": [
    {
      id: "roleQ1",
      label: "When are your peak childcare responsibility hours?",
      hint: "Clockwork avoids scheduling deep work during these windows",
      options: ["Early Morning Prep", "School Drop-off & Afternoon", "Evening & Bedtime Routine", "All-Day Active Care"]
    },
    {
      id: "roleQ2",
      label: "When do you get uninterrupted personal time?",
      hint: "Reserved for high-priority personal tasks",
      options: ["Early Morning (Before kids wake)", "Nap time / School hours", "Late Evening (After bedtime)"]
    },
    {
      id: "medicineTime",
      label: "💊 Do you or your kids take regular medicines or supplements?",
      hint: "Clockwork will schedule dedicated medication & wellness blocks",
      options: ["Morning with Breakfast", "Afternoon", "Evening with Dinner", "Bedtime", "None"]
    }
  ],
  "Retired": [
    {
      id: "roleQ1",
      label: "What active hobbies or pursuits fill your week?",
      hint: "Helps design a fulfilling daily routine",
      options: ["Gardening & Home Crafts", "Fitness, Walking & Yoga", "Volunteering & Community", "Reading & Lifelong Learning"]
    },
    {
      id: "roleQ2",
      label: "What daily pacing suits you best?",
      hint: "Structures your active vs relaxation blocks",
      options: ["Structured Morning & Casual Afternoon", "Relaxed & Unhurried", "Highly Active & Social"]
    },
    {
      id: "medicineTime",
      label: "💊 Do you take any daily medications or health supplements?",
      hint: "Clockwork will schedule dedicated medication & hydration reminders",
      options: ["Morning after Waking", "Afternoon with Lunch", "Evening with Dinner", "Before Bedtime", "None"]
    }
  ]
};

export default function OnboardingForm({ onSubmit, editingProfile }) {
  const [step, setStep]       = useState(0);
  const [loading, setLoading] = useState(false);
  const [error, setError]     = useState("");

  const [form, setForm] = useState(() => {
    if (editingProfile) {
      return {
        name:         editingProfile.name || "",
        lifeStage:    editingProfile.lifeStage || editingProfile.life_stage || "",
        roleQ1:       editingProfile.roleQ1 || editingProfile.role_q1 || "",
        roleQ2:       editingProfile.roleQ2 || editingProfile.role_q2 || "",
        medicineTime: editingProfile.medicineTime || editingProfile.medicine_time || "",
        workStart:    editingProfile.workStart || editingProfile.work_start || "09:00",
        workEnd:      editingProfile.workEnd || editingProfile.work_end || "17:00",
        wakeTime:     editingProfile.wakeTime || editingProfile.wake_time || "",
        bedtime:      editingProfile.bedtime || editingProfile.bedtime || "",
        peakHours:    editingProfile.peakHours || editingProfile.peak_hours || "",
        workHours:    editingProfile.workHours ?? editingProfile.work_hours ?? 8,
        exercise:     editingProfile.exercise || editingProfile.exercise || "",
        topPriority:  editingProfile.topPriority || editingProfile.top_priority || "",
        habit:        editingProfile.habit || editingProfile.habit || "",
        dayEndTime:   editingProfile.dayEndTime || editingProfile.day_end_time || "",
      };
    }
    return {
      name:         "",
      lifeStage:    "",
      roleQ1:       "",
      roleQ2:       "",
      medicineTime: "",
      workStart:    "09:00",
      workEnd:      "17:00",
      wakeTime:     "",
      bedtime:      "",
      peakHours:    "",
      workHours:    8,
      exercise:     "",
      topPriority:  "",
      habit:        "",
      dayEndTime:   "",
    };
  });

  function update(key, val) {
    setForm(prev => ({ ...prev, [key]: val }));
    setError("");
  }

  // Base question 01 & 02
  const baseStart = [
    {
      id:    "name",
      label: "What is your name?",
      hint:  "Just your first name is fine",
      input: (
        <input
          type="text"
          placeholder="e.g. Nithees"
          value={form.name}
          onChange={e => update("name", e.target.value)}
          style={inputStyle}
        />
      ),
    },
    {
      id:    "lifeStage",
      label: "What is your current life stage / role?",
      hint:  "Clockwork will ask questions tailored specifically to your role",
      input: (
        <div style={gridStyle(2)}>
          {LIFE_STAGES.map(s => (
            <button key={s} type="button" onClick={() => update("lifeStage", s)} style={chipStyle(form.lifeStage === s)}>
              {s}
            </button>
          ))}
        </div>
      ),
    },
  ];

  // Dynamic role questions based on selected lifeStage
  const roleConfigs = form.lifeStage ? (ROLE_SPECIFIC_QUESTIONS[form.lifeStage] || []) : [];
  const roleQuestions = roleConfigs.map(config => ({
    id: config.id,
    label: config.label,
    hint: config.hint,
    input: (
      <div style={gridStyle(config.options.length > 3 ? 2 : 1)}>
        {config.options.map(opt => (
          <button
            key={opt}
            type="button"
            onClick={() => update(config.id, opt)}
            style={chipStyle(form[config.id] === opt)}
          >
            {opt}
          </button>
        ))}
      </div>
    ),
  }));

  // Role-Specific Practical Hours Question (NOT asked for Retired!)
  const hoursQuestion = [];
  if (form.lifeStage === "Student") {
    hoursQuestion.push({
      id: "workStart",
      label: "🏫 What are your School / College Working Hours?",
      hint: "Clockwork will lock these class hours in your schedule",
      input: (
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={timeLabelStyle}>Classes Start</label>
            <input type="time" value={form.workStart || "08:30"} onChange={e => update("workStart", e.target.value)} style={inputStyle} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#fb923c", marginTop: 18 }}>to</span>
          <div style={{ flex: 1 }}>
            <label style={timeLabelStyle}>Classes End</label>
            <input type="time" value={form.workEnd || "15:30"} onChange={e => update("workEnd", e.target.value)} style={inputStyle} />
          </div>
        </div>
      ),
    });
  } else if (form.lifeStage === "Working Professional") {
    hoursQuestion.push({
      id: "workStart",
      label: "💼 What are your Office Working Hours?",
      hint: "Clockwork will schedule your work shift during this window",
      input: (
        <div style={{ display: "flex", gap: 16, alignItems: "center" }}>
          <div style={{ flex: 1 }}>
            <label style={timeLabelStyle}>Shift Starts</label>
            <input type="time" value={form.workStart || "09:00"} onChange={e => update("workStart", e.target.value)} style={inputStyle} />
          </div>
          <span style={{ fontWeight: 800, fontSize: 18, color: "#fb923c", marginTop: 18 }}>to</span>
          <div style={{ flex: 1 }}>
            <label style={timeLabelStyle}>Shift Ends</label>
            <input type="time" value={form.workEnd || "17:00"} onChange={e => update("workEnd", e.target.value)} style={inputStyle} />
          </div>
        </div>
      ),
    });
  } else if (form.lifeStage === "Freelancer") {
    hoursQuestion.push({
      id: "workHours",
      label: "💻 How many client work hours do you target daily?",
      hint: `${form.workHours} hours selected`,
      input: (
        <div>
          <input
            type="range"
            min={1} max={14} step={1}
            value={form.workHours}
            onChange={e => update("workHours", Number(e.target.value))}
            style={{ width: "100%", accentColor: "#fb923c" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
            <span>1h</span>
            <span style={{ fontWeight: 700, fontSize: 20, color: "#fb923c" }}>{form.workHours}h</span>
            <span>14h</span>
          </div>
        </div>
      ),
    });
  } else if (form.lifeStage === "Parent") {
    hoursQuestion.push({
      id: "workHours",
      label: "👨‍👩‍👧 How many daily hours are spent on parenting & household duties?",
      hint: `${form.workHours} hours selected`,
      input: (
        <div>
          <input
            type="range"
            min={1} max={14} step={1}
            value={form.workHours}
            onChange={e => update("workHours", Number(e.target.value))}
            style={{ width: "100%", accentColor: "#fb923c" }}
          />
          <div style={{ display: "flex", justifyContent: "space-between", fontSize: 12, color: "#9ca3af", marginTop: 4 }}>
            <span>1h</span>
            <span style={{ fontWeight: 700, fontSize: 20, color: "#fb923c" }}>{form.workHours}h</span>
            <span>14h</span>
          </div>
        </div>
      ),
    });
  }

  // Standard schedule questions
  const baseEnd = [
    {
      id:    "wakeTime",
      label: "What time do you usually wake up?",
      hint:  "Your typical wake time",
      input: (
        <input type="time" value={form.wakeTime} onChange={e => update("wakeTime", e.target.value)} style={inputStyle} />
      ),
    },
    {
      id:    "bedtime",
      label: "What time do you usually go to bed?",
      hint:  "Your typical sleep time",
      input: (
        <input type="time" value={form.bedtime} onChange={e => update("bedtime", e.target.value)} style={inputStyle} />
      ),
    },
    {
      id:    "peakHours",
      label: "When are you most productive / active?",
      hint:  "Your peak performance window",
      input: (
        <div style={gridStyle(2)}>
          {PEAK_OPTIONS.map(p => (
            <button key={p} type="button" onClick={() => update("peakHours", p)} style={chipStyle(form.peakHours === p)}>
              {p}
            </button>
          ))}
        </div>
      ),
    },
    {
      id:    "exercise",
      label: "How often do you exercise / stay active?",
      hint:  "Be honest — Clockwork plans around your reality",
      input: (
        <div style={gridStyle(1)}>
          {EXERCISE_OPT.map(e => (
            <button key={e} type="button" onClick={() => update("exercise", e)} style={chipStyle(form.exercise === e)}>
              {e}
            </button>
          ))}
        </div>
      ),
    },
    {
      id:    "topPriority",
      label: "What is your top priority right now?",
      hint:  "Clockwork will protect time for this first",
      input: (
        <div style={gridStyle(2)}>
          {PRIORITIES.map(p => (
            <button key={p} type="button" onClick={() => update("topPriority", p)} style={chipStyle(form.topPriority === p)}>
              {p}
            </button>
          ))}
        </div>
      ),
    },
    {
      id:    "habit",
      label: "One habit you want to build this month?",
      hint:  "e.g. Read 30 min daily, meditate, journal, walk",
      input: (
        <input
          type="text"
          placeholder="e.g. Read for 30 minutes every day"
          value={form.habit}
          onChange={e => update("habit", e.target.value)}
          style={inputStyle}
        />
      ),
    },
    {
      id:    "dayEndTime",
      label: "What time must your day end?",
      hint:  "Clockwork will not schedule activities beyond this",
      input: (
        <input type="time" value={form.dayEndTime} onChange={e => update("dayEndTime", e.target.value)} style={inputStyle} />
      ),
    },
  ];

  const questions = [...baseStart, ...roleQuestions, ...hoursQuestion, ...baseEnd];

  function validateStep() {
    const q   = questions[step];
    const val = form[q.id];
    if (!val || val === "") {
      setError("Please answer this question before continuing.");
      return false;
    }
    return true;
  }

  function handleNext() {
    if (!validateStep()) return;
    setStep(s => s + 1);
  }

  function handleBack() {
    setStep(s => s - 1);
    setError("");
  }

  async function handleSubmit() {
    if (!validateStep()) return;
    setLoading(true);
    setError("");

    try {
      const isEdit = Boolean(editingProfile && editingProfile.id);
      const url    = isEdit ? `${API_URL}/api/users/${editingProfile.id}` : `${API_URL}/api/users`;
      const method = isEdit ? "PUT" : "POST";

      const res = await fetch(url, {
        method,
        headers: { "Content-Type": "application/json" },
        body:    JSON.stringify(form),
      });

      const data = await res.json();

      if (!res.ok || data.success === false) {
        setError(data.error || "Something went wrong. Please try again.");
        return;
      }

      onSubmit({ ...form, id: isEdit ? editingProfile.id : (data.id || data.data?.id) });

    } catch (err) {
      setError("Cannot connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }

  const q        = questions[step] || questions[0];
  const progress = ((step + 1) / questions.length) * 100;
  const isLast   = step === questions.length - 1;
  const numStr   = String(step + 1).padStart(2, "0");

  return (
    <div style={card}>

      {/* Edit Banner if editing */}
      {editingProfile && (
        <div style={{ background: "#eff6ff", border: "1px solid #bfdbfe", borderRadius: 10, padding: "8px 14px", marginBottom: 20, display: "flex", justifyContent: "space-between", alignItems: "center" }}>
          <span style={{ fontSize: 13, fontWeight: 700, color: "#1d4ed8" }}>✏️ Editing Profile #{editingProfile.id} ({form.name || "User"})</span>
          <span style={{ fontSize: 11, color: "#3b82f6" }}>Update answers below & submit</span>
        </div>
      )}

      {/* Progress bar */}
      <div style={{ marginBottom: 28 }}>
        <div style={{ display: "flex", justifyContent: "space-between", marginBottom: 6 }}>
          <span style={{ fontSize: 12, color: "#9ca3af" }}>Question {step + 1} of {questions.length}</span>
          <span style={{ fontSize: 12, fontWeight: 700, color: "#fb923c" }}>{Math.round(progress)}% complete</span>
        </div>
        <div style={{ background: "#e5e7eb", borderRadius: 999, height: 6, overflow: "hidden" }}>
          <div style={{ width: `${progress}%`, background: "#fb923c", height: "100%", borderRadius: 999, transition: "width 0.4s ease" }} />
        </div>
      </div>

      {/* Question number */}
      <div style={{ display: "inline-block", background: "#fb923c", color: "black", fontWeight: 900, fontSize: 11, padding: "3px 10px", borderRadius: 999, marginBottom: 10, letterSpacing: "0.08em" }}>
        {numStr} / {String(questions.length).padStart(2, "0")}
      </div>

      {/* Question */}
      <h2 style={{ fontSize: 22, fontWeight: 800, color: "#111827", marginBottom: 6 }}>{q.label}</h2>
      <p  style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>{q.hint}</p>

      {/* Input */}
      <div style={{ marginBottom: 24 }}>
        {q.input}
      </div>

      {/* Error */}
      {error && (
        <div style={{ background: "#fef2f2", border: "1px solid #fca5a5", borderRadius: 8, padding: "10px 14px", color: "#dc2626", fontSize: 13, marginBottom: 16 }}>
          {error}
        </div>
      )}

      {/* Navigation */}
      <div style={{ display: "flex", gap: 12, justifyContent: "space-between" }}>
        {step > 0 ? (
          <button
            type="button"
            onClick={handleBack}
            className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
            ← Back
          </button>
        ) : <div />}

        {isLast ? (
          <button
            type="button"
            onClick={handleSubmit}
            disabled={loading}
            className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
            {loading ? "Saving..." : "Build My Schedule →"}
          </button>
        ) : (
          <button
            type="button"
            onClick={handleNext}
            className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
            Next →
          </button>
        )}
      </div>

    </div>
  );
}

// ── STYLES ──────────────────────────────────────────────────
const card = {
  background:   "white",
  borderRadius: 20,
  border:       "4px solid #fb923c",
  boxShadow:    "0 10px 40px rgba(0,0,0,0.1)",
  padding:      "40px",
};

const inputStyle = {
  width:        "100%",
  border:       "2px solid #e5e7eb",
  borderRadius: 12,
  padding:      "14px 16px",
  fontSize:     15,
  outline:      "none",
  boxSizing:    "border-box",
  transition:   "border-color 0.2s",
};

const timeLabelStyle = {
  display:       "block",
  fontSize:      12,
  fontWeight:    700,
  color:         "#4b5563",
  marginBottom:  6,
};

function gridStyle(cols) {
  return {
    display:             "grid",
    gridTemplateColumns: `repeat(${cols}, 1fr)`,
    gap:                 10,
  };
}

function chipStyle(active) {
  return {
    padding:      "12px 16px",
    borderRadius: 8,
    border:       active ? "3px solid black" : "2px solid #e5e7eb",
    background:   active ? "#fb923c"         : "white",
    color:        active ? "black"           : "#374151",
    fontWeight:   active ? 800               : 600,
    fontSize:     14,
    cursor:       "pointer",
    transition:   "all 0.2s",
  };
}
