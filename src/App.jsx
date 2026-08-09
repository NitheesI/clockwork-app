import { useState } from "react";
import OnboardingForm from "./components/OnboardingForm";
import ScheduleProfile from "./components/ScheduleProfile";
import AllProfiles from "./components/AllProfiles";

export default function App() {
  const [view, setView] = useState("form");   // form | profile | all
  const [profile, setProfile] = useState(null);
  const [editingProfile, setEditingProfile] = useState(null);

  function handleFormSubmit(data) {
    setProfile(data);
    setEditingProfile(null);
    setView("profile");
  }

  function handleReset() {
    setProfile(null);
    setEditingProfile(null);
    setView("form");
  }

  function handleEdit(prof) {
    setEditingProfile(prof);
    setView("form");
  }

  function handleViewProfile(prof) {
    setProfile(prof);
    setView("profile");
  }

  return (
    <div className="min-h-screen bg-gray-100 font-sans antialiased text-gray-900">

      {/* ── HEADER ── */}
      <header className="bg-orange-400 border-b-3 border-black px-6 py-4 flex items-center justify-between shadow-md sticky top-0 z-50">
        <h1
          onClick={handleReset}
          className="text-2xl sm:text-3xl font-black text-black tracking-tight cursor-pointer select-none">
          CLOCKWORK!
        </h1>
        <nav className="flex items-center gap-3">
          <button
            onClick={handleReset}
            className={`font-black text-sm px-4 py-2 rounded-xl border-2 border-black transition-all cursor-pointer ${view === "form" && !editingProfile
                ? "bg-black text-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
                : "bg-white text-black hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              }`}>
            New Schedule
          </button>
          <button
            onClick={() => setView("all")}
            className={`font-black text-sm px-4 py-2 rounded-xl border-2 border-black transition-all cursor-pointer ${view === "all"
                ? "bg-black text-white shadow-[2px_2px_0px_0px_rgba(255,255,255,1)]"
                : "bg-white text-black hover:bg-gray-50 shadow-[2px_2px_0px_0px_rgba(0,0,0,1)]"
              }`}>
            All Profiles
          </button>
        </nav>
      </header>

      {/* ── MAIN CONTAINER ── */}
      <main className="max-w-3xl mx-auto px-4 py-8 sm:py-10">
        {view === "form" && <OnboardingForm onSubmit={handleFormSubmit} editingProfile={editingProfile} />}
        {view === "profile" && <ScheduleProfile profile={profile} onReset={handleReset} onViewAll={() => setView("all")} onEdit={handleEdit} />}
        {view === "all" && <AllProfiles onNew={handleReset} onEdit={handleEdit} onViewProfile={handleViewProfile} />}
      </main>

    </div>
  );
}
