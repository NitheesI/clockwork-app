export default function ScheduleProfile({ profile, onReset, onViewAll, onEdit }) {

  if (!profile) {
    return (
      <div style={{ textAlign: "center", padding: 60, background: "white", borderRadius: 16, border: "3px dashed #fb923c" }}>
        <p style={{ fontSize: 40, marginBottom: 12 }}>🔍</p>
        <p style={{ fontSize: 18, fontWeight: 700, color: "#374151" }}>No profile selected</p>
        <p style={{ color: "#9ca3af", marginBottom: 20 }}>Please select a profile from All Profiles or build a new schedule.</p>
        <button onClick={onViewAll} style={primaryBtn}>View All Profiles</button>
      </div>
    );
  }

  // Normalize properties
  const lifeStage = profile.lifeStage || profile.life_stage || "Professional";
  const wakeTime = profile.wakeTime || profile.wake_time || "06:30";
  const bedtime = profile.bedtime || "22:30";
  const peakHours = profile.peakHours || profile.peak_hours || "Morning";
  const topPriority = profile.topPriority || profile.top_priority || "Career Growth";
  const dayEndTime = profile.dayEndTime || profile.day_end_time || "21:30";
  const workHours = profile.workHours ?? profile.work_hours ?? 8;
  const medicineTime = profile.medicineTime || profile.medicine_time || "";
  const roleQ1 = profile.roleQ1 || profile.role_q1 || "";
  const roleQ2 = profile.roleQ2 || profile.role_q2 || "";

  // ── GENERATE SCHEDULE FROM PROFILE ──────────────────────
  const schedule = generateSchedule(profile);

  const stageEmoji = {
    "Student":               "📚",
    "Working Professional":  "💼",
    "Freelancer":            "💻",
    "Parent":                "👨‍👩‍👧",
    "Retired":               "🌿",
  };

  const priorityColor = {
    "Career Growth":    { bg: "#dbeafe", text: "#1d4ed8" },
    "Health & Fitness": { bg: "#dcfce7", text: "#15803d" },
    "Learning":         { bg: "#ede9fe", text: "#6d28d9" },
    "Family Time":      { bg: "#fce7f3", text: "#9d174d" },
    "Rest & Recovery":  { bg: "#fef9c3", text: "#92400e" },
  };

  const pc = priorityColor[topPriority] || { bg: "#f3f4f6", text: "#374151" };

  return (
    <div style={{ display: "flex", flexDirection: "column", gap: 20 }}>

      {/* ── SUCCESS BANNER ── */}
      <div style={{ background: "#dcfce7", border: "2px solid #86efac", borderRadius: 12, padding: "12px 20px", display: "flex", alignItems: "center", gap: 10 }}>
        <span style={{ fontSize: 20 }}>✅</span>
        <div>
          <p style={{ fontWeight: 700, color: "#15803d", margin: 0 }}>Profile loaded from SQLite database!</p>
          <p style={{ fontSize: 12, color: "#16a34a", margin: 0 }}>ID #{profile.id} · Personalized schedule generated below</p>
        </div>
      </div>

      {/* ── PROFILE CARD ── */}
      <div style={card}>
        <div style={{ display: "flex", alignItems: "center", gap: 16, marginBottom: 24 }}>
          <div style={{ width: 64, height: 64, background: "#fb923c", borderRadius: "50%", border: "4px solid black", display: "flex", alignItems: "center", justifyContent: "center", fontSize: 28, flexShrink: 0 }}>
            {stageEmoji[lifeStage] || "🙂"}
          </div>
          <div>
            <h2 style={{ fontSize: 24, fontWeight: 900, margin: 0 }}>{profile.name}</h2>
            <p  style={{ color: "#6b7280", margin: "2px 0 0", fontSize: 14 }}>
              {lifeStage} · Wakes at {wakeTime} · Sleeps at {bedtime}
            </p>
          </div>
        </div>

        {/* Role Insights */}
        {(roleQ1 || roleQ2) && (
          <div style={{ background: "#f8fafc", border: "2px dashed #cbd5e1", borderRadius: 12, padding: "12px 16px", marginBottom: 16 }}>
            <p style={{ fontSize: 11, fontWeight: 800, color: "#64748b", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 6px" }}>
              💡 Role-Specific Context ({lifeStage})
            </p>
            <div style={{ display: "flex", flexWrap: "wrap", gap: 8 }}>
              {roleQ1 && (
                <span style={roleBadgeStyle}>
                  📌 {roleQ1}
                </span>
              )}
              {roleQ2 && (
                <span style={roleBadgeStyle}>
                  🎯 {roleQ2}
                </span>
              )}
            </div>
          </div>
        )}

        {/* Stats grid */}
        <div style={{ display: "grid", gridTemplateColumns: "repeat(3, 1fr)", gap: 10, marginBottom: 0 }}>
          <Stat label="Peak Hours"   value={peakHours} />
          <Stat label="Work / Active" value={`${workHours}h / day`} />
          <Stat label="Exercise"     value={profile.exercise} />
          <div style={{ ...statBox, background: pc.bg, gridColumn: "span 2" }}>
            <p style={{ fontSize: 11, color: pc.text, textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 2px" }}>Top Priority</p>
            <p style={{ fontWeight: 800, color: pc.text, margin: 0 }}>{topPriority}</p>
          </div>
          <Stat label="Day Ends" value={dayEndTime} />
        </div>
      </div>

      {/* ── MEDICINE CARD (IF APPLICABLE) ── */}
      {medicineTime && medicineTime !== "None" && (
        <div style={{ ...card, background: "#fdf2f8", borderColor: "#f472b6" }}>
          <p style={{ fontSize: 11, fontWeight: 800, color: "#9d174d", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 4px" }}>
            💊 Scheduled Medicine & Supplement Reminder
          </p>
          <p style={{ fontSize: 16, fontWeight: 800, color: "#831843", margin: 0 }}>
            Timing: {medicineTime}
          </p>
          <p style={{ fontSize: 12, color: "#9d174d", margin: "4px 0 0" }}>
            Clockwork has reserved a dedicated medication & water break in your timeline.
          </p>
        </div>
      )}

      {/* ── HABIT CARD ── */}
      <div style={{ ...card, background: "#fffbeb", borderColor: "#fbbf24" }}>
        <p style={{ fontSize: 11, fontWeight: 700, color: "#92400e", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 6px" }}>
          🎯 Habit to Build This Month
        </p>
        <p style={{ fontSize: 18, fontWeight: 700, color: "#78350f", margin: 0 }}>"{profile.habit || "Daily Habit"}"</p>
        <p style={{ fontSize: 12, color: "#a16207", margin: "6px 0 0" }}>
          Clockwork has reserved a 30-minute daily block for this habit.
        </p>
      </div>

      {/* ── GENERATED SCHEDULE ── */}
      <div style={card}>
        <h3 style={{ fontSize: 18, fontWeight: 800, marginBottom: 4 }}>Your Personalised Daily Schedule</h3>
        <p style={{ fontSize: 13, color: "#9ca3af", marginBottom: 20 }}>
          Tailored for {profile.name} ({lifeStage}) based on {peakHours.toLowerCase()} peak hours and custom preferences.
        </p>

        <div style={{ display: "flex", flexDirection: "column", gap: 8 }}>
          {schedule.map((block, i) => (
            <div key={i} style={{
              display:      "flex",
              alignItems:   "center",
              gap:          14,
              padding:      "12px 16px",
              background:   block.bg,
              borderRadius: 10,
              border:       `2px solid ${block.border}`,
            }}>
              <span style={{ fontSize: 18, flexShrink: 0 }}>{block.emoji}</span>
              <div style={{ flex: 1 }}>
                <p style={{ fontWeight: 700, margin: 0, fontSize: 14, color: block.text }}>{block.time}</p>
                <p style={{ margin: 0, fontSize: 13, color: block.text, opacity: 0.9 }}>{block.label}</p>
              </div>
              <span style={{ fontSize: 11, color: block.text, opacity: 0.7, fontWeight: 600 }}>{block.duration}</span>
            </div>
          ))}
        </div>
      </div>

      {/* ── ACTIONS ── */}
      <div style={{ display: "flex", gap: 12, flexWrap: "wrap" }}>
        <button
          onClick={() => onEdit && onEdit(profile)}
          className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
          ✏️ Edit This Schedule
        </button>
        <button
          onClick={onReset}
          className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
          + Build New Schedule
        </button>
        <button
          onClick={onViewAll}
          className="bg-black text-white font-bold px-4 py-2 rounded-md border border-black border-2 hover:cursor-pointer hover:scale-110 hover:shadow-2xl transition-all duration-200">
          View All Profiles
        </button>
      </div>

    </div>
  );
}


// ── STAT COMPONENT ───────────────────────────────────────
function Stat({ label, value }) {
  return (
    <div style={statBox}>
      <p style={{ fontSize: 11, color: "#9ca3af", textTransform: "uppercase", letterSpacing: "0.08em", margin: "0 0 2px" }}>{label}</p>
      <p style={{ fontWeight: 700, color: "#111827", margin: 0, fontSize: 14 }}>{value}</p>
    </div>
  );
}

const roleBadgeStyle = {
  background: "#e2e8f0",
  color: "#334155",
  padding: "4px 10px",
  borderRadius: 8,
  fontSize: 12,
  fontWeight: 700,
};


// ── SCHEDULE GENERATOR ───────────────────────────────────
function generateSchedule(profile) {
  if (!profile) return [];

  const wake     = profile.wakeTime || profile.wake_time || "06:30";
  const end      = profile.dayEndTime || profile.day_end_time || "21:30";
  const stage    = profile.lifeStage || profile.life_stage;
  const q1       = profile.roleQ1 || profile.role_q1 || "";
  const q2       = profile.roleQ2 || profile.role_q2 || "";
  const medTime  = profile.medicineTime || profile.medicine_time || "";
  const wStart   = profile.workStart || profile.work_start || (stage === "Student" ? "08:30" : "09:00");
  const wEnd     = profile.workEnd || profile.work_end || (stage === "Student" ? "15:30" : "17:00");
  const exOpt    = profile.exercise || "";
  const habit    = profile.habit || "Daily Habit";

  let list = [];

  if (stage === "Student") {
    const studyStyle = q1 ? ` (${q1})` : "";
    const acadGoal   = q2 ? ` — ${q2}` : "";
    list = [
      { time: wake,         label: "Wake up & Morning Prep",          emoji: "🌅", duration: "45 min", bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 1),label: "Breakfast & Commute to School",   emoji: "🍳", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: wStart,       label: `🏫 School / College Classes${acadGoal}`, emoji: "📚", duration: `${wStart}–${wEnd}`, bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
      { time: wEnd,         label: "Post-School Refresh & Snack",     emoji: "🍏", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wEnd, 1),label: `Self-Study & Revision${studyStyle}`,emoji: "🧠", duration: "2h",     bg: "#ede9fe", border: "#c4b5fd", text: "#5b21b6" },
      { time: addH(wEnd, 3),label: "Exercise / Outdoor Movement",    emoji: "💪", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wEnd, 4),label: "Dinner & Family Time",            emoji: "🍽️", duration: "1h",     bg: "#f3e8ff", border: "#d8b4fe", text: "#6b21a8" },
      { time: addH(wEnd, 5),label: `Habit block: ${habit}`,          emoji: "✨", duration: "30 min", bg: "#fffbeb", border: "#fde68a", text: "#78350f" },
      { time: end,          label: "Day ends — Sleep & Rest",        emoji: "😴", duration: "",        bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
    ];

  } else if (stage === "Working Professional") {
    const model = q1 ? ` (${q1})` : "";
    const meet  = q2 ? ` · Meetings: ${q2}` : "";
    list = [
      { time: wake,         label: "Wake up & Morning Routine",       emoji: "🌅", duration: "45 min", bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 1),label: "Breakfast & Prep",                emoji: "☕", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: wStart,       label: `💼 Office Working Hours${model}${meet}`, emoji: "🏢", duration: `${wStart}–${wEnd}`, bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
      { time: wEnd,         label: "Evening Wind-down & Commute",     emoji: "🌆", duration: "45 min", bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
      { time: addH(wEnd, 1),label: "Exercise & Physical Wellness",    emoji: "💪", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wEnd, 2),label: `Top Priority Focus: ${profile.topPriority || profile.top_priority}`, emoji: "🎯", duration: "1h", bg: "#ede9fe", border: "#c4b5fd", text: "#5b21b6" },
      { time: addH(wEnd, 3),label: "Dinner & Relaxation",             emoji: "🍽️", duration: "1h",     bg: "#f3e8ff", border: "#d8b4fe", text: "#6b21a8" },
      { time: addH(wEnd, 4),label: `Habit block: ${habit}`,          emoji: "✨", duration: "30 min", bg: "#fffbeb", border: "#fde68a", text: "#78350f" },
      { time: end,          label: "Day ends — Rest & Sleep",        emoji: "😴", duration: "",        bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
    ];

  } else if (stage === "Retired") {
    const hobby = q1 ? `: ${q1}` : "";
    const pace  = q2 ? ` (${q2})` : "";
    list = [
      { time: wake,           label: "Gentle Morning Wake-up & Tea",    emoji: "☕", duration: "45 min", bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 1),  label: "Morning Walk & Light Stretching", emoji: "🚶‍♂️", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 2),  label: "Healthy Breakfast",               emoji: "🍳", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 3),  label: `Active Hobbies & Pursuits${hobby}${pace}`, emoji: "🌿", duration: "2h", bg: "#f0fdf4", border: "#86efac", text: "#166534" },
      { time: addH(wake, 5.5),label: "Lunch & Relaxation Break",        emoji: "🥗", duration: "1.5h",   bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 7),  label: "Reading, News & Quiet Time",      emoji: "📖", duration: "1.5h",   bg: "#ede9fe", border: "#c4b5fd", text: "#5b21b6" },
      { time: addH(wake, 8.5),label: "Social, Family Time or Evening Walk", emoji: "👨‍👩‍👧‍👦", duration: "1h", bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 9.5),label: "Dinner & Evening Entertainment",  emoji: "🍽️", duration: "1.5h",   bg: "#f3e8ff", border: "#d8b4fe", text: "#6b21a8" },
      { time: addH(wake, 11), label: `Habit time: ${habit}`,            emoji: "✨", duration: "30 min", bg: "#fffbeb", border: "#fde68a", text: "#78350f" },
      { time: end,            label: "Day ends — Night Rest",           emoji: "😴", duration: "",        bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
    ];

  } else if (stage === "Parent") {
    const childcare = q1 ? ` (${q1})` : "";
    const focus     = q2 ? ` (${q2})` : "";
    list = [
      { time: wake,           label: "Wake up & Family Morning Prep",   emoji: "🌅", duration: "1h",     bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 1),  label: `Childcare & Morning Routine${childcare}`, emoji: "👨‍👩‍👧", duration: "2h", bg: "#fce7f3", border: "#f472b6", text: "#9d174d" },
      { time: addH(wake, 3),  label: `Uninterrupted Personal Focus${focus}`, emoji: "🎯", duration: "2h", bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
      { time: addH(wake, 5),  label: "Lunch & Household Recharge",      emoji: "🥗", duration: "1h",     bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 6),  label: "Parenting & Household Management",emoji: "🏠", duration: "2h",     bg: "#fce7f3", border: "#f472b6", text: "#9d174d" },
      { time: addH(wake, 8),  label: "Exercise & Physical Reset",       emoji: "💪", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 9),  label: "Family Dinner & Kid Bedtime",    emoji: "🍽️", duration: "1.5h",   bg: "#f3e8ff", border: "#d8b4fe", text: "#6b21a8" },
      { time: addH(wake, 10.5),label: `Habit block: ${habit}`,          emoji: "✨", duration: "30 min", bg: "#fffbeb", border: "#fde68a", text: "#78350f" },
      { time: end,            label: "Day ends — Night Rest",           emoji: "😴", duration: "",        bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
    ];

  } else {
    // Freelancer / Default
    const work = profile.workHours || profile.work_hours || 8;
    list = [
      { time: wake,           label: "Wake up & Morning Routine",       emoji: "🌅", duration: "45 min", bg: "#fef9c3", border: "#fde68a", text: "#78350f" },
      { time: addH(wake, 1),  label: `Client Work Block 1 (${q1 || 'Focus'})`, emoji: "💻", duration: `${Math.ceil(work/2)}h`, bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
      { time: addH(wake, 4),  label: "Lunch & Rest Break",              emoji: "🥗", duration: "1h",     bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 5),  label: `Client Work Block 2 (${q2 || 'Projects'})`, emoji: "💼", duration: `${Math.floor(work/2)}h`, bg: "#dbeafe", border: "#93c5fd", text: "#1e40af" },
      { time: addH(wake, 8),  label: "Exercise / Active Reset",         emoji: "💪", duration: "45 min", bg: "#dcfce7", border: "#86efac", text: "#15803d" },
      { time: addH(wake, 9),  label: "Dinner & Personal Priority",      emoji: "🍽️", duration: "1h",     bg: "#f3e8ff", border: "#d8b4fe", text: "#6b21a8" },
      { time: addH(wake, 10), label: `Habit block: ${habit}`,           emoji: "✨", duration: "30 min", bg: "#fffbeb", border: "#fde68a", text: "#78350f" },
      { time: end,            label: "Day ends — Rest",                emoji: "😴", duration: "",        bg: "#f3f4f6", border: "#d1d5db", text: "#374151" },
    ];
  }

  // Filter or adjust Exercise block based on user answer
  if (exOpt === "Never") {
    list = list.filter(b => !b.label.toLowerCase().includes("exercise") && !b.label.toLowerCase().includes("morning walk"));
  } else if (exOpt === "Rarely" || exOpt === "Once a week") {
    list = list.map(b => {
      if (b.label.toLowerCase().includes("exercise")) {
        return { ...b, label: "Optional Light Walk / Stretching", emoji: "🚶" };
      }
      return b;
    });
  }

  // Inject Medicine Schedule block if medicineTime is set and not "None"
  if (medTime && medTime !== "None") {
    let t = addH(wake, 1);
    if (medTime.includes("Lunch") || medTime.includes("Afternoon")) {
      t = addH(wake, 5.5);
    } else if (medTime.includes("Dinner") || medTime.includes("Evening")) {
      t = addH(wake, 9.5);
    } else if (medTime.includes("Bedtime")) {
      t = addH(end, -0.5);
    }

    list.push({
      time: t,
      label: `💊 Take Medicine / Supplements (${medTime})`,
      emoji: "💊",
      duration: "15 min",
      bg: "#fce7f3",
      border: "#f472b6",
      text: "#9d174d",
    });
  }

  // Sort schedule blocks chronologically by time
  list.sort((a, b) => String(a.time).localeCompare(String(b.time)));

  return list;
}

// Add hours to a time string "HH:MM"
function addH(time, hours) {
  if (!time) return "08:00";
  const [h, m] = time.split(":").map(Number);
  const total  = ((h || 0) + hours) % 24;
  return `${String(total).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
}


// ── STYLES ──────────────────────────────────────────────
const card = {
  background:   "white",
  borderRadius: 16,
  border:       "3px solid #fb923c",
  boxShadow:    "0 4px 20px rgba(0,0,0,0.08)",
  padding:      "28px",
};

const statBox = {
  background:   "#f9fafb",
  borderRadius: 10,
  padding:      "12px 14px",
  border:       "1px solid #e5e7eb",
};

const primaryBtn = {
  flex:         1,
  background:   "#fb923c",
  color:        "black",
  border:       "3px solid black",
  borderRadius: 999,
  padding:      "13px 24px",
  fontWeight:   800,
  fontSize:     14,
  cursor:       "pointer",
};
