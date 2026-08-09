import { useState, useEffect, useCallback } from "react";
import { API_URL } from "../config";

const LIFE_STAGES = ["Student", "Working Professional", "Freelancer", "Parent", "Retired"];
const EXERCISE_OPTIONS = ["Daily", "3–4 times a week", "Once a week", "Rarely", "Never"];
const TOP_PRIORITIES = ["Career Growth", "Health & Fitness", "Learning", "Family Time", "Rest & Recovery"];

export default function AllProfiles({ onNew, onEdit, onViewProfile }) {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Filter States
  const [lifeStageFilter, setLifeStageFilter] = useState("");
  const [exerciseFilter, setExerciseFilter] = useState("");
  const [topPriorityFilter, setTopPriorityFilter] = useState("");

  // Expanded Schedule Card Tracker
  const [expandedSchedules, setExpandedSchedules] = useState({});

  const toggleExpandSchedule = (id) => {
    setExpandedSchedules(prev => ({
      ...prev,
      [id]: !prev[id]
    }));
  };

  const fetchUsers = useCallback(async () => {
    setLoading(true);
    setError("");

    try {
      const queryParams = new URLSearchParams();
      if (lifeStageFilter) queryParams.append("life_stage", lifeStageFilter);
      if (exerciseFilter) queryParams.append("exercise", exerciseFilter);
      if (topPriorityFilter) queryParams.append("top_priority", topPriorityFilter);

      const queryString = queryParams.toString();
      const endpoint = `${API_URL}/api/users${queryString ? `?${queryString}` : ""}`;

      const res = await fetch(endpoint);
      const json = await res.json();

      if (!res.ok) {
        throw new Error(json.error || "Failed to load profiles");
      }

      const profilesList = json.success && Array.isArray(json.data)
        ? json.data
        : Array.isArray(json) ? json : [];

      setUsers(profilesList);
    } catch (e) {
      console.error(e);
      setError("Cannot connect to server. Make sure the backend is running.");
    } finally {
      setLoading(false);
    }
  }, [lifeStageFilter, exerciseFilter, topPriorityFilter]);

  useEffect(() => {
    fetchUsers();
  }, [fetchUsers]);

  const clearFilters = () => {
    setLifeStageFilter("");
    setExerciseFilter("");
    setTopPriorityFilter("");
  };

  async function handleDelete(id) {
    if (!confirm("Delete this profile from the database?")) return;
    try {
      const res = await fetch(`${API_URL}/api/users/${id}`, { method: "DELETE" });
      const json = await res.json();
      if (res.ok && json.success !== false) {
        setUsers(prev => prev.filter(u => u.id !== id));
      } else {
        alert(json.error || "Failed to delete user.");
      }
    } catch {
      alert("Failed to delete. Check server connection.");
    }
  }

  const stageEmoji = {
    "Student": "📚",
    "Working Professional": "💼",
    "Freelancer": "💻",
    "Parent": "👨‍👩‍👧",
    "Retired": "🌿",
  };

  const hasActiveFilters = Boolean(lifeStageFilter || exerciseFilter || topPriorityFilter);

  return (
    <div className="space-y-6">

      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-2 border-b border-gray-200">
        <div>
          <h2 className="text-3xl font-black text-gray-900 tracking-tight">All Profiles</h2>
          <p className="text-sm text-gray-500 font-medium mt-1">
            {loading ? "Fetching profiles..." : `${users.length} ${users.length === 1 ? "profile" : "profiles"} found in database`}
          </p>
        </div>
        <button
          onClick={onNew}
          className="bg-amber-500 text-black font-extrabold px-6 py-2.5 rounded-full border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 hover:shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] transition-all cursor-pointer">
          + New Schedule
        </button>
      </div>

      {/* Filter Section */}
      <div className="bg-white rounded-2xl border-3 border-black p-5 shadow-[6px_6px_0px_0px_rgba(251,146,60,1)]">
        <div className="flex items-center justify-between mb-4">
          <div className="flex items-center gap-2">
            <span className="text-xl">🔍</span>
            <h3 className="font-extrabold text-gray-900 text-base">Filter Profiles</h3>
          </div>
          {hasActiveFilters && (
            <button
              onClick={clearFilters}
              className="text-xs font-bold text-red-600 bg-red-50 hover:bg-red-100 border border-red-200 px-3 py-1.5 rounded-lg transition-colors cursor-pointer flex items-center gap-1">
              <span>✕</span> Clear Filters
            </button>
          )}
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Life Stage Filter */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1.5">
              Life Stage
            </label>
            <select
              value={lifeStageFilter}
              onChange={e => setLifeStageFilter(e.target.value)}
              className="w-full bg-gray-50 border-2 border-black rounded-xl p-2.5 text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none cursor-pointer">
              <option value="">All Life Stages</option>
              {LIFE_STAGES.map(stage => (
                <option key={stage} value={stage}>{stage}</option>
              ))}
            </select>
          </div>

          {/* Exercise Filter */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1.5">
              Exercise Frequency
            </label>
            <select
              value={exerciseFilter}
              onChange={e => setExerciseFilter(e.target.value)}
              className="w-full bg-gray-50 border-2 border-black rounded-xl p-2.5 text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none cursor-pointer">
              <option value="">All Exercise Levels</option>
              {EXERCISE_OPTIONS.map(opt => (
                <option key={opt} value={opt}>{opt}</option>
              ))}
            </select>
          </div>

          {/* Top Priority Filter */}
          <div>
            <label className="block text-xs font-extrabold text-gray-700 uppercase tracking-wider mb-1.5">
              Top Priority
            </label>
            <select
              value={topPriorityFilter}
              onChange={e => setTopPriorityFilter(e.target.value)}
              className="w-full bg-gray-50 border-2 border-black rounded-xl p-2.5 text-sm font-semibold text-gray-900 focus:bg-white focus:outline-none cursor-pointer">
              <option value="">All Priorities</option>
              {TOP_PRIORITIES.map(priority => (
                <option key={priority} value={priority}>{priority}</option>
              ))}
            </select>
          </div>
        </div>

        {/* Active Filter Badges */}
        {hasActiveFilters && (
          <div className="flex flex-wrap items-center gap-2 mt-4 pt-3 border-t border-gray-100 text-xs">
            <span className="font-bold text-gray-500">Active REST Filters:</span>
            {lifeStageFilter && (
              <span className="bg-amber-100 text-amber-900 font-bold px-2.5 py-1 rounded-md border border-amber-300">
                Stage: {lifeStageFilter}
              </span>
            )}
            {exerciseFilter && (
              <span className="bg-emerald-100 text-emerald-900 font-bold px-2.5 py-1 rounded-md border border-emerald-300">
                Exercise: {exerciseFilter}
              </span>
            )}
            {topPriorityFilter && (
              <span className="bg-purple-100 text-purple-900 font-bold px-2.5 py-1 rounded-md border border-purple-300">
                Priority: {topPriorityFilter}
              </span>
            )}
          </div>
        )}
      </div>

      {/* Loading state */}
      {loading && (
        <div className="text-center py-16 bg-white rounded-2xl border-2 border-gray-200 shadow-sm">
          <div className="inline-block animate-spin text-3xl mb-3">⌛</div>
          <p className="text-lg font-bold text-gray-600">Querying REST API from backend...</p>
        </div>
      )}

      {/* Error state */}
      {!loading && error && (
        <div className="bg-red-50 border-3 border-red-400 rounded-2xl p-6 text-center shadow-md">
          <p className="text-red-700 font-extrabold text-base mb-2">⚠️ Error Loading Data</p>
          <p className="text-red-600 font-medium text-sm">{error}</p>
          <button
            onClick={fetchUsers}
            className="mt-4 bg-red-600 text-white font-bold text-xs px-4 py-2 rounded-lg hover:bg-red-700 transition-colors cursor-pointer">
            Retry Connection
          </button>
        </div>
      )}

      {/* Empty state (No profiles in database) */}
      {!loading && !error && users.length === 0 && !hasActiveFilters && (
        <div className="text-center py-16 px-6 bg-white rounded-2xl border-3 border-dashed border-amber-400 shadow-sm">
          <p className="text-5xl mb-4">📭</p>
          <p className="text-xl font-extrabold text-gray-800 mb-1">No profiles in database</p>
          <p className="text-gray-500 text-sm mb-6">Complete the onboarding quiz to save your first profile.</p>
          <button
            onClick={onNew}
            className="bg-amber-400 text-black font-extrabold px-6 py-3 rounded-full border-3 border-black shadow-[4px_4px_0px_0px_rgba(0,0,0,1)] hover:translate-x-0.5 hover:translate-y-0.5 transition-all cursor-pointer">
            Build My Schedule
          </button>
        </div>
      )}

      {/* Empty Filter Results state */}
      {!loading && !error && users.length === 0 && hasActiveFilters && (
        <div className="text-center py-12 px-6 bg-amber-50/50 rounded-2xl border-3 border-dashed border-amber-300 shadow-sm">
          <p className="text-4xl mb-3">🔍</p>
          <p className="text-lg font-extrabold text-gray-800 mb-1">No matching profiles found</p>
          <p className="text-gray-500 text-sm mb-5">No records matched your current query-parameter filter combination.</p>
          <button
            onClick={clearFilters}
            className="bg-black text-white font-bold px-5 py-2.5 rounded-xl border-2 border-black hover:bg-gray-800 transition-all cursor-pointer text-sm">
            Clear All Filters
          </button>
        </div>
      )}

      {/* Profile cards list */}
      {!loading && !error && users.length > 0 && (
        <div className="flex flex-col gap-4">
          {users.map(user => {
            const isExpanded = Boolean(expandedSchedules[user.id]);
            const quickSchedule = generateQuickSchedule(user);

            return (
              <div key={user.id} className="bg-white rounded-2xl border-3 border-black p-6 shadow-[5px_5px_0px_0px_rgba(251,146,60,1)] transition-transform hover:-translate-y-0.5">

                {/* Top row */}
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 mb-4">
                  <div className="flex items-center gap-3">
                    <div className="w-12 h-12 bg-amber-400 rounded-full border-3 border-black flex items-center justify-center text-2xl shrink-0">
                      {stageEmoji[user.life_stage] || "🙂"}
                    </div>
                    <div>
                      <p className="font-black text-lg text-gray-900 leading-tight">{user.name}</p>
                      <p className="text-xs font-semibold text-gray-500 mt-0.5">
                        {user.life_stage} · ID #{user.id}
                      </p>
                    </div>
                  </div>

                  {/* Actions Bar */}
                  <div className="flex flex-wrap items-center gap-2">
                    <button
                      onClick={() => onViewProfile && onViewProfile(user)}
                      className="bg-amber-400 text-black hover:bg-amber-500 border-2 border-black rounded-xl px-3 py-1.5 text-xs font-black cursor-pointer transition-all shadow-[2px_2px_0px_0px_rgba(0,0,0,1)] flex items-center gap-1">
                      👁️ View Schedule
                    </button>
                    <button
                      onClick={() => onEdit && onEdit(user)}
                      className="bg-blue-50 text-blue-700 hover:bg-blue-100 border-2 border-blue-300 rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-colors">
                      ✏️ Edit
                    </button>
                    <button
                      onClick={() => handleDelete(user.id)}
                      className="bg-red-50 text-red-700 hover:bg-red-100 border-2 border-red-300 rounded-xl px-3 py-1.5 text-xs font-extrabold cursor-pointer transition-colors">
                      Delete
                    </button>
                  </div>
                </div>

                {/* Role Context & Medicine Badges */}
                {(user.role_q1 || user.role_q2 || (user.medicine_time && user.medicine_time !== "None")) && (
                  <div className="flex flex-wrap gap-2 mb-3">
                    {user.role_q1 && (
                      <span className="bg-sky-100 text-sky-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-sky-200">
                        📌 {user.role_q1}
                      </span>
                    )}
                    {user.role_q2 && (
                      <span className="bg-purple-100 text-purple-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-purple-200">
                        🎯 {user.role_q2}
                      </span>
                    )}
                    {user.medicine_time && user.medicine_time !== "None" && (
                      <span className="bg-pink-100 text-pink-900 text-xs font-bold px-2.5 py-1 rounded-lg border border-pink-200">
                        💊 Meds: {user.medicine_time}
                      </span>
                    )}
                  </div>
                )}

                {/* Details grid */}
                <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  <Detail label="Wake" value={user.wake_time} />
                  <Detail label="Bedtime" value={user.bedtime} />
                  <Detail label="Peak" value={user.peak_hours} />
                  <Detail
                    label={user.life_stage === "Student" ? "Classes" : user.life_stage === "Working Professional" ? "Shift" : "Work"}
                    value={
                      user.work_start && user.work_end
                        ? `${user.work_start}–${user.work_end}`
                        : user.life_stage === "Retired"
                        ? "Retired"
                        : `${user.work_hours}h`
                    }
                  />
                  <Detail label="Exercise" value={user.exercise} />
                  <Detail label="Priority" value={user.top_priority} />
                  <Detail label="Day ends" value={user.day_end_time} />
                  <Detail label="Stage" value={user.life_stage} />
                </div>

                {/* Habit */}
                <div className="mt-3 bg-amber-50 border border-amber-200 rounded-xl p-2.5 flex items-center justify-between">
                  <div>
                    <span className="text-xs font-extrabold text-amber-900">🎯 Habit: </span>
                    <span className="text-xs font-semibold text-amber-800">{user.habit}</span>
                  </div>
                  <button
                    onClick={() => toggleExpandSchedule(user.id)}
                    className="text-xs font-black text-amber-900 hover:text-black bg-amber-200/80 hover:bg-amber-300 border border-amber-400 px-2.5 py-1 rounded-lg transition-colors cursor-pointer flex items-center gap-1 shrink-0 ml-2">
                    <span>{isExpanded ? "▲ Hide Schedule" : "▼ Preview Schedule"}</span>
                  </button>
                </div>

                {/* Inline Quick Schedule Preview Section */}
                {isExpanded && (
                  <div className="mt-4 pt-4 border-t-2 border-dashed border-gray-200 bg-gray-50/80 rounded-xl p-4 animate-fadeIn">
                    <div className="flex items-center justify-between mb-3">
                      <p className="text-xs font-black text-gray-700 uppercase tracking-wider flex items-center gap-1">
                        📅 Schedule Routine for {user.name} ({user.life_stage})
                      </p>
                      <button
                        onClick={() => onViewProfile && onViewProfile(user)}
                        className="text-xs font-bold text-amber-700 hover:text-amber-900 underline cursor-pointer">
                        Open Full Schedule Page →
                      </button>
                    </div>

                    <div className="space-y-2">
                      {quickSchedule.map((block, i) => (
                        <div key={i} className={`flex items-center justify-between p-2.5 rounded-lg border text-xs font-semibold ${block.bg}`}>
                          <div className="flex items-center gap-2">
                            <span className="text-base">{block.emoji}</span>
                            <div>
                              <span className="font-bold mr-2 text-gray-900">{block.time}</span>
                              <span className="text-gray-800">{block.label}</span>
                            </div>
                          </div>
                          {block.duration && (
                            <span className="font-bold text-[11px] opacity-80 shrink-0 ml-2">{block.duration}</span>
                          )}
                        </div>
                      ))}
                    </div>
                  </div>
                )}

              </div>
            );
          })}
        </div>
      )}

    </div>
  );
}

function Detail({ label, value }) {
  return (
    <div className="bg-gray-50 border border-gray-200 rounded-xl p-2">
      <p className="text-[10px] font-extrabold text-gray-400 uppercase tracking-wider mb-0.5">{label}</p>
      <p className="font-bold text-xs text-gray-900 truncate">{value}</p>
    </div>
  );
}

// ── QUICK SCHEDULE GENERATOR FOR INLINE PREVIEW ──
function generateQuickSchedule(profile) {
  const wake = profile.wakeTime || profile.wake_time || "06:30";
  const end = profile.dayEndTime || profile.day_end_time || "21:30";
  const stage = profile.lifeStage || profile.life_stage;
  const q1 = profile.roleQ1 || profile.role_q1 || "";
  const q2 = profile.roleQ2 || profile.role_q2 || "";
  const medTime = profile.medicineTime || profile.medicine_time || "";
  const wStart = profile.workStart || profile.work_start || (stage === "Student" ? "08:30" : "09:00");
  const wEnd = profile.workEnd || profile.work_end || (stage === "Student" ? "15:30" : "17:00");
  const habit = profile.habit || "Daily Habit";

  let list = [];

  if (stage === "Student") {
    const studyStyle = q1 ? ` (${q1})` : "";
    const acadGoal = q2 ? ` — ${q2}` : "";
    list = [
      { time: wake, label: "Wake up & Morning Prep", emoji: "🌅", duration: "45 min", bg: "bg-yellow-50 text-amber-900 border-amber-200" },
      { time: wStart, label: `🏫 Classes${acadGoal}`, emoji: "📚", duration: `${wStart}–${wEnd}`, bg: "bg-blue-50 text-blue-900 border-blue-200" },
      { time: addH(wEnd, 1), label: `Self-Study & Revision${studyStyle}`, emoji: "🧠", duration: "2h", bg: "bg-purple-50 text-purple-900 border-purple-200" },
      { time: addH(wEnd, 3), label: "Exercise / Movement", emoji: "💪", duration: "45 min", bg: "bg-emerald-50 text-emerald-900 border-emerald-200" },
      { time: addH(wEnd, 5), label: `Habit block: ${habit}`, emoji: "✨", duration: "30 min", bg: "bg-amber-50 text-amber-900 border-amber-200" },
      { time: end, label: "Day ends — Sleep & Rest", emoji: "😴", duration: "", bg: "bg-gray-100 text-gray-700 border-gray-200" },
    ];
  } else if (stage === "Working Professional") {
    const model = q1 ? ` (${q1})` : "";
    const meet = q2 ? ` · Meetings: ${q2}` : "";
    list = [
      { time: wake, label: "Wake up & Morning Routine", emoji: "🌅", duration: "45 min", bg: "bg-yellow-50 text-amber-900 border-amber-200" },
      { time: wStart, label: `💼 Office Shift${model}${meet}`, emoji: "🏢", duration: `${wStart}–${wEnd}`, bg: "bg-blue-50 text-blue-900 border-blue-200" },
      { time: addH(wEnd, 1), label: "Exercise & Physical Wellness", emoji: "💪", duration: "45 min", bg: "bg-emerald-50 text-emerald-900 border-emerald-200" },
      { time: addH(wEnd, 2), label: `Top Priority Focus: ${profile.top_priority || profile.topPriority}`, emoji: "🎯", duration: "1h", bg: "bg-purple-50 text-purple-900 border-purple-200" },
      { time: addH(wEnd, 4), label: `Habit block: ${habit}`, emoji: "✨", duration: "30 min", bg: "bg-amber-50 text-amber-900 border-amber-200" },
      { time: end, label: "Day ends — Rest & Sleep", emoji: "😴", duration: "", bg: "bg-gray-100 text-gray-700 border-gray-200" },
    ];
  } else {
    list = [
      { time: wake, label: "Wake up & Routine", emoji: "🌅", duration: "45 min", bg: "bg-yellow-50 text-amber-900 border-amber-200" },
      { time: addH(wake, 1), label: "Focus Work / Activities Block", emoji: "💻", duration: "3h", bg: "bg-blue-50 text-blue-900 border-blue-200" },
      { time: addH(wake, 5), label: `Priority Focus: ${profile.top_priority || profile.topPriority}`, emoji: "🎯", duration: "1h", bg: "bg-purple-50 text-purple-900 border-purple-200" },
      { time: addH(wake, 7), label: "Exercise & Movement", emoji: "💪", duration: "45 min", bg: "bg-emerald-50 text-emerald-900 border-emerald-200" },
      { time: addH(wake, 9), label: `Habit block: ${habit}`, emoji: "✨", duration: "30 min", bg: "bg-amber-50 text-amber-900 border-amber-200" },
      { time: end, label: "Day ends — Night Rest", emoji: "😴", duration: "", bg: "bg-gray-100 text-gray-700 border-gray-200" },
    ];
  }

  if (medTime && medTime !== "None") {
    list.push({
      time: addH(wake, 1.5),
      label: `💊 Take Medicine (${medTime})`,
      emoji: "💊",
      duration: "15 min",
      bg: "bg-pink-50 text-pink-900 border-pink-200"
    });
  }

  list.sort((a, b) => String(a.time).localeCompare(String(b.time)));
  return list;
}

function addH(time, hours) {
  if (!time) return "08:00";
  const [h, m] = time.split(":").map(Number);
  const total = (h + hours) % 24;
  return `${String(total).padStart(2, "0")}:${String(m || 0).padStart(2, "0")}`;
}
