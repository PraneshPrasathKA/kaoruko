"use client";

import React, { useState } from "react";
import { useCalendar } from "../../hooks/useCalendar";
import {
  ChevronLeft, ChevronRight, Search, SlidersHorizontal,
  Sparkles, Calendar, Layers, CheckSquare, Plus, GitBranch
} from "lucide-react";

interface CalendarHeaderProps {
  onAddEventClick: () => void;
  onAddTaskClick: () => void;
  onAddProjectClick: () => void;
}

export default function CalendarHeader({
  onAddEventClick,
  onAddTaskClick,
  onAddProjectClick
}: CalendarHeaderProps) {
  const {
    currentDate,
    view,
    searchQuery,
    filters,
    setView,
    setSearchQuery,
    setFilters,
    navigateNext,
    navigatePrev,
    navigateToday,
    simulateGitHubCommit,
    googleAuthenticated,
    isSyncingCalendar,
    linkGoogleCalendar,
    syncGoogleCalendar,
    unlinkGoogleCalendar,
  } = useCalendar();

  const [showFiltersPanel, setShowFiltersPanel] = useState(false);
  const [gitRepo, setGitRepo] = useState("kaoruko-pa-core");
  const [gitMsg, setGitMsg] = useState("optimize memory grid algorithms");

  const formattedDate = () => {
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];
    const monthName = months[currentDate.getMonth()];
    const year = currentDate.getFullYear();

    if (view === "day") {
      return `${currentDate.getDate()} ${monthName} ${year}`;
    }
    if (view === "week") {
      const start = new Date(currentDate);
      start.setDate(currentDate.getDate() - currentDate.getDay());
      const end = new Date(start);
      end.setDate(start.getDate() + 6);

      const startMonth = months[start.getMonth()].slice(0, 3);
      const endMonth = months[end.getMonth()].slice(0, 3);

      return `${startMonth} ${start.getDate()} – ${endMonth} ${end.getDate()}, ${year}`;
    }
    return `${monthName} ${year}`;
  };

  const handleSimulateGit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!gitMsg.trim()) return;
    simulateGitHubCommit(gitRepo, gitMsg.trim());
    setGitMsg("");
  };

  return (
    <div className="flex flex-col gap-4 p-5 bg-[#070709] border-b border-[#1f1f23] select-none font-sans rounded-t-2xl">
      {/* Top row navigation & views */}
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        {/* Left Side: Today, Prev, Next, Active Date Display */}
        <div className="flex items-center gap-3">
          <div className="flex items-center gap-1 bg-black/60 border border-[#1f1f23] p-1 rounded-xl shadow-lg">
            <button
              onClick={navigatePrev}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all cursor-pointer"
            >
              <ChevronLeft className="h-4 w-4" />
            </button>
            <button
              onClick={navigateToday}
              className="px-3 py-1.5 rounded-lg text-xs font-bold text-neutral-300 hover:text-white hover:bg-neutral-800 transition-all uppercase tracking-wider cursor-pointer"
            >
              Today
            </button>
            <button
              onClick={navigateNext}
              className="p-1.5 rounded-lg text-neutral-400 hover:text-white hover:bg-neutral-800 transition-all cursor-pointer"
            >
              <ChevronRight className="h-4 w-4" />
            </button>
          </div>

          <h2 className="text-sm md:text-base font-black tracking-widest text-white uppercase ml-2 flex items-center gap-2">
            <Calendar className="h-4 w-4 text-[#10B981] animate-pulse" />
            <span>{formattedDate()}</span>
          </h2>
        </div>

        {/* View Selectors */}
        <div className="flex items-center gap-2 w-full md:w-auto">
          <div className="flex p-0.5 bg-black/80 rounded-xl border border-[#1f1f23] w-full md:w-auto">
            {(["month", "week", "day", "timeline"] as const).map((v) => {
              const active = view === v;
              return (
                <button
                  key={v}
                  onClick={() => setView(v)}
                  className={`flex-1 md:flex-initial px-4 py-2 rounded-lg text-[10px] font-black uppercase tracking-wider transition-all duration-300 cursor-pointer ${active
                    ? "bg-[#10B981]/15 border border-[#10B981]/30 text-[#10B981] shadow-lg shadow-[#10B981]/5"
                    : "text-neutral-500 hover:text-neutral-300 border border-transparent"
                    }`}
                >
                  {v === "timeline" ? "Gantt" : v}
                </button>
              );
            })}
          </div>

          {/* Google Calendar Connection Control Pill */}
          <div className="flex items-center gap-1 bg-black/60 border border-[#1f1f23] p-1 rounded-xl shadow-lg select-none">
            <button
              onClick={googleAuthenticated ? syncGoogleCalendar : linkGoogleCalendar}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-black uppercase tracking-wider transition-all cursor-pointer flex items-center gap-1.5 ${googleAuthenticated
                ? isSyncingCalendar
                  ? "bg-[#10B981]/15 text-[#10B981] animate-pulse"
                  : "text-neutral-300 hover:text-white"
                : "text-neutral-500 hover:text-neutral-300"
                }`}
              title={googleAuthenticated ? "Click to Sync Google Calendar" : "Click to Link Google Calendar"}
            >
              <span className={`h-1.5 w-1.5 rounded-full ${googleAuthenticated ? "bg-[#10B981] animate-pulse" : "bg-neutral-600"}`} />
              <span>{googleAuthenticated ? (isSyncingCalendar ? "Syncing..." : "Sync Google Cal") : "Link Google Cal"}</span>
            </button>
            
            {googleAuthenticated && (
              <button
                onClick={unlinkGoogleCalendar}
                className="px-2 py-1 rounded-md text-neutral-500 hover:text-red-400 hover:bg-red-950/20 transition-all cursor-pointer border border-transparent text-[8px] font-black uppercase tracking-wider"
                title="Unlink Google Calendar"
              >
                Disconnect
              </button>
            )}
          </div>

          <button
            onClick={() => setShowFiltersPanel(!showFiltersPanel)}
            className={`p-2 rounded-xl border transition-all cursor-pointer ${showFiltersPanel || filters.priority !== "all" || filters.status !== "all"
              ? "bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]"
              : "bg-black/60 border-[#1f1f23] text-neutral-400 hover:text-white hover:border-neutral-700"
              }`}
          >
            <SlidersHorizontal className="h-4 w-4" />
          </button>
        </div>
      </div>

      {/* Middle row: Search and Filter pills */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-3">
        {/* Search Bar */}
        <div className="relative flex-1">
          <Search className="absolute left-3.5 top-1/2 -translate-y-1/2 h-4 w-4 text-neutral-600" />
          <input
            type="text"
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events, tasks, projects instantly..."
            className="w-full pl-10 pr-4 py-2.5 bg-black/60 border border-[#1f1f23] rounded-xl text-xs text-white placeholder-neutral-600 focus:outline-none focus:border-[#10B981]/30 transition-all font-mono"
          />
        </div>

        {/* Quick Toggles & Creation Actions */}
        <div className="flex items-center gap-2 overflow-x-auto no-scrollbar shrink-0 py-1">
          <button
            onClick={() => setFilters(prev => ({ ...prev, showEvents: !prev.showEvents }))}
            className={`px-3 py-1.5 rounded-lg border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${filters.showEvents
              ? "bg-[#a78bfa]/10 border-[#a78bfa]/30 text-[#a78bfa]"
              : "bg-black/40 border-neutral-900 text-neutral-600"
              }`}
          >
            <Sparkles className="h-3 w-3" />
            <span>Events</span>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, showTasks: !prev.showTasks }))}
            className={`px-3 py-1.5 rounded-lg border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${filters.showTasks
              ? "bg-[#60a5fa]/10 border-[#60a5fa]/30 text-[#60a5fa]"
              : "bg-black/40 border-neutral-900 text-neutral-600"
              }`}
          >
            <CheckSquare className="h-3 w-3" />
            <span>Tasks</span>
          </button>

          <button
            onClick={() => setFilters(prev => ({ ...prev, showProjects: !prev.showProjects }))}
            className={`px-3 py-1.5 rounded-lg border text-[9px] font-bold uppercase tracking-wider flex items-center gap-1.5 cursor-pointer transition-all ${filters.showProjects
              ? "bg-[#10B981]/10 border-[#10B981]/30 text-[#10B981]"
              : "bg-black/40 border-neutral-900 text-neutral-600"
              }`}
          >
            <Layers className="h-3 w-3" />
            <span>Projects</span>
          </button>

          {/* Creation Shortcut Triggers */}
          <div className="h-4 w-px bg-[#1f1f23] mx-1" />

          <button
            onClick={onAddEventClick}
            className="px-3 py-1.5 rounded-lg border border-[#a78bfa]/30 bg-[#a78bfa]/10 text-[#a78bfa] text-[9px] font-bold uppercase tracking-wider hover:brightness-110 flex items-center gap-1 cursor-pointer transition-all"
          >
            <Plus className="h-3 w-3" /> Event
          </button>
          <button
            onClick={onAddTaskClick}
            className="px-3 py-1.5 rounded-lg border border-[#60a5fa]/30 bg-[#60a5fa]/10 text-[#60a5fa] text-[9px] font-bold uppercase tracking-wider hover:brightness-110 flex items-center gap-1 cursor-pointer transition-all"
          >
            <Plus className="h-3 w-3" /> Task
          </button>
          <button
            onClick={onAddProjectClick}
            className="px-3 py-1.5 rounded-lg border border-[#10B981]/30 bg-[#10B981]/10 text-[#10B981] text-[9px] font-bold uppercase tracking-wider hover:brightness-110 flex items-center gap-1 cursor-pointer transition-all"
          >
            <Plus className="h-3 w-3" /> Project
          </button>
        </div>
      </div>

      {/* Advanced Filter Panel dropdown */}
      {showFiltersPanel && (
        <div className="p-4 rounded-xl border border-[#1f1f23] bg-black/60 grid grid-cols-1 md:grid-cols-2 gap-4 animate-fadeIn font-mono text-[10px]">
          {/* Priority filter */}
          <div className="flex flex-col gap-1.5">
            <span className="uppercase text-neutral-500 font-bold tracking-wider">Priority Filter (Tasks)</span>
            <div className="flex gap-1 bg-black p-0.5 rounded-lg border border-neutral-900">
              {(["all", "low", "medium", "high"] as const).map((p) => (
                <button
                  key={p}
                  onClick={() => setFilters(prev => ({ ...prev, priority: p }))}
                  className={`flex-1 py-1 rounded text-[9px] font-bold uppercase tracking-wide transition-all cursor-pointer ${filters.priority === p ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                    }`}
                >
                  {p}
                </button>
              ))}
            </div>
          </div>

          {/* Status filter */}
          <div className="flex flex-col gap-1.5">
            <span className="uppercase text-neutral-500 font-bold tracking-wider">Status Filter (Projects)</span>
            <div className="flex gap-1 bg-black p-0.5 rounded-lg border border-neutral-900">
              {(["all", "planned", "active", "completed"] as const).map((s) => (
                <button
                  key={s}
                  onClick={() => setFilters(prev => ({ ...prev, status: s }))}
                  className={`flex-1 py-1 rounded text-[9px] font-bold uppercase tracking-wide transition-all cursor-pointer ${filters.status === s ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                    }`}
                >
                  {s}
                </button>
              ))}
            </div>
          </div>
        </div>
      )}

      {/* PA Future Integrations Demonstration (Simulated GitHub Feeder) */}
      <form onSubmit={handleSimulateGit} className="p-3 bg-[#0a0a0d] border border-neutral-900 rounded-xl flex flex-col md:flex-row items-center gap-3 font-mono text-[10px]">
        <div className="flex items-center gap-2 text-neutral-400 font-bold uppercase tracking-wider select-none">
          <GitBranch className="h-4 w-4 text-[#10B981] shrink-0" />
          <span>Kaoruko Developer Sync:</span>
        </div>
        <div className="flex-1 flex gap-2 w-full md:w-auto">
          <input
            type="text"
            value={gitRepo}
            onChange={(e) => setGitRepo(e.target.value)}
            placeholder="repo"
            className="w-1/3 bg-black/60 border border-neutral-900 rounded p-1.5 text-white"
            required
          />
          <input
            type="text"
            value={gitMsg}
            onChange={(e) => setGitMsg(e.target.value)}
            placeholder="Commit message (press Enter to sync onto schedule)"
            className="flex-1 bg-black/60 border border-neutral-900 rounded p-1.5 text-white"
            required
          />
        </div>
        <button
          type="submit"
          className="w-full md:w-auto px-4 py-1.5 rounded-lg border border-[#10B981]/30 bg-[#10B981]/15 text-[#10B981] hover:brightness-110 font-bold uppercase cursor-pointer"
        >
          Inject Commit
        </button>
      </form>
    </div>
  );
}
