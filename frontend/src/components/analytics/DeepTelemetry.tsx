"use client";

import React from "react";
import { Activity, TrendingUp, Calendar, Sparkles, Laptop, BookOpen } from "lucide-react";
import { SelectedColor, LogFilter } from "../types";

interface DeepTelemetryProps {
  selectedColor: SelectedColor;
  activities: any[];
  logFilter: LogFilter;
  setLogFilter: (f: LogFilter) => void;
}

export default function DeepTelemetry({ selectedColor, activities, logFilter, setLogFilter }: DeepTelemetryProps) {
  const filteredActivities = logFilter === "ALL"
    ? activities
    : activities.filter((act: any) => {
        const detail = (act.detail || "").toUpperCase();
        const project = (act.project || "").toUpperCase();
        if (logFilter === "PLANNER") return project.includes("PLANNER") || detail.includes("PLANNER");
        if (logFilter === "AI") return project.includes("KAORUKO") || project.includes("SPEECH") || detail.includes("CHAT");
        if (logFilter === "PHONE") return project.includes("PHONE") || project.includes("SAMSUNG") || project.includes("SPEECH");
        if (logFilter === "SYSTEM") return project.includes("FEATURE") || project.includes("TIMETABLE") || project.includes("TECH");
        return true;
      });

  return (
    <div className="flex flex-col gap-6 animate-slide-down z-10 relative">

      {/* Top Metrics Row */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        {[
          { label: "Weekly Coding Time", value: "28.4 Hrs", sub: "+12% vs last week", subColor: "text-emerald-400", icon: <Activity className="h-5 w-5 animate-pulse" /> },
          { label: "Git Commits Pushed", value: "24 Commits", sub: "Across 3 repositories", subColor: "text-[#c0bcf0]", icon: <TrendingUp className="h-5 w-5" />, valueColor: "text-cyan-400" },
          { label: "Study Progression", value: "7.2 Hrs", sub: "84% average watch", subColor: "text-emerald-400", icon: <Calendar className="h-5 w-5" /> },
          { label: "Productive Score", value: "82.5 pts", sub: "Elite Developer Horizon", subColor: "text-cyan-400", icon: <Sparkles className="h-5 w-5" />, valueColor: "text-[#c0bcf0]" },
        ].map((card, i) => (
          <div key={i} className="obsidian-card p-4 flex items-center justify-between">
            <div className="obsidian-card-accent" />
            <div>
              <span className="text-[10px] text-[#7c77a6] uppercase font-mono">{card.label}</span>
              <h4 className={`text-xl font-bold font-title mt-1 font-cyber ${card.valueColor || "text-white"}`}>{card.value}</h4>
              <span className={`text-[9px] font-medium ${card.subColor}`}>{card.sub}</span>
            </div>
            <div className="h-10 w-10 rounded-xl bg-neutral-900 border border-[#1f1f23] flex items-center justify-center text-neutral-300">
              {card.icon}
            </div>
          </div>
        ))}
      </div>

      {/* Middle Grid: SVG Chart + Heatmap */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* SVG Area Chart */}
        <div className="lg:col-span-2 obsidian-card p-6 flex flex-col gap-4">
          <div className="obsidian-card-accent" />
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
            <div>
              <h3 className="font-title text-sm font-bold uppercase tracking-wider text-white">Weekly Activity Timeline</h3>
              <p className="text-[10px] text-[#7c77a6] mt-0.5">Coding hours and Git contributions plotted</p>
            </div>
            <span className="text-[10px] font-mono accent-text bg-neutral-900 border border-[#1f1f23] px-2 py-0.5 rounded-lg">Direct Query Active</span>
          </div>
          <div className="w-full relative h-[250px] bg-black/35 rounded-xl border border-[#1f1f23] p-4 flex items-end">
            <svg className="w-full h-full" viewBox="0 0 500 200" preserveAspectRatio="none">
              <defs>
                <linearGradient id="areaGradient" x1="0" y1="0" x2="0" y2="1">
                  <stop offset="0%" stopColor={selectedColor.accent} stopOpacity="0.25" />
                  <stop offset="100%" stopColor={selectedColor.accent} stopOpacity="0" />
                </linearGradient>
              </defs>
              <line x1="0" y1="40" x2="500" y2="40" stroke="#1f1f23" strokeWidth="0.5" />
              <line x1="0" y1="80" x2="500" y2="80" stroke="#1f1f23" strokeWidth="0.5" />
              <line x1="0" y1="120" x2="500" y2="120" stroke="#1f1f23" strokeWidth="0.5" />
              <line x1="0" y1="160" x2="500" y2="160" stroke="#1f1f23" strokeWidth="0.5" />
              <path d="M 20,180 Q 80,120 140,140 T 260,70 T 380,90 T 480,40 L 480,180 L 20,180 Z" fill="url(#areaGradient)" />
              <path d="M 20,180 Q 80,120 140,140 T 260,70 T 380,90 T 480,40" fill="none" stroke={selectedColor.accent} strokeWidth="2" strokeLinecap="round" />
              <path d="M 20,160 Q 80,150 140,90 T 260,110 T 380,40 T 480,60" fill="none" stroke="#a1a1aa" strokeWidth="1" strokeDasharray="4 4" strokeLinecap="round" />
              <circle cx="140" cy="140" r="3.5" fill={selectedColor.accent} stroke="#08080a" strokeWidth="1.5" />
              <circle cx="260" cy="70" r="3.5" fill={selectedColor.accent} stroke="#08080a" strokeWidth="1.5" />
              <circle cx="380" cy="90" r="3.5" fill={selectedColor.accent} stroke="#08080a" strokeWidth="1.5" />
              <circle cx="480" cy="40" r="4" fill={selectedColor.accent} stroke="#08080a" strokeWidth="1.5" />
            </svg>
            <div className="absolute bottom-2 left-0 right-0 px-6 flex justify-between text-[8px] text-[#7c77a6] uppercase font-mono">
              {["Mon", "Tue", "Wed", "Thu", "Fri", "Sat", "Sun"].map((d) => <span key={d}>{d}</span>)}
            </div>
          </div>
        </div>

        {/* Focus Heatmap */}
        <div className="obsidian-card p-6 flex flex-col gap-4">
          <div className="obsidian-card-accent" />
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
            <div>
              <h3 className="font-title text-sm font-bold uppercase tracking-wider text-white">Developer Focus Heatmap</h3>
              <p className="text-[10px] text-[#7c77a6] mt-0.5">Focus intensities mapped by hour &amp; day</p>
            </div>
            <Activity className="h-4 w-4 text-neutral-400" />
          </div>
          <div className="flex flex-col gap-2.5">
            <div className="grid grid-cols-9 text-[8px] font-mono uppercase text-[#7c77a6] text-center border-b border-[#1f1f23] pb-1">
              {["Day", "08", "10", "12", "14", "16", "18", "20", "22"].map((h) => <span key={h}>{h}</span>)}
            </div>
            {[
              { day: "Mon", cells: [1, 2, 0, 4, 3, 2, 1, 0] },
              { day: "Tue", cells: [0, 1, 4, 2, 0, 1, 4, 3] },
              { day: "Wed", cells: [3, 4, 2, 0, 1, 2, 4, 4] },
              { day: "Thu", cells: [2, 0, 1, 4, 4, 3, 2, 1] },
              { day: "Fri", cells: [4, 3, 2, 1, 0, 4, 3, 2] },
              { day: "Sat", cells: [0, 0, 1, 2, 2, 1, 0, 0] },
              { day: "Sun", cells: [0, 1, 0, 2, 1, 0, 0, 0] },
            ].map((row, idx) => (
              <div key={idx} className="grid grid-cols-9 items-center text-center font-mono">
                <span className="text-[10px] font-bold text-[#c0bcf0]">{row.day}</span>
                {row.cells.map((intensity, cIdx) => (
                  <div
                    key={cIdx}
                    className={`h-5 w-5 rounded mx-auto border transition-all hover:scale-110 cursor-pointer ${
                      intensity === 4 ? "bg-neutral-800 border-neutral-700"
                        : intensity === 3 ? "bg-neutral-900 border-neutral-800"
                        : intensity === 2 ? "accent-bg-glow accent-border-glow border"
                        : intensity === 1 ? "bg-[#0c0c0e] border-[#1f1f23]"
                        : "bg-black/40 border-transparent"
                    }`}
                    title={`Focus score: ${intensity}/4`}
                  />
                ))}
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Bottom Row: Donut + YouTube */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Donut chart */}
        <div className="obsidian-card p-6 flex flex-col gap-4">
          <div className="obsidian-card-accent" />
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
            <div>
              <h3 className="font-title text-sm font-bold uppercase tracking-wider text-white">Application Allocation</h3>
              <p className="text-[10px] text-[#7c77a6] mt-0.5">Software share of active runtime</p>
            </div>
            <Laptop className="h-4 w-4 text-[#7c77a6]" />
          </div>
          <div className="flex items-center justify-around gap-4 h-[180px]">
            <div className="relative h-28 w-28 flex items-center justify-center">
              <svg className="h-full w-full transform -rotate-90" viewBox="0 0 36 36">
                <circle cx="18" cy="18" r="15.915" fill="none" stroke={selectedColor.accent} strokeWidth="3" strokeDasharray="45 55" strokeDashoffset="0" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#6366f1" strokeWidth="3" strokeDasharray="25 75" strokeDashoffset="-45" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f59e0b" strokeWidth="3" strokeDasharray="18 82" strokeDashoffset="-70" />
                <circle cx="18" cy="18" r="15.915" fill="none" stroke="#f43f5e" strokeWidth="3" strokeDasharray="12 88" strokeDashoffset="-88" />
              </svg>
              <div className="absolute h-20 w-20 rounded-full bg-[#08080a] flex flex-col items-center justify-center border border-[#1f1f23]">
                <span className="text-[8px] uppercase tracking-wider text-[#7c77a6]">Active</span>
                <span className="text-xs font-bold text-white font-mono mt-0.5">4 Apps</span>
              </div>
            </div>
            <div className="flex flex-col gap-2">
              {[
                { color: selectedColor.accent, label: "VS Code", pct: "45% (12.8 hrs)" },
                { color: "#6366f1", label: "Google Chrome", pct: "25% (7.1 hrs)" },
                { color: "#f59e0b", label: "Ollama AI", pct: "18% (5.1 hrs)" },
                { color: "#f43f5e", label: "Other Runtimes", pct: "12% (3.4 hrs)" },
              ].map((item, i) => (
                <div key={i} className="flex items-center gap-2">
                  <div className="h-2 w-2 rounded-full flex-shrink-0" style={{ backgroundColor: item.color }} />
                  <div className="flex flex-col">
                    <span className="text-[10px] font-bold text-white leading-none">{item.label}</span>
                    <span className="text-[9px] text-[#7c77a6] mt-0.5 font-mono">{item.pct}</span>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* YouTube learning */}
        <div className="lg:col-span-2 obsidian-card p-6 flex flex-col gap-4">
          <div className="obsidian-card-accent" />
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3">
            <div>
              <h3 className="font-title text-sm font-bold uppercase tracking-wider text-white">YouTube Learning Progress</h3>
              <p className="text-[10px] text-[#7c77a6] mt-0.5">Watched tech stats &amp; video progress logs</p>
            </div>
            <span className="text-[9px] font-mono accent-text bg-neutral-900 border border-[#1f1f23] px-2 py-0.5 rounded-lg">Study Mode Active</span>
          </div>
          <div className="flex flex-col gap-3 overflow-y-auto max-h-[180px] pr-1">
            {[
              { title: "Supabase Realtime Syncing in React", duration: "18 mins", channel: "ByteGrad", progress: 84, color: "from-emerald-500 to-teal-500" },
              { title: "Advanced DAX Modeling in Power BI", duration: "45 mins", channel: "Avi Singh - Power BI Pro", progress: 95, color: "from-amber-500 to-orange-500" },
              { title: "Getting Started with Ollama & Mistral 7B", duration: "12 mins", channel: "NetworkChuck", progress: 100, color: "from-indigo-500 to-purple-500" },
              { title: "Next.js 15 App Router Crash Course", duration: "120 mins", channel: "JavaScript Mastery", progress: 40, color: "from-rose-500 to-pink-500" },
            ].map((video, idx) => (
              <div key={idx} className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg flex flex-col gap-2">
                <div className="flex items-center justify-between">
                  <div className="flex flex-col min-w-0">
                    <span className="text-xs font-semibold text-white truncate">{video.title}</span>
                    <span className="text-[9px] text-[#7c77a6] truncate">{video.channel} • {video.duration}</span>
                  </div>
                  <span className="text-[10px] font-bold text-white font-mono">{video.progress}%</span>
                </div>
                <div className="w-full bg-[#0c0c0e] h-1 rounded-full overflow-hidden border border-[#1f1f23]">
                  <div className={`bg-gradient-to-r ${video.color} h-full rounded-full`} style={{ width: `${video.progress}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Telemetry Logs */}
      <div className="obsidian-card p-5 h-[230px] overflow-hidden flex flex-col">
        <div className="obsidian-card-accent" />
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 border-b border-[#1f1f23] pb-3 mb-3">
          <div className="flex items-center gap-2">
            <Activity className="h-4 w-4 text-mute animate-pulse" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Stdout Telemetry Logs</span>
          </div>
          <div className="flex items-center gap-1 font-mono text-[8px]">
            {(["ALL", "PLANNER", "AI", "PHONE", "SYSTEM"] as LogFilter[]).map((cat) => (
              <button
                key={cat}
                onClick={() => setLogFilter(cat)}
                className={`px-1.5 py-0.5 rounded border transition-all cursor-pointer ${logFilter === cat ? "btn-modern-active text-[8px]" : "btn-modern text-[8px] opacity-60"}`}
              >
                {cat}
              </button>
            ))}
          </div>
        </div>
        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-1.5 text-[9px] font-mono">
          {filteredActivities.map((act: any) => (
            <div key={act.id} className="leading-relaxed flex items-start gap-2">
              <span className="text-neutral-600 flex-shrink-0">[{act.time}]</span>
              <span className="font-bold uppercase flex-shrink-0 accent-text">{act.project} &gt;</span>
              <span className="text-[#f4f4f5] select-text">{act.detail}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
