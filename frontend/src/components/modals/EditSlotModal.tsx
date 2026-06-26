"use client";

import React, { useState, useEffect } from "react";
import { X, Trash2, Save, Sparkles, Clock, Target } from "lucide-react";
import { TimetableSlot, SelectedColor } from "../types";

interface EditSlotModalProps {
  show: boolean;
  slot: TimetableSlot | null;
  selectedColor: SelectedColor;
  onClose: () => void;
  onSave: (updatedSlot: TimetableSlot) => void;
  onDelete: (id: string) => void;
}

// Helper to format date with weekday in brackets and year, e.g., "Jun 1, 2026 (Monday)"
function getFormattedDateWithDayAndYear(dateStr: string): string {
  if (!dateStr) return "";
  const d = new Date(dateStr + "T00:00:00"); // avoid timezone offset issues
  if (isNaN(d.getTime())) return "";
  const weekdays = ["Sunday", "Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday"];
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return `${months[d.getMonth()]} ${d.getDate()}, ${d.getFullYear()} (${weekdays[d.getDay()]})`;
}

export default function EditSlotModal({
  show,
  slot,
  selectedColor,
  onClose,
  onSave,
  onDelete,
}: EditSlotModalProps) {
  const [title, setTitle] = useState("");
  const [project, setProject] = useState("");
  const [time, setTime] = useState("");
  const [duration, setDuration] = useState(60);
  const [urgency, setUrgency] = useState<"high" | "medium" | "low">("medium");
  const [date, setDate] = useState("");
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");
  const [horizon, setHorizon] = useState<"day" | "week" | "month" | "year">("day");
  const [isPrimary, setIsPrimary] = useState(false);

  useEffect(() => {
    if (slot) {
      setTitle(slot.task_title);
      setProject(slot.project);
      setTime(slot.time);
      setDuration(slot.duration_minutes);
      setUrgency(slot.urgency);
      setDate(slot.date || new Date().toISOString().split("T")[0]);
      setStartDate(slot.start_date || slot.date || new Date().toISOString().split("T")[0]);
      setEndDate(slot.end_date || slot.date || new Date().toISOString().split("T")[0]);
      setHorizon(slot.horizon || "day");
      setIsPrimary(slot.status === "current" || slot.urgency === "high");
    }
  }, [slot, show]);

  if (!show || !slot) return null;

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    onSave({
      ...slot,
      task_title: title.trim(),
      project: project.trim(),
      time,
      duration_minutes: duration,
      urgency: isPrimary ? "high" : urgency,
      status: isPrimary ? "current" : "planned",
      date: horizon === "day" ? date : startDate,
      start_date: startDate,
      end_date: endDate,
      horizon,
    });
    onClose();
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/65 backdrop-blur-sm animate-fadeIn font-mono text-xs">
      <div
        className="w-full max-w-md bg-[#0c0c0e] border border-[#1f1f23] rounded-xl shadow-2xl relative overflow-hidden transition-all duration-300"
        style={{
          boxShadow: `0 8px 32px rgba(0, 0, 0, 0.8), 0 0 20px ${selectedColor.glow}`,
        }}
      >
        <div
          className="absolute top-0 left-0 right-0 h-1"
          style={{
            background: `linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent)`,
          }}
        />

        {/* Modal Header */}
        <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[#1f1f23]">
          <div className="flex items-center gap-2">
            <Sparkles className="h-4 w-4 animate-pulse" style={{ color: selectedColor.accent }} />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Edit Schedule Slot</h3>
          </div>
          <button
            onClick={onClose}
            className="text-neutral-500 hover:text-white transition-all cursor-pointer"
          >
            <X className="h-4 w-4" />
          </button>
        </div>

        {/* Modal Body */}
        <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4">
          <div className="flex flex-col gap-1.5">
            <label className="text-[9px] uppercase tracking-wider text-neutral-500">Task Title</label>
            <input
              type="text"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none focus:border-neutral-800 transition-all font-sans"
              required
            />
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] uppercase tracking-wider text-neutral-500">Project / Scope</label>
              <input
                type="text"
                value={project}
                onChange={(e) => setProject(e.target.value)}
                className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none focus:border-neutral-800 transition-all"
                required
              />
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] uppercase tracking-wider text-neutral-500">Planning Period</label>
              <select
                value={horizon}
                onChange={(e) => setHorizon(e.target.value as any)}
                className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
              >
                <option value="day">Day View</option>
                <option value="week">Week Plan</option>
                <option value="month">Month Goal</option>
                <option value="year">Year Strategic</option>
              </select>
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] uppercase tracking-wider text-neutral-500">
                {horizon === "day" ? "Start Time" : horizon === "week" ? "Target Weekday" : horizon === "month" ? "Week Target" : "Target Month"}
              </label>
              {horizon === "day" ? (
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                >
                  {["06:00 AM", "07:00 AM", "08:00 AM", "09:00 AM", "10:00 AM", "11:00 AM", "12:00 PM", "01:00 PM", "02:00 PM", "03:00 PM", "04:00 PM", "05:00 PM", "06:00 PM", "07:00 PM", "08:00 PM"].map((t) => (
                    <option key={t} value={t}>{t}</option>
                  ))}
                </select>
              ) : horizon === "week" ? (
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                >
                  {["Monday", "Tuesday", "Wednesday", "Thursday", "Friday", "Saturday", "Sunday"].map((d) => (
                    <option key={d} value={d}>{d}</option>
                  ))}
                </select>
              ) : horizon === "month" ? (
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                >
                  {["Week 1", "Week 2", "Week 3", "Week 4"].map((w) => (
                    <option key={w} value={w}>{w}</option>
                  ))}
                </select>
              ) : (
                <select
                  value={time}
                  onChange={(e) => setTime(e.target.value)}
                  className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                >
                  {["January", "February", "March", "April", "May", "June", "July", "August", "September", "October", "November", "December"].map((m) => (
                    <option key={m} value={m}>{m}</option>
                  ))}
                </select>
              )}
            </div>

            <div className="flex flex-col gap-1.5">
              <label className="text-[9px] uppercase tracking-wider text-neutral-500">Duration (Minutes)</label>
              <input
                type="number"
                min="10"
                max="1440"
                value={duration}
                onChange={(e) => setDuration(parseInt(e.target.value) || 10)}
                className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                required
              />
            </div>
          </div>

          <div className="grid grid-cols-2 gap-4">
            {horizon === "day" ? (
              <div className="flex flex-col gap-1.5 col-span-2 sm:col-span-1">
                <label className="text-[9px] uppercase tracking-wider text-neutral-500">Scheduled Date</label>
                <input
                  type="date"
                  value={date}
                  onChange={(e) => setDate(e.target.value)}
                  className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                  required
                />
                {date && (
                  <span className="text-[10px] font-mono text-neutral-400 mt-1 block leading-normal">
                    Selected: <strong style={{ color: selectedColor.accent }}>{getFormattedDateWithDayAndYear(date)}</strong>
                  </span>
                )}
              </div>
            ) : (
              <>
                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="text-[9px] uppercase tracking-wider text-neutral-500">Start Date</label>
                  <input
                    type="date"
                    value={startDate}
                    onChange={(e) => setStartDate(e.target.value)}
                    className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                    required
                  />
                  {startDate && (
                    <span className="text-[10px] font-mono text-neutral-400 mt-1 block leading-normal">
                      Selected: <strong style={{ color: selectedColor.accent }}>{getFormattedDateWithDayAndYear(startDate)}</strong>
                    </span>
                  )}
                </div>
                <div className="flex flex-col gap-1.5 col-span-1">
                  <label className="text-[9px] uppercase tracking-wider text-neutral-500">End Date</label>
                  <input
                    type="date"
                    value={endDate}
                    onChange={(e) => setEndDate(e.target.value)}
                    className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none"
                    required
                  />
                  {endDate && (
                    <span className="text-[10px] font-mono text-neutral-400 mt-1 block leading-normal">
                      Selected: <strong style={{ color: selectedColor.accent }}>{getFormattedDateWithDayAndYear(endDate)}</strong>
                    </span>
                  )}
                </div>
              </>
            )}

            <div className={`flex flex-col gap-1.5 ${horizon === "day" ? "col-span-2 sm:col-span-1" : "col-span-2"}`}>
              <label className="text-[9px] uppercase tracking-wider text-neutral-500">Priority Level</label>
              <select
                value={urgency}
                disabled={isPrimary}
                onChange={(e) => setUrgency(e.target.value as any)}
                className="bg-[#08080a] border border-[#1f1f23] text-white p-2.5 rounded-lg text-[11px] focus:outline-none disabled:opacity-50"
              >
                <option value="low">🟢 Low Priority</option>
                <option value="medium">🟡 Medium Priority</option>
                <option value="high">🔴 High Priority</option>
              </select>
            </div>
          </div>

          {/* Primary Goal / Target Checkbox */}
          <div
            className="flex items-center gap-3 p-3 rounded-lg border transition-all mt-1"
            style={{
              backgroundColor: isPrimary ? `${selectedColor.glow}` : "rgba(255, 255, 255, 0.01)",
              borderColor: isPrimary ? `${selectedColor.accent}40` : "#1f1f23",
            }}
          >
            <input
              type="checkbox"
              id="primary_project_task"
              checked={isPrimary}
              onChange={(e) => {
                setIsPrimary(e.target.checked);
                if (e.target.checked) setUrgency("high");
              }}
              className="h-4 w-4 bg-[#08080a] border border-[#1f1f23] rounded focus:ring-0 cursor-pointer"
            />
            <div className="flex flex-col">
              <label
                htmlFor="primary_project_task"
                className="text-[10px] font-bold text-white uppercase tracking-wider cursor-pointer flex items-center gap-1.5"
              >
                <Target className="h-3 w-3" style={{ color: selectedColor.accent }} />
                Primary Project Task
              </label>
              <span className="text-[8px] text-neutral-500 leading-tight mt-0.5">
                Locks task placement. Overlapping lower priority tasks will shift or defer automatically.
              </span>
            </div>
          </div>

          {/* Modal Footer Actions */}
          <div className="flex gap-2.5 mt-4 border-t border-[#1f1f23] pt-4">
            <button
              type="button"
              onClick={() => {
                onDelete(slot.id);
                onClose();
              }}
              className="flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg border border-red-900/40 bg-red-950/10 text-red-400 font-bold hover:bg-red-950/25 hover:border-red-900 transition-all cursor-pointer"
            >
              <Trash2 className="h-3.5 w-3.5" />
              <span>Delete</span>
            </button>

            <button
              type="submit"
              className="flex-1 flex items-center justify-center gap-1.5 px-4 py-2.5 rounded-lg font-bold text-white transition-all cursor-pointer"
              style={{
                background: `linear-gradient(135deg, ${selectedColor.accent}35, ${selectedColor.accent}20)`,
                border: `1px solid ${selectedColor.accent}50`,
                boxShadow: `0 0 10px ${selectedColor.glow}`,
              }}
            >
              <Save className="h-3.5 w-3.5" style={{ color: selectedColor.accent }} />
              <span style={{ color: selectedColor.accent }}>Save Changes</span>
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
