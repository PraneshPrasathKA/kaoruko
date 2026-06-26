"use client";

import React, { useState, useEffect, useRef, useMemo } from "react";
import {
  Calendar, AlertCircle, Plus, Clock, X, ArrowRight,
  Activity, ChevronLeft, ChevronRight, Sparkles,
  RefreshCw, Zap, List, LayoutGrid, Trash2, CalendarDays,
  CheckCircle2, HelpCircle, AlarmClock,
} from "lucide-react";
import { TimetableSlot, SelectedColor, RescheduleProposal } from "../types";
import { timeToMinutes, minutesToTime } from "../../lib/scheduler";
import EditSlotModal from "../modals/EditSlotModal";

// ─── Props ────────────────────────────────────────────────────────────────────
interface TimetableBoardProps {
  timetable: TimetableSlot[];
  schedulerConflict: boolean;
  activeProposal: RescheduleProposal | null;
  selectedColor: SelectedColor;
  supabaseConnected: boolean;
  onAcceptProposal: () => void;
  onRejectProposal: () => void;
  onAddSlot: (slot: Omit<TimetableSlot, "id" | "status">) => void;
  onDeleteSlot?: (id: string) => void;
  onUpdateSlot?: (slot: TimetableSlot) => void;
  googleAuthenticated: boolean;
  isSyncingCalendar: boolean;
  onLinkCalendar: () => void;
  onSyncCalendar: () => void;
}

// ─── Internal types ───────────────────────────────────────────────────────────
interface DatedSlot extends TimetableSlot { isoDate: string; }
interface OpenSlot { startMins: number; endMins: number; label: string; durationMins: number; }
interface ConflictPair { winner: DatedSlot; loser: DatedSlot; reason: string; }

type PendingStatus = "pending" | "in-progress" | "done" | "dropped";
interface PendingTask {
  id: string;
  title: string;
  project: string;
  urgency: "high" | "medium" | "low";
  status: PendingStatus;
  addedAt: string; // ISO date
}

interface RoutineBlock {
  id: string;
  task_title: string;
  project: string;
  time: string;
  duration_minutes: number;
  urgency: "high" | "medium" | "low";
}

// ─── Constants ────────────────────────────────────────────────────────────────
const PRIORITY_RANK: Record<string, number> = { current: 4, high: 3, medium: 2, low: 1 };
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const MONTHS = ["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"];

const URGENCY_BG: Record<string, string> = { high: "rgba(239,68,68,0.15)", medium: "rgba(245,158,11,0.10)", low: "rgba(16,185,129,0.08)" };
const URGENCY_BORDER: Record<string, string> = { high: "rgba(239,68,68,0.40)", medium: "rgba(245,158,11,0.25)", low: "rgba(16,185,129,0.25)" };
const URGENCY_ACCENT: Record<string, string> = { high: "#f87171", medium: "#fbbf24", low: "#34d399" };

const PENDING_STATUS_META: Record<PendingStatus, { label: string; color: string; icon: React.ReactNode }> = {
  pending: { label: "Pending", color: "#71717a", icon: <HelpCircle className="h-3 w-3" /> },
  "in-progress": { label: "In Progress", color: "#fbbf24", icon: <AlarmClock className="h-3 w-3" /> },
  done: { label: "Done", color: "#34d399", icon: <CheckCircle2 className="h-3 w-3" /> },
  dropped: { label: "Dropped", color: "#f87171", icon: <X className="h-3 w-3" /> },
};

const WORK_START = 6 * 60;
const WORK_END = 22 * 60;

const DEFAULT_ROUTINE_BLOCKS: RoutineBlock[] = [
  { id: "r-sleep-1", task_title: "Sleep & Recovery", project: "health", time: "12:00 AM", duration_minutes: 420, urgency: "high" },
  { id: "r-ritual", task_title: "Morning Routine", project: "ritual", time: "07:00 AM", duration_minutes: 90, urgency: "medium" },
  { id: "r-deepwork", task_title: "Deep Work (Core)", project: "core work", time: "09:00 AM", duration_minutes: 180, urgency: "high" },
  { id: "r-lunch", task_title: "Lunch & Rest", project: "rest", time: "12:00 PM", duration_minutes: 60, urgency: "low" },
  { id: "r-focus", task_title: "Focus Work", project: "work", time: "02:00 PM", duration_minutes: 180, urgency: "medium" },
  { id: "r-gym", task_title: "Exercise / Gym", project: "health", time: "06:00 PM", duration_minutes: 90, urgency: "medium" },
  { id: "r-dinner", task_title: "Dinner Break", project: "social", time: "07:30 PM", duration_minutes: 60, urgency: "low" },
  { id: "r-sleep-2", task_title: "Wind Down", project: "health", time: "10:30 PM", duration_minutes: 90, urgency: "high" },
];

// ─── Date helpers ─────────────────────────────────────────────────────────────
function toISO(d: Date): string {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}
function fromISO(s: string): Date { const [y, m, d] = s.split("-").map(Number); return new Date(y, m - 1, d); }
function wkStart(d: Date): Date { const s = new Date(d); s.setHours(0, 0, 0, 0); s.setDate(s.getDate() - s.getDay()); return s; }
function addDays(d: Date, n: number): Date { const r = new Date(d); r.setDate(r.getDate() + n); return r; }
function sameDay(a: Date, b: Date): boolean { return a.getFullYear() === b.getFullYear() && a.getMonth() === b.getMonth() && a.getDate() === b.getDate(); }

function calendarWeeks(year: number, month: number): Date[][] {
  const first = new Date(year, month, 1), start = wkStart(first); const weeks: Date[][] = [];
  let cur = new Date(start);
  for (let w = 0; w < 6; w++) {
    const week: Date[] = [];
    for (let d = 0; d < 7; d++) { week.push(new Date(cur)); cur.setDate(cur.getDate() + 1); }
    weeks.push(week);
    if (cur.getMonth() > month && cur.getDate() > 7) break;
  }
  return weeks;
}

function resolveSlotDate(slot: TimetableSlot, navDate: Date): string {
  if ((slot.horizon ?? "day") === "month") {
    const weekNum = parseInt(slot.time.replace("Week ", ""), 10) || 1;
    return toISO(addDays(wkStart(new Date(navDate.getFullYear(), navDate.getMonth(), 1)), (weekNum - 1) * 7));
  }
  return toISO(navDate);
}

// ─── Conflict / open-slot logic ───────────────────────────────────────────────
function detectConflictPair(daySlots: DatedSlot[]): ConflictPair | null {
  const sorted = [...daySlots].sort((a, b) => {
    const pa = a.status === "current" ? PRIORITY_RANK.current : PRIORITY_RANK[a.urgency] ?? 1;
    const pb = b.status === "current" ? PRIORITY_RANK.current : PRIORITY_RANK[b.urgency] ?? 1;
    return pb - pa || timeToMinutes(a.time) - timeToMinutes(b.time);
  });
  for (let i = 0; i < sorted.length; i++) {
    const aS = timeToMinutes(sorted[i].time), aE = aS + sorted[i].duration_minutes;
    for (let j = i + 1; j < sorted.length; j++) {
      const bS = timeToMinutes(sorted[j].time), bE = bS + sorted[j].duration_minutes;
      if (bS < aE && aS < bE) {
        const aR = sorted[i].status === "current" ? PRIORITY_RANK.current : PRIORITY_RANK[sorted[i].urgency] ?? 1;
        const bR = sorted[j].status === "current" ? PRIORITY_RANK.current : PRIORITY_RANK[sorted[j].urgency] ?? 1;
        const [winner, loser] = aR >= bR ? [sorted[i], sorted[j]] : [sorted[j], sorted[i]];
        return { winner, loser, reason: `"${winner.task_title}" overlaps "${loser.task_title}"` };
      }
    }
  }
  return null;
}

function findOpenSlots(daySlots: DatedSlot[], durationMins: number, excludeSlotId?: string): OpenSlot[] {
  const busy = daySlots
    .filter(s => s.id !== excludeSlotId)
    .map(s => ({ start: timeToMinutes(s.time), end: timeToMinutes(s.time) + s.duration_minutes }))
    .filter(b => b.end > WORK_START && b.start < WORK_END)
    .sort((a, b) => a.start - b.start);
  const gaps: OpenSlot[] = [];
  let cursor = WORK_START;
  for (const b of busy) {
    const gS = Math.max(cursor, WORK_START), gE = Math.min(b.start, WORK_END);
    if (gE - gS >= durationMins) gaps.push({ startMins: gS, endMins: gE, label: `${minutesToTime(gS)} – ${minutesToTime(gE)}`, durationMins: gE - gS });
    cursor = Math.max(cursor, b.end);
  }
  if (WORK_END - cursor >= durationMins) gaps.push({ startMins: cursor, endMins: WORK_END, label: `${minutesToTime(cursor)} – ${minutesToTime(WORK_END)}`, durationMins: WORK_END - cursor });
  return gaps;
}

// ─── Component ────────────────────────────────────────────────────────────────
export default function TimetableBoard({
  timetable, schedulerConflict, activeProposal, selectedColor,
  supabaseConnected, onAcceptProposal, onRejectProposal,
  onAddSlot, onDeleteSlot, onUpdateSlot, googleAuthenticated, isSyncingCalendar,
  onLinkCalendar, onSyncCalendar,
}: TimetableBoardProps) {

  const [view, setView] = useState<"day" | "month">("day");
  const [listMode, setListMode] = useState(false); // calendar vs list sub-view
  const [navDate, setNavDate] = useState<Date>(new Date());
  const [now, setNow] = useState<Date | null>(null);
  const [showAddForm, setShowAddForm] = useState(false);
  const [newSlot, setNewSlot] = useState({
    task_title: "", project: "personal agent", duration_minutes: 60,
    time: "09:00 AM", urgency: "medium" as "high" | "medium" | "low",
  });
  const [selectedSlot, setSelectedSlot] = useState<TimetableSlot | null>(null);
  const [showEditModal, setShowEditModal] = useState(false);

  // ── Regular Routine Column states ───────────────────────────────────────────
  const [routineBlocks, setRoutineBlocks] = useState<RoutineBlock[]>(DEFAULT_ROUTINE_BLOCKS);
  const [addSlotType, setAddSlotType] = useState<"dynamic" | "routine">("dynamic");

  // ── Conflict state ──────────────────────────────────────────────────────────
  const [conflictPair, setConflictPair] = useState<ConflictPair | null>(null);
  const [openSlots, setOpenSlots] = useState<OpenSlot[]>([]);
  const [resolverOpen, setResolverOpen] = useState(false);

  // ── Pending Work Pool ───────────────────────────────────────────────────────
  const [poolOpen, setPoolOpen] = useState(false);
  const [pendingTasks, setPendingTasks] = useState<PendingTask[]>([]);
  const [newPending, setNewPending] = useState({ title: "", project: "", urgency: "medium" as "high" | "medium" | "low" });
  const [poolFilter, setPoolFilter] = useState<PendingStatus | "all">("all");

  const effectivePendingTasks = useMemo(() => {
    const timetablePending = timetable
      .filter(s => s.status === "pending")
      .map(s => ({
        id: s.id,
        title: s.task_title,
        project: s.project,
        urgency: s.urgency,
        status: "pending" as const,
        addedAt: s.date || toISO(new Date()),
      }));
    const combined = [...timetablePending, ...pendingTasks];
    const seen = new Set();
    return combined.filter(t => {
      if (seen.has(t.id)) return false;
      seen.add(t.id);
      return true;
    });
  }, [timetable, pendingTasks]);

  const scrollRef = useRef<HTMLDivElement>(null);
  const pxPerMin = 1.0;
  const hours = Array.from({ length: 25 }, (_, i) => ({ label: minutesToTime(i * 60), mins: i * 60 }));

  // Clock
  useEffect(() => {
    const d = new Date(); setNow(d); setNavDate(d);
    const iv = setInterval(() => setNow(new Date()), 30_000);
    return () => clearInterval(iv);
  }, []);

  // Load routine blocks on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem("kaoruko_routine_blocks");
      if (cached) {
        setRoutineBlocks(JSON.parse(cached));
      }
    } catch (e) {
      console.warn("Error loading routine blocks:", e);
    }
  }, []);

  const saveRoutineBlocks = (updated: RoutineBlock[]) => {
    setRoutineBlocks(updated);
    try {
      localStorage.setItem("kaoruko_routine_blocks", JSON.stringify(updated));
    } catch (e) {
      console.warn("Error saving routine blocks:", e);
    }
  };

  // Scroll to active hour on mount
  useEffect(() => {
    if (view === "day" && scrollRef.current) {
      const currentHour = new Date().getHours();
      const scrollPos = Math.max(0, (currentHour * 60 - 60) * pxPerMin);
      scrollRef.current.scrollTop = scrollPos;
    }
  }, [view]);

  // Format daily slots
  const navDateStr = toISO(navDate);
  const daySlots: DatedSlot[] = useMemo(() => {
    return timetable
      .filter(s => s.horizon === "day" && (s.date === navDateStr || !s.date))
      .map(s => ({ ...s, isoDate: s.date || navDateStr }));
  }, [timetable, navDateStr]);

  // Local conflict check for display
  useEffect(() => {
    const p = detectConflictPair(daySlots);
    setConflictPair(p);
    if (p) {
      const gaps = findOpenSlots(daySlots, p.loser.duration_minutes, p.loser.id);
      setOpenSlots(gaps);
    } else {
      setOpenSlots([]);
    }
  }, [daySlots]);

  const navLabel = useMemo(() => {
    if (view === "day") {
      const wName = DAYS_SHORT[navDate.getDay()];
      const mName = MONTHS[navDate.getMonth()];
      return `${wName}, ${mName} ${navDate.getDate()} (${daySlots.length} Scheduled)`;
    }
    return `${MONTHS[navDate.getMonth()]} ${navDate.getFullYear()}`;
  }, [view, navDate, daySlots]);

  const handlePrev = () => {
    setNavDate(prev => view === "day" ? addDays(prev, -1) : new Date(prev.getFullYear(), prev.getMonth() - 1, 1));
  };
  const handleNext = () => {
    setNavDate(prev => view === "day" ? addDays(prev, 1) : new Date(prev.getFullYear(), prev.getMonth() + 1, 1));
  };
  const handleToday = () => setNavDate(new Date());

  const handleAdd = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSlot.task_title.trim()) return;

    if (addSlotType === "routine") {
      const newBlock: RoutineBlock = {
        id: "r-" + Date.now(),
        task_title: newSlot.task_title.trim(),
        project: newSlot.project.trim() || "routine",
        time: newSlot.time,
        duration_minutes: newSlot.duration_minutes,
        urgency: newSlot.urgency,
      };
      const updated = [...routineBlocks, newBlock];
      saveRoutineBlocks(updated);
    } else {
      onAddSlot({
        ...newSlot,
        date: navDateStr,
        horizon: "day",
      });
    }

    setNewSlot(prev => ({ ...prev, task_title: "" }));
    setShowAddForm(false);
  };

  const handleAddPending = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newPending.title.trim()) return;
    const newTask: PendingTask = {
      id: "p-" + Date.now(),
      title: newPending.title,
      project: newPending.project || "general",
      urgency: newPending.urgency,
      status: "pending",
      addedAt: toISO(new Date()),
    };
    setPendingTasks(prev => [newTask, ...prev]);
    setNewPending({ title: "", project: "", urgency: "medium" });
  };

  const deletePendingTask = (id: string) => {
    if (id.startsWith("p-")) {
      setPendingTasks(prev => prev.filter(t => t.id !== id));
    } else if (onDeleteSlot) {
      onDeleteSlot(id);
    }
  };

  const clearAllPending = () => {
    // 1. Delete all timetable tasks marked as "pending" from storage/endpoints
    const timetablePending = timetable.filter(s => s.status === "pending");
    for (const t of timetablePending) {
      if (onDeleteSlot) {
        onDeleteSlot(t.id);
      }
    }
    // 2. Clear out offline local tasks
    setPendingTasks([]);
  };

  const updatePendingTaskStatus = (id: string, newStatus: PendingStatus) => {
    if (id.startsWith("p-")) {
      setPendingTasks(prev => prev.map(t => t.id === id ? { ...t, status: newStatus } : t));
    } else {
      const slot = timetable.find(s => s.id === id);
      if (slot && onUpdateSlot) {
        if (newStatus === "done") {
          onUpdateSlot({ ...slot, status: "current" }); // map back or keep status
        } else if (newStatus === "dropped") {
          onDeleteSlot?.(id);
        }
      }
    }
  };

  return (
    <div className="obsidian-card w-full flex flex-col select-none relative animate-fadeIn" style={{ borderColor: `${selectedColor.border}50` }}>
      <div className="obsidian-card-accent" />

      {/* Header bar */}
      <div className="p-4 border-b border-[#1f1f23] flex items-center justify-between gap-3 flex-wrap bg-[#08080a]/80 backdrop-blur-md rounded-t-2xl">
        <div className="flex items-center gap-2">
          <Calendar className="h-4.5 w-4.5" style={{ color: selectedColor.accent }} />
          <h2 className="text-sm font-bold uppercase tracking-wider text-white">Prism Timeline Cockpit</h2>
        </div>

        {/* View toggles */}
        <div className="flex items-center gap-2">
          <div className="flex p-0.5 bg-[#0e0e11] rounded-lg border border-[#1f1f23]">
            <button onClick={() => { setView("day"); setListMode(false); }} className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold cursor-pointer transition-all duration-300 ${view === "day" && !listMode ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}>Day</button>
            <button onClick={() => { setView("month"); setListMode(false); }} className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold cursor-pointer transition-all duration-300 ${view === "month" && !listMode ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}>Month</button>
            <button onClick={() => setListMode(true)} className={`px-2.5 py-1 rounded-md text-[10px] uppercase font-bold cursor-pointer transition-all duration-300 ${listMode ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"}`}><List className="h-3 w-3 inline mr-1" />Backlog</button>
          </div>

          <button onClick={() => setPoolOpen(!poolOpen)} className={`px-3 py-1.5 rounded-lg border text-[10px] font-mono cursor-pointer transition-all duration-300 flex items-center gap-1.5 ${poolOpen ? "border-amber-900 bg-amber-950/20 text-amber-400" : "bg-[#0b0b0d] border-[#1f1f23] text-neutral-400 hover:border-neutral-800 hover:text-white"}`}>
            <span>Backlog Work Pool</span>
            <span className="bg-amber-900/40 text-amber-300 rounded-full px-1.5 text-[9px] font-bold">{effectivePendingTasks.length}</span>
          </button>

          {/* Sync Button */}
          {googleAuthenticated ? (
            <button onClick={onSyncCalendar} disabled={isSyncingCalendar} className={`px-3 py-1.5 rounded-lg border text-[10px] font-mono cursor-pointer flex items-center gap-1.5 transition-all bg-emerald-950/20 border-emerald-900 text-emerald-400 hover:brightness-110`}>
              <RefreshCw className={`h-3 w-3 ${isSyncingCalendar ? "animate-spin" : ""}`} />
              <span>{isSyncingCalendar ? "Syncing..." : "Sync Live Cal"}</span>
            </button>
          ) : (
            <button onClick={onLinkCalendar} className="px-3 py-1.5 rounded-lg border text-[10px] font-mono cursor-pointer flex items-center gap-1.5 transition-all bg-amber-950/20 border-amber-900 text-amber-400 hover:brightness-110">
              <Zap className="h-3 w-3 animate-pulse" />
              <span>Pair Google Cal</span>
            </button>
          )}
        </div>
      </div>

      {/* Date navigation HUD */}
      {!listMode && (
        <div className="p-3 bg-[#0a0a0d] border-b border-[#1f1f23] flex items-center justify-between font-mono text-[11px]">
          <div className="flex items-center gap-1">
            <button onClick={handlePrev} className="p-1.5 btn-modern rounded-lg"><ChevronLeft className="h-3.5 w-3.5" /></button>
            <button onClick={handleToday} className="px-2.5 py-1 btn-modern rounded-lg uppercase text-[9px] font-bold">Today</button>
            <button onClick={handleNext} className="p-1.5 btn-modern rounded-lg"><ChevronRight className="h-3.5 w-3.5" /></button>
          </div>
          <span className="text-white text-xs font-bold uppercase tracking-wider">{navLabel}</span>
          <button onClick={() => setShowAddForm(!showAddForm)} className="px-3 py-1.5 rounded-lg text-[10px] font-bold cursor-pointer transition-all flex items-center gap-1"
            style={{ background: `linear-gradient(135deg,${selectedColor.accent}30,${selectedColor.accent}15)`, border: `1px solid ${selectedColor.accent}50`, color: selectedColor.accent }}>
            <Plus className="h-3 w-3" /> ADD
          </button>
        </div>
      )}

      {view === "day" && !listMode && (
        <div className="flex bg-[#070709] border-b border-[#1f1f23] py-1.5 px-4 font-mono text-[8px] font-bold text-neutral-500 uppercase tracking-widest select-none">
          <span className="w-16 pr-3 text-right">Time</span>
          <span className="w-[168px] pl-6 text-neutral-400">Regular Routine (All Days)</span>
          <span className="flex-1 pl-8 text-neutral-400">Dynamic Daily Timeline</span>
        </div>
      )}

      {/* Add slot form inline */}
      {showAddForm && !listMode && (
        <form onSubmit={handleAdd} className="mx-4 mt-3 p-4 rounded-xl border flex flex-col gap-3 font-mono text-[11px]" style={{ background: "#0a0a0d", borderColor: `${selectedColor.accent}30` }}>
          <div className="flex justify-between items-center">
            <span className="text-xs font-bold text-white flex items-center gap-1.5">
              <Sparkles className="h-3.5 w-3.5" style={{ color: selectedColor.accent }} /> New Scheduled Event
            </span>
            <button type="button" onClick={() => setShowAddForm(false)}><X className="h-4 w-4 text-neutral-600 hover:text-white" /></button>
          </div>
          <div className="grid grid-cols-2 gap-3">
            <div className="flex flex-col gap-1 col-span-2">
              <label className="text-[10px] text-neutral-500">Event Type</label>
              <div className="flex gap-2">
                <button
                  type="button"
                  onClick={() => setAddSlotType("dynamic")}
                  className={`flex-1 py-1.5 rounded-lg border text-[10px] uppercase font-bold cursor-pointer transition-all ${addSlotType === "dynamic" ? "bg-neutral-800 text-white border-neutral-700" : "bg-[#08080a] border-[#1f1f23] text-neutral-500 hover:text-neutral-300"}`}
                >
                  Dynamic Day Task
                </button>
                <button
                  type="button"
                  onClick={() => setAddSlotType("routine")}
                  className={`flex-1 py-1.5 rounded-lg border text-[10px] uppercase font-bold cursor-pointer transition-all ${addSlotType === "routine" ? "bg-neutral-800 text-white border-neutral-700" : "bg-[#08080a] border-[#1f1f23] text-neutral-500 hover:text-neutral-300"}`}
                >
                  Regular Routine Block (All Days)
                </button>
              </div>
            </div>
            <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
              <label className="text-[10px] text-neutral-500">Task Title</label>
              <input type="text" value={newSlot.task_title} onChange={e => setNewSlot({ ...newSlot, task_title: e.target.value })} placeholder="e.g. Code local watcher" className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded-lg text-[11px] focus:outline-none" />
            </div>
            <div className="flex flex-col gap-1 col-span-2 sm:col-span-1">
              <label className="text-[10px] text-neutral-500">Project / Scope</label>
              <input type="text" value={newSlot.project} onChange={e => setNewSlot({ ...newSlot, project: e.target.value })} className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded-lg text-[11px] focus:outline-none" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-neutral-500">Start Time</label>
              <input type="text" value={newSlot.time} onChange={e => setNewSlot({ ...newSlot, time: e.target.value })} placeholder="e.g. 09:00 AM" className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded-lg text-[11px] focus:outline-none" />
            </div>
            <div className="flex flex-col gap-1">
              <label className="text-[10px] text-neutral-500">Duration (mins)</label>
              <input type="number" value={newSlot.duration_minutes} onChange={e => setNewSlot({ ...newSlot, duration_minutes: parseInt(e.target.value) || 60 })} className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded-lg text-[11px] focus:outline-none" />
            </div>
          </div>
          <button type="submit" className="mt-2 w-full p-2.5 rounded-lg text-xs font-semibold cursor-pointer text-center text-white" style={{ background: `linear-gradient(135deg,${selectedColor.accent},${selectedColor.glow})` }}>
            Confirm Schedule Placement
          </button>
        </form>
      )}

      {/* Main View Area */}
      <div className="flex-1 min-h-[480px] flex flex-col relative overflow-hidden">
        {/* Pending pool modal panel */}
        {poolOpen && (
          <div className="absolute inset-0 bg-[#070709]/95 z-20 flex flex-col p-4 font-mono animate-fadeIn border-t border-[#1f1f23]">
            <div className="flex justify-between items-center mb-3">
              <span className="text-xs font-bold text-white uppercase tracking-wider flex items-center gap-1.5">
                <AlertCircle className="h-4 w-4 text-amber-500 animate-pulse" /> Pending Work Pool Backlog
              </span>
              <div className="flex items-center gap-2">
                <button onClick={clearAllPending} className="px-2.5 py-1 bg-red-950/20 border border-red-900/40 hover:bg-red-950/40 text-red-400 rounded-lg text-[9px] flex items-center gap-1 transition-all">
                  <Trash2 className="h-3 w-3" /> Clear All
                </button>
                <button onClick={() => setPoolOpen(false)} className="p-1 text-neutral-500 hover:text-white"><X className="h-4 w-4" /></button>
              </div>
            </div>

            <p className="text-[10px] text-neutral-400 leading-relaxed mb-4">
              Tasks deferred past 22:00 PM or conflicts with primary goals accumulate in this pending pool. Complete or re-integrate them back into availability blocks.
            </p>

            <form onSubmit={handleAddPending} className="flex gap-2 mb-4 shrink-0">
              <input type="text" value={newPending.title} onChange={e => setNewPending({ ...newPending, title: e.target.value })} placeholder="Add custom pending objective..." className="flex-1 bg-[#0a0a0d] border border-[#1f1f23] text-white p-2 rounded-lg text-[11px] focus:outline-none" />
              <button type="submit" className="px-3 bg-neutral-900 border border-[#1f1f23] hover:border-neutral-700 text-white rounded-lg text-xs font-bold"><Plus className="h-3.5 w-3.5" /></button>
            </form>

            <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2">
              {effectivePendingTasks.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-center p-8 border border-dashed border-[#1f1f23] rounded-xl text-neutral-600">
                  <CheckCircle2 className="h-8 w-8 mb-2 text-neutral-700" />
                  <span className="text-[11px]">No pending backlogs detected. Pure harmony!</span>
                </div>
              ) : (
                effectivePendingTasks.map((t) => (
                  <div key={t.id} className="p-3 bg-[#0a0a0d] border border-[#1f1f23] rounded-xl flex items-center justify-between gap-3 text-[11px] hover:border-neutral-800 transition-all">
                    <div className="flex flex-col gap-1">
                      <span className="font-bold text-white leading-tight">{t.title}</span>
                      <div className="flex items-center gap-2 text-[9px]">
                        <span className="text-[#7c77a6] uppercase font-semibold">{t.project}</span>
                        <span className="text-neutral-500">•</span>
                        <span className="text-neutral-500 uppercase font-semibold">{t.urgency}</span>
                      </div>
                    </div>

                    <div className="flex items-center gap-2">
                      <button onClick={() => updatePendingTaskStatus(t.id, "done")} className="p-1.5 rounded bg-emerald-950/20 border border-emerald-900 text-emerald-400 hover:bg-emerald-950/50" title="Mark Done"><CheckCircle2 className="h-3.5 w-3.5" /></button>
                      <button onClick={() => deletePendingTask(t.id)} className="p-1.5 rounded bg-red-950/20 border border-red-900 text-red-400 hover:bg-red-950/50" title="Drop Backlog"><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </div>
        )}

        {/* ─── Active Proposals clash banner ─── */}
        {schedulerConflict && activeProposal && (
          <div className="m-4 p-4 rounded-xl border border-amber-900/50 bg-amber-950/10 font-mono text-[11px] relative overflow-hidden shrink-0 animate-fadeIn">
            <div className="flex items-start gap-3">
              <AlertCircle className="h-4.5 w-4.5 text-amber-500 shrink-0 mt-0.5 animate-pulse" />
              <div className="flex-1 flex flex-col gap-2">
                <span className="font-bold text-amber-200 uppercase tracking-wide">Clash Warning: Boundary Overlaps</span>
                <span className="text-neutral-300 text-[10px] leading-relaxed">{activeProposal.conflictReason}</span>

                <div className="my-2 border-t border-[#1f1f23] pt-2 flex flex-col gap-1 text-[10px]">
                  {activeProposal.affectedSlots.map(s => (
                    <div key={s.slotId} className="flex items-center gap-2 text-neutral-400">
                      <span className="text-amber-400 font-bold">{s.proposedTime}</span>
                      <span>←</span>
                      <span className="line-through">{s.originalTime}</span>
                      <span className="text-white font-bold">{s.taskTitle}</span>
                      <span className="text-neutral-600 font-mono">({s.shiftMinutes > 0 ? `+${s.shiftMinutes}m` : `${s.shiftMinutes}m`})</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>
            <div className="flex justify-end gap-2 mt-3">
              <button onClick={onRejectProposal} className="px-3 py-1.5 rounded-lg text-[10px] font-mono border cursor-pointer hover:brightness-110" style={{ background: "#0a0a0d", borderColor: "#27272a", color: "#71717a" }}>Reject</button>
              <button onClick={onAcceptProposal} className="px-3 py-1.5 rounded-lg text-[10px] font-mono cursor-pointer hover:brightness-110"
                style={{ background: `linear-gradient(135deg,${selectedColor.accent}30,${selectedColor.accent}15)`, border: `1px solid ${selectedColor.accent}50`, color: selectedColor.accent }}>
                ✓ Approve & Shift
              </button>
            </div>
          </div>
        )}

        {/* ─── List Mode (All items Backlog) ─── */}
        {listMode ? (
          <div className="flex-1 p-4 overflow-y-auto flex flex-col gap-3 font-mono">
            {timetable.length === 0 ? (
              <div className="h-full flex flex-col items-center justify-center text-center p-8 text-neutral-600">
                <AlertCircle className="h-8 w-8 mb-2 text-neutral-700" />
                <span className="text-xs">Timeline holds no active blocks. Go ahead and add some!</span>
              </div>
            ) : (
              timetable.map(s => (
                <div key={s.id} onDoubleClick={() => { setSelectedSlot(s); setShowEditModal(true); }} className="p-3 bg-[#0a0a0d] border border-[#1f1f23] rounded-xl flex items-center justify-between gap-3 text-[11px] cursor-pointer hover:border-neutral-800 transition-all">
                  <div className="flex flex-col gap-1">
                    <div className="flex items-center gap-2">
                      <span className="font-bold text-white">{s.task_title}</span>
                      <span className="text-[9px] px-1.5 py-0.2 rounded border uppercase font-mono" style={{ background: URGENCY_BG[s.urgency], borderColor: URGENCY_BORDER[s.urgency], color: URGENCY_ACCENT[s.urgency] }}>{s.urgency}</span>
                    </div>
                    <div className="flex items-center gap-2 text-[9px] text-neutral-500">
                      <span className="text-[#7c77a6] uppercase font-bold">{s.project}</span>
                      <span>•</span>
                      <span>{s.time}</span>
                      <span>•</span>
                      <span>{s.duration_minutes} mins</span>
                      {s.date && (
                        <>
                          <span>•</span>
                          <span>{s.date}</span>
                        </>
                      )}
                    </div>
                  </div>
                  <button onClick={() => { if (onDeleteSlot) onDeleteSlot(s.id); }} className="p-2 rounded bg-red-950/20 border border-red-900/30 text-red-400 hover:bg-red-950/50 transition-all cursor-pointer"><Trash2 className="h-3.5 w-3.5" /></button>
                </div>
              ))
            )}
          </div>
        ) : view === "day" ? (
          /* ─── Day Timeline view ─── */
          <div ref={scrollRef} className="flex-1 overflow-y-auto pr-1 relative" style={{ height: "480px" }}>
            {/* Column Dividers */}
            <div className="absolute left-20 top-0 bottom-0 w-px bg-[#1f1f23]/60" />
            <div className="absolute left-[256px] top-0 bottom-0 w-px bg-[#1f1f23]/40 border-dashed" style={{ borderWidth: "0 0 0 1px" }} />

            {/* Current time marker line */}
            {now && sameDay(navDate, new Date()) && (
              <div className="absolute left-0 right-0 z-10 flex items-center pointer-events-none"
                style={{ top: `${(now.getHours() * 60 + now.getMinutes()) * pxPerMin}px` }}>
                <span className="bg-red-500 text-white text-[8px] font-bold font-mono px-1 rounded shadow-lg shrink-0 w-[74px] text-center select-none" style={{ marginLeft: "2px" }}>
                  {now.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" })}
                </span>
                <div className="h-px bg-red-500 flex-1 relative">
                  <div className="absolute -left-1 -top-1 w-2.5 h-2.5 bg-red-500 rounded-full border border-black shadow" />
                </div>
              </div>
            )}

            {/* Time labels grid */}
            {hours.map(h => (
              <div key={h.mins} className="h-15 border-b border-[#1f1f23]/30 relative flex" style={{ height: `${60 * pxPerMin}px` }}>
                <span className="w-20 text-[10px] font-mono text-neutral-500 text-right select-none pr-3 pt-1">{h.label}</span>
                <div className="flex-1 border-l border-[#1f1f23]/60 relative h-full bg-[#08080a]/10 hover:bg-[#0c0c0f]/10 transition-colors" />
              </div>
            ))}

            {/* Regular Routine slots overlay */}
            {routineBlocks.map(block => {
              const start = timeToMinutes(block.time);
              const top = start * pxPerMin;
              const height = block.duration_minutes * pxPerMin;

              return (
                <div key={block.id} onDoubleClick={() => {
                  const mappedSlot: TimetableSlot = {
                    id: block.id,
                    task_title: block.task_title,
                    project: block.project,
                    time: block.time,
                    duration_minutes: block.duration_minutes,
                    urgency: block.urgency,
                    status: block.urgency === "high" ? "current" : "planned",
                    horizon: "day",
                  };
                  setSelectedSlot(mappedSlot);
                  setShowEditModal(true);
                }}
                  className="absolute rounded-lg border p-2 flex flex-col justify-between font-mono text-[9.5px] shadow-md cursor-pointer hover:brightness-110 active:scale-[0.99] transition-all overflow-hidden bg-[#0c0c0f]/60 border-[#1f1f23] hover:border-neutral-800"
                  style={{
                    left: "88px",
                    width: "160px",
                    top: `${top}px`,
                    height: `${height}px`,
                  }}>
                  <div className="absolute left-0 top-0 bottom-0 w-0.5" style={{ background: URGENCY_ACCENT[block.urgency] || "#52525b" }} />
                  <div className="flex flex-col gap-0.5 leading-snug pl-1.5 h-full justify-between">
                    <span className="font-bold text-neutral-300 truncate">{block.task_title}</span>
                    <div className="flex items-center justify-between text-[8px] text-neutral-500 font-semibold mt-auto select-none">
                      <span className="uppercase tracking-wider text-neutral-600 truncate max-w-[70px]">{block.project}</span>
                      <span>{block.duration_minutes}m</span>
                    </div>
                  </div>
                </div>
              );
            })}

            {/* Daily task slots overlay */}
            {daySlots.map(s => {
              const start = timeToMinutes(s.time);
              const top = start * pxPerMin;
              const height = s.duration_minutes * pxPerMin;

              return (
                <div key={s.id} onDoubleClick={() => { setSelectedSlot(s); setShowEditModal(true); }}
                  className={`absolute rounded-xl border p-3 flex flex-col justify-between font-mono text-[11px] shadow-lg cursor-pointer hover:scale-[1.005] hover:brightness-110 active:scale-[0.99] transition-all overflow-hidden`}
                  style={{
                    left: "264px",
                    right: "16px",
                    top: `${top}px`,
                    height: `${height}px`,
                    background: URGENCY_BG[s.urgency] || "rgba(100,100,100,0.1)",
                    borderColor: s.status === "current" ? selectedColor.accent : URGENCY_BORDER[s.urgency] || "#1f1f23",
                  }}>

                  {/* Left priority border color */}
                  <div className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl" style={{ background: s.status === "current" ? selectedColor.accent : URGENCY_ACCENT[s.urgency] }} />

                  <div className="flex justify-between items-start leading-snug">
                    <span className="font-bold text-white leading-normal pr-4 line-clamp-2">{s.task_title}</span>
                    <span className="text-[9px] uppercase font-bold shrink-0 opacity-70">{s.time}</span>
                  </div>

                  <div className="flex items-center justify-between text-[9px] font-mono opacity-80 mt-1">
                    <span className="uppercase tracking-wider font-bold" style={{ color: s.status === "current" ? selectedColor.accent : URGENCY_ACCENT[s.urgency] }}>{s.project}</span>
                    <span className="text-neutral-500 font-semibold">{s.duration_minutes}m</span>
                  </div>
                </div>
              );
            })}
          </div>
        ) : (
          /* ─── Month Calendar view ─── */
          <div className="flex-1 p-3 flex flex-col font-mono text-[11px]">
            {/* Weekdays */}
            <div className="grid grid-cols-7 gap-1.5 text-center text-neutral-500 font-bold uppercase tracking-wider mb-2 select-none text-[9px]">
              {DAYS_SHORT.map(d => <div key={d}>{d}</div>)}
            </div>

            {/* Calendar Grid */}
            <div className="flex-1 grid grid-cols-7 grid-rows-5 gap-1.5">
              {calendarWeeks(navDate.getFullYear(), navDate.getMonth()).flatMap(w => w).map((date, idx) => {
                const isCurrentMonth = date.getMonth() === navDate.getMonth();
                const isToday = sameDay(date, new Date());
                const dateIso = toISO(date);

                // Filter slots mapping to this date
                const slotsForDay = timetable.filter(s => s.horizon === "day" && s.date === dateIso);

                return (
                  <div key={idx} onClick={() => { setNavDate(new Date(date)); setView("day"); }}
                    className={`min-h-16 p-1.5 rounded-xl border flex flex-col justify-between cursor-pointer transition-all hover:bg-[#0e0e12]/60 hover:scale-[1.02] ${isCurrentMonth ? "bg-[#08080b]/90 border-[#1f1f23]" : "bg-[#050507]/20 border-transparent opacity-20"
                      }`}
                    style={{ borderColor: isToday ? selectedColor.accent : undefined }}>

                    <div className="flex justify-between items-center text-[9px]">
                      <span className={`font-bold ${isToday ? "text-white" : ""}`}>{date.getDate()}</span>
                      {slotsForDay.length > 0 && (
                        <span className="h-2 w-2 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: selectedColor.accent }} />
                      )}
                    </div>

                    {/* Dot metrics / previews */}
                    <div className="flex flex-col gap-0.5 mt-1 overflow-hidden max-h-11">
                      {slotsForDay.slice(0, 2).map(s => (
                        <div key={s.id} className="text-[8px] truncate leading-snug px-1 py-0.2 rounded font-mono border uppercase tracking-wider"
                          style={{ background: URGENCY_BG[s.urgency], borderColor: URGENCY_BORDER[s.urgency], color: URGENCY_ACCENT[s.urgency] }}>
                          {s.task_title}
                        </div>
                      ))}
                      {slotsForDay.length > 2 && (
                        <span className="text-[7px] text-neutral-500 text-center font-bold font-mono">+{slotsForDay.length - 2} more</span>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        )}
      </div>

      {/* Edit Slot Modal dialog */}
      {showEditModal && selectedSlot && (
        <EditSlotModal
          slot={selectedSlot}
          show={showEditModal}
          onClose={() => { setSelectedSlot(null); setShowEditModal(false); }}
          onSave={(updated) => {
            if (updated.id.startsWith("r-")) {
              const updatedBlocks = routineBlocks.map(b => b.id === updated.id ? {
                id: updated.id,
                task_title: updated.task_title,
                project: updated.project,
                time: updated.time,
                duration_minutes: updated.duration_minutes,
                urgency: updated.urgency,
              } : b);
              saveRoutineBlocks(updatedBlocks);
            } else {
              if (onUpdateSlot) onUpdateSlot(updated);
            }
            setSelectedSlot(null);
            setShowEditModal(false);
          }}
          onDelete={(id) => {
            if (id.startsWith("r-")) {
              const updatedBlocks = routineBlocks.filter(b => b.id !== id);
              saveRoutineBlocks(updatedBlocks);
            } else {
              if (onDeleteSlot) onDeleteSlot(id);
            }
            setSelectedSlot(null);
            setShowEditModal(false);
          }}
          selectedColor={selectedColor}
        />
      )}
    </div>
  );
}
