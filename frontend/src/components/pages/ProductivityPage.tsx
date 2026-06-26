"use client";

import React, { useState } from "react";
import { CalendarProvider, useCalendarStore } from "../../store/calendarStore";
import { useCalendar } from "../../hooks/useCalendar";
import CalendarHeader from "../calendar/CalendarHeader";
import MonthView from "../calendar/MonthView";
import WeekView from "../calendar/WeekView";
import DayView from "../calendar/DayView";
import TimelineView from "../calendar/TimelineView";
import { Event } from "../../types/calendar/event";
import { Task } from "../../types/calendar/task";
import { Project } from "../../types/calendar/project";
import { 
  Sparkles, CheckSquare, 
  Trash2, X, Plus 
} from "lucide-react";
import { SelectedColor } from "../types";

interface ProductivityPageProps {
  selectedColor: SelectedColor;
}

function ProductivityPageInner({ selectedColor }: { selectedColor: SelectedColor }) {
  const {
    view,
    filteredEvents,
    filteredTasks,
    filteredProjects,
    addEvent,
    updateEvent,
    deleteEvent,
    addTask,
    updateTask,
    deleteTask,
    addProject,
    updateProject,
    deleteProject,
  } = useCalendar();

  // ─── Modal state managers ───────────────────────────────────────────────────
  const [modalType, setModalType] = useState<"event" | "task" | "project" | null>(null);
  const [editingItem, setEditingItem] = useState<{ type: "event" | "task" | "project"; payload: any } | null>(null);

  // Form Fields
  const [title, setTitle] = useState("");
  const [desc, setDesc] = useState("");
  
  // Event-specific
  const [start, setStart] = useState("");
  const [end, setEnd] = useState("");
  const [eventType, setEventType] = useState<"meeting" | "reminder" | "personal">("personal");
  const [color, setColor] = useState("#a78bfa");

  // Task-specific
  const [dueDate, setDueDate] = useState("");
  const [priority, setPriority] = useState<"low" | "medium" | "high">("medium");
  const [horizon, setHorizon] = useState<"day" | "week" | "month">("day");
  
  // Sidebar Horizon Selection Filter
  const [horizonFilter, setHorizonFilter] = useState<"day" | "week" | "month">("day");

  // Project-specific
  const [startDate, setStartDate] = useState("");
  const [endDate, setEndDate] = useState("");



  const resetForm = () => {
    setTitle("");
    setDesc("");
    setStart("");
    setEnd("");
    setEventType("personal");
    setColor("#a78bfa");
    setDueDate("");
    setPriority("medium");
    setHorizon("day");
    setStartDate("");
    setEndDate("");
    setModalType(null);
    setEditingItem(null);
  };

  const handleOpenCreate = (type: "event" | "task" | "project") => {
    resetForm();
    setModalType(type);
    
    // Set some natural default values
    const now = new Date();
    const formattedNow = now.toISOString().slice(0, 16); // YYYY-MM-DDTHH:MM
    const dateOnly = now.toISOString().slice(0, 10);     // YYYY-MM-DD
    
    if (type === "event") {
      setStart(formattedNow);
      const oneHourLater = new Date(now.getTime() + 60 * 60 * 1000);
      setEnd(oneHourLater.toISOString().slice(0, 16));
    } else if (type === "task") {
      setDueDate(formattedNow);
      setHorizon("day");
    } else if (type === "project") {
      setStartDate(dateOnly);
      const twoWeeksLater = new Date(now.getTime() + 14 * 24 * 60 * 60 * 1000);
      setEndDate(twoWeeksLater.toISOString().slice(0, 10));
      setColor(selectedColor.accent || "#10b981");
    }
  };

  const handleOpenEdit = (type: "event" | "task" | "project", item: any) => {
    resetForm();
    setEditingItem({ type, payload: item });
    setTitle(item.title);
    setDesc(item.description || "");

    if (type === "event") {
      setStart(new Date(item.start).toISOString().slice(0, 16));
      setEnd(new Date(item.end).toISOString().slice(0, 16));
      setEventType(item.type);
      setColor(item.color || "#a78bfa");
    } else if (type === "task") {
      setDueDate(new Date(item.dueDate).toISOString().slice(0, 16));
      setPriority(item.priority);
      setHorizon(item.horizon || "day");
    } else if (type === "project") {
      setStartDate(new Date(item.startDate).toISOString().slice(0, 10));
      setEndDate(new Date(item.endDate).toISOString().slice(0, 10));
      setColor(item.color);
    }
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim()) return;

    if (editingItem) {
      // Edit mode
      const { type, payload } = editingItem;
      if (type === "event") {
        updateEvent({
          ...payload,
          title: title.trim(),
          description: desc.trim() || undefined,
          start: new Date(start),
          end: new Date(end),
          type: eventType,
          color,
        });
      } else if (type === "task") {
        updateTask({
          ...payload,
          title: title.trim(),
          description: desc.trim() || undefined,
          dueDate: new Date(dueDate),
          priority,
          horizon,
        });
      } else if (type === "project") {
        updateProject({
          ...payload,
          title: title.trim(),
          description: desc.trim() || undefined,
          startDate: new Date(startDate + "T00:00:00"),
          endDate: new Date(endDate + "T23:59:59"),
          color,
        });
      }
    } else {
      // Create mode
      if (modalType === "event") {
        addEvent({
          title: title.trim(),
          description: desc.trim() || undefined,
          start: new Date(start),
          end: new Date(end),
          type: eventType,
          color,
        });
      } else if (modalType === "task") {
        addTask({
          title: title.trim(),
          description: desc.trim() || undefined,
          dueDate: new Date(dueDate),
          priority,
          horizon,
        });
      } else if (modalType === "project") {
        addProject({
          title: title.trim(),
          description: desc.trim() || undefined,
          startDate: new Date(startDate + "T00:00:00"),
          endDate: new Date(endDate + "T23:59:59"),
          color,
          status: "planned",
        });
      }
    }
    resetForm();
  };



  const handleDelete = () => {
    if (!editingItem) return;
    const { type, payload } = editingItem;
    if (type === "event") {
      deleteEvent(payload.id);
    } else if (type === "task") {
      deleteTask(payload.id);
    } else if (type === "project") {
      deleteProject(payload.id);
    }
    resetForm();
  };

  return (
    <div className="flex flex-col gap-6 animate-fadeIn select-none">
      
      {/* Sleek Page Heading Section */}
      <div className="flex flex-col gap-1 border-b border-[#1f1f23] pb-4">
        <div className="flex items-center gap-2">
          <span className="h-1.5 w-1.5 rounded-full bg-[#10b981] animate-pulse" style={{ backgroundColor: selectedColor.accent }} />
          <span className="text-[10px] font-black uppercase tracking-wider text-neutral-500 font-mono">Kaoruko Scheduling Environment</span>
        </div>
        <h2 className="text-xl font-black uppercase tracking-wider text-white">
          Unified Productivity & Availability Horizon
        </h2>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-[1fr_320px] gap-6 items-start">
      
      {/* Main timeline workspace cockpit card */}
      <div className="bg-[#070709] border border-[#1f1f23] rounded-2xl flex flex-col overflow-hidden shadow-2xl relative">
        <CalendarHeader
          onAddEventClick={() => handleOpenCreate("event")}
          onAddTaskClick={() => handleOpenCreate("task")}
          onAddProjectClick={() => handleOpenCreate("project")}
        />

        <div className="flex-1 flex flex-col min-h-[450px]">
          {view === "month" && (
            <MonthView
              onEventClick={(e) => handleOpenEdit("event", e)}
              onTaskClick={(t) => handleOpenEdit("task", t)}
              onProjectClick={(p) => handleOpenEdit("project", p)}
            />
          )}
          {view === "week" && (
            <WeekView
              onEventClick={(e) => handleOpenEdit("event", e)}
              onTaskClick={(t) => handleOpenEdit("task", t)}
              onProjectClick={(p) => handleOpenEdit("project", p)}
            />
          )}
          {view === "day" && (
            <DayView
              onEventClick={(e) => handleOpenEdit("event", e)}
              onTaskClick={(t) => handleOpenEdit("task", t)}
              onProjectClick={(p) => handleOpenEdit("project", p)}
            />
          )}
          {view === "timeline" && (
            <TimelineView
              onProjectClick={(p) => handleOpenEdit("project", p)}
            />
          )}
        </div>
      </div>

      {/* Right Column: Standalone Task Management Cockpit */}
      <div className="flex flex-col gap-6 shrink-0 lg:w-[320px]">
        <div className="bg-[#070709] border border-[#1f1f23] rounded-2xl p-5 flex flex-col gap-4 shadow-xl">
          <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3">
            <CheckSquare className="h-4 w-4 text-[#10B981]" />
            <span className="text-[10px] font-black uppercase tracking-wider text-white">
              Task Console Workspace
            </span>
          </div>

          {/* Horizon Select Filter Tabs */}
          <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0a0a0d] border border-[#1f1f23] mb-1">
            {(["day", "week", "month"] as const).map((tab) => {
              const active = horizonFilter === tab;
              return (
                <button
                  key={tab}
                  type="button"
                  onClick={() => setHorizonFilter(tab)}
                  className="flex-1 py-1 rounded-md text-[9px] font-mono uppercase tracking-wider cursor-pointer transition-all text-center font-bold"
                  style={{
                    background: active
                      ? `linear-gradient(135deg, ${selectedColor.accent}30, ${selectedColor.accent}15)`
                      : "transparent",
                    color: active ? selectedColor.accent : "#52525b",
                    border: active ? `1px solid ${selectedColor.accent}40` : "1px solid transparent",
                    boxShadow: active ? `0 0 10px ${selectedColor.glow}` : "none",
                  }}
                >
                  {tab}
                </button>
              );
            })}
          </div>

          {/* Grouped lists */}
          <div className="flex flex-col gap-4 overflow-y-auto no-scrollbar h-[260px] pr-1">
            {(() => {
              const group = horizonFilter;
              const list = filteredTasks.filter(t => (t.horizon || "day") === group);
              const groupTitle = group === "day" ? "📅 Day Tasks" : group === "week" ? "🗓️ Week Tasks" : "🗓️ Month Tasks";
              
              return (
                <div key={group} className="flex flex-col gap-1.5 animate-fadeIn">
                  <div className="text-[9px] font-black uppercase text-neutral-500 tracking-wider flex items-center justify-between px-1">
                    <span>{groupTitle}</span>
                    <span className="text-[8px] bg-neutral-900 border border-neutral-950 text-neutral-500 rounded-full px-1.5 font-mono">
                      {list.length}
                    </span>
                  </div>

                  <div className="flex flex-col gap-1.5">
                    {list.length === 0 ? (
                      <span className="text-[8px] font-bold text-neutral-600 uppercase italic text-center py-2 border border-dashed border-neutral-950 rounded-xl">
                        None active
                      </span>
                    ) : (
                      list.map((t) => {
                        const priorityColor = t.priority === "high" ? "#f43f5e" : t.priority === "medium" ? "#fbbf24" : "#10b981";
                        const isCompleted = t.completed;

                        return (
                          <div
                            key={t.id}
                            className={`p-2 bg-black/60 border border-neutral-900 rounded-xl hover:border-neutral-800 transition-all flex items-center justify-between gap-3 text-[10px] font-mono group relative ${
                              isCompleted ? "opacity-40" : ""
                            }`}
                          >
                            <div className="flex items-center gap-2 flex-1 truncate">
                              <button
                                type="button"
                                onClick={(e) => {
                                  e.stopPropagation();
                                  updateTask({ ...t, completed: !t.completed });
                                }}
                                className="cursor-pointer text-neutral-500 hover:text-white transition-all shrink-0 border border-transparent"
                              >
                                <span className="text-[10px] font-bold">
                                  {isCompleted ? "☑" : "☐"}
                                </span>
                              </button>
                              <span
                                onClick={() => handleOpenEdit("task", t)}
                                className={`truncate font-bold text-neutral-200 cursor-pointer hover:text-white transition-all ${
                                  isCompleted ? "line-through text-neutral-600" : ""
                                }`}
                              >
                                {t.title}
                              </span>
                            </div>

                            <div className="flex items-center gap-1.5 shrink-0 select-none">
                              <span
                                className="text-[7px] font-black uppercase px-1 rounded border leading-none"
                                style={{
                                  borderColor: `${priorityColor}30`,
                                  backgroundColor: `${priorityColor}05`,
                                  color: priorityColor,
                                }}
                              >
                                {t.priority}
                              </span>
                              <button
                                type="button"
                                onClick={() => handleOpenEdit("task", t)}
                                className="p-1 rounded bg-neutral-900 hover:bg-neutral-800 text-neutral-400 hover:text-white transition-all cursor-pointer border border-transparent"
                                title="Edit Task"
                              >
                                <Sparkles className="h-2.5 w-2.5" />
                              </button>
                              <button
                                type="button"
                                onClick={() => deleteTask(t.id)}
                                className="p-1 rounded bg-neutral-900 hover:bg-red-950/20 text-neutral-400 hover:text-red-400 border border-transparent hover:border-red-900/20 transition-all cursor-pointer"
                                title="Delete Task"
                              >
                                <Trash2 className="h-2.5 w-2.5" />
                              </button>
                            </div>
                          </div>
                        );
                      })
                    )}
                  </div>
                </div>
              );
            })()}
          </div>
        </div>

        {/* Project Progress Cockpit */}
        <div className="bg-[#070709] border border-[#1f1f23] rounded-2xl p-5 flex flex-col gap-4 shadow-xl relative overflow-hidden">
          <div className="absolute top-0 left-0 right-0 h-[1px]" style={{ background: `linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent)`, opacity: 0.5 }} />
          
          <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3">
            <span className="h-1.5 w-1.5 rounded-full animate-pulse" style={{ backgroundColor: selectedColor.accent }} />
            <span className="text-[10px] font-black uppercase tracking-wider text-white">
              Active Project Progress
            </span>
          </div>

          <div className="flex flex-col gap-3 overflow-y-auto no-scrollbar h-[260px] pr-1">
            {filteredProjects.length === 0 ? (
              <span className="text-[8px] font-bold text-neutral-600 uppercase italic text-center py-4 border border-dashed border-neutral-950 rounded-xl">
                No active projects
              </span>
            ) : (
              filteredProjects.map((p) => {
                const projectColor = p.color || selectedColor.accent || "#10b981";
                return (
                  <div key={p.id} className="p-2.5 bg-black/40 border border-neutral-900 rounded-xl hover:border-neutral-800 transition-all flex flex-col gap-2 font-mono text-[9px]">
                    <div className="flex items-center justify-between gap-2">
                      <span className="font-bold text-white uppercase tracking-wide truncate max-w-[170px]" title={p.title}>
                        {p.title}
                      </span>
                      <span className="font-bold shrink-0 font-mono" style={{ color: projectColor }}>
                        {p.progress}%
                      </span>
                    </div>

                    {/* Progress Bar */}
                    <div className="w-full h-1.5 rounded-full bg-neutral-950 overflow-hidden border border-neutral-900">
                      <div 
                        className="h-full rounded-full transition-all duration-500" 
                        style={{ 
                          width: `${p.progress}%`, 
                          backgroundColor: projectColor,
                          boxShadow: `0 0 8px ${projectColor}80` 
                        }} 
                      />
                    </div>

                    <div className="flex items-center justify-between text-[7px] text-neutral-500 uppercase tracking-widest leading-none mt-0.5 select-none">
                      <span>Status: {p.status}</span>
                      <span>Progress</span>
                    </div>
                  </div>
                );
              })
            )}
          </div>
        </div>
      </div>

      {/* CRUD Popover Dialog Modal (Pure Obsidian aesthetic) */}
      {(modalType || editingItem) && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/75 backdrop-blur-sm animate-fadeIn">
          <div className="w-full max-w-sm bg-[#0c0c0e] border border-[#1f1f23] rounded-2xl shadow-2xl overflow-hidden relative transition-all duration-300">
            <div className="absolute top-0 left-0 right-0 h-1" style={{ backgroundColor: selectedColor.accent || "#10B981" }} />
            
            {/* Header */}
            <div className="flex items-center justify-between px-5 pt-5 pb-3 border-b border-[#1f1f23] select-none font-mono">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4 w-4 animate-pulse text-[#10B981]" style={{ color: selectedColor.accent }} />
                <h3 className="text-[10px] font-black uppercase tracking-wider text-white">
                  {editingItem ? `Edit ${editingItem.type}` : `Create ${modalType}`}
                </h3>
              </div>
              <button onClick={resetForm} className="text-neutral-500 hover:text-white transition-all cursor-pointer border border-transparent">
                <X className="h-4 w-4" />
              </button>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="p-5 flex flex-col gap-4 font-mono text-[10px]">
              
              {/* Title */}
              <div className="flex flex-col gap-1">
                <label className="uppercase text-neutral-500 font-bold">Title</label>
                <input
                  type="text"
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Enter objective label..."
                  className="bg-black border border-neutral-900 text-white p-2.5 rounded-lg text-xs focus:outline-none focus:border-neutral-800"
                  required
                />
              </div>

              {/* Description */}
              <div className="flex flex-col gap-1">
                <label className="uppercase text-neutral-500 font-bold">Description</label>
                <textarea
                  value={desc}
                  onChange={(e) => setDesc(e.target.value)}
                  placeholder="Optional details..."
                  className="bg-black border border-neutral-900 text-white p-2.5 rounded-lg text-[10px] focus:outline-none focus:border-neutral-800 h-16 resize-none font-sans"
                />
              </div>

              {/* Event Specific fields */}
              {(modalType === "event" || (editingItem && editingItem.type === "event")) && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Start</label>
                      <input
                        type="datetime-local"
                        value={start}
                        onChange={(e) => setStart(e.target.value)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9px] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">End</label>
                      <input
                        type="datetime-local"
                        value={end}
                        onChange={(e) => setEnd(e.target.value)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9px] focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Type</label>
                      <select
                        value={eventType}
                        onChange={(e) => setEventType(e.target.value as any)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9.5px] focus:outline-none"
                      >
                        <option value="meeting">Meeting</option>
                        <option value="reminder">Reminder</option>
                        <option value="personal">Personal</option>
                      </select>
                    </div>
                    
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Color Theme</label>
                      <div className="flex items-center gap-1.5 h-full pl-1 bg-black border border-neutral-900 rounded-lg">
                        {["#a78bfa", "#60a5fa", "#10b981", "#fbbf24", "#f43f5e"].map((c) => (
                          <button
                            key={c}
                            type="button"
                            onClick={() => setColor(c)}
                            className="h-3.5 w-3.5 rounded-full cursor-pointer relative transition-all border border-transparent"
                            style={{
                              backgroundColor: c,
                              border: color === c ? "2px solid white" : "1px solid rgba(255,255,255,0.1)",
                              boxShadow: color === c ? `0 0 6px ${c}` : "none",
                            }}
                          />
                        ))}
                      </div>
                    </div>
                  </div>
                </>
              )}

              {/* Task Specific fields */}
              {(modalType === "task" || (editingItem && editingItem.type === "task")) && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Due Date</label>
                      <input
                        type="datetime-local"
                        value={dueDate}
                        onChange={(e) => setDueDate(e.target.value)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9px] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Priority</label>
                      <select
                        value={priority}
                        onChange={(e) => setPriority(e.target.value as any)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9.5px] focus:outline-none"
                      >
                        <option value="low">🟢 Low</option>
                        <option value="medium">🟡 Medium</option>
                        <option value="high">🔴 High</option>
                      </select>
                    </div>
                  </div>
                  <div className="flex flex-col gap-1">
                    <label className="uppercase text-neutral-500 font-bold">Task Horizon / Scope</label>
                    <div className="flex gap-1.5 p-0.5 bg-black border border-neutral-900 rounded-lg">
                      {(["day", "week", "month"] as const).map((h) => (
                        <button
                          key={h}
                          type="button"
                          onClick={() => setHorizon(h)}
                          className={`flex-1 py-1.5 rounded text-[8.5px] font-black uppercase tracking-wider transition-all cursor-pointer border border-transparent ${
                            horizon === h ? "bg-neutral-800 text-white" : "text-neutral-500 hover:text-neutral-300"
                          }`}
                        >
                          {h}
                        </button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Project Specific fields */}
              {(modalType === "project" || (editingItem && editingItem.type === "project")) && (
                <>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">Start Date</label>
                      <input
                        type="date"
                        value={startDate}
                        onChange={(e) => setStartDate(e.target.value)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9.5px] focus:outline-none"
                        required
                      />
                    </div>
                    <div className="flex flex-col gap-1">
                      <label className="uppercase text-neutral-500 font-bold">End Date</label>
                      <input
                        type="date"
                        value={endDate}
                        onChange={(e) => setEndDate(e.target.value)}
                        className="bg-black border border-neutral-900 text-white p-2 rounded-lg text-[9.5px] focus:outline-none"
                        required
                      />
                    </div>
                  </div>

                  <div className="flex flex-col gap-1">
                    <label className="uppercase text-neutral-500 font-bold">Project Color Code</label>
                    <div className="flex items-center gap-2 h-9 px-3 bg-black border border-neutral-900 rounded-lg">
                      {["#10b981", "#a78bfa", "#60a5fa", "#fbbf24", "#fb7185", "#cbd5e1"].map((c) => (
                        <button
                          key={c}
                          type="button"
                          onClick={() => setColor(c)}
                          className="h-4.5 w-4.5 rounded-full cursor-pointer transition-all border border-transparent"
                          style={{
                            backgroundColor: c,
                            border: color === c ? "2px solid white" : "2px solid transparent",
                            boxShadow: color === c ? `0 0 6px ${c}` : "none",
                          }}
                        />
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Actions Footer */}
              <div className="flex gap-2.5 mt-4 border-t border-[#1f1f23] pt-4">
                {editingItem && (
                  <button
                    type="button"
                    onClick={handleDelete}
                    className="px-3 py-2 rounded-lg border border-red-950/20 bg-red-950/10 text-red-400 font-bold hover:bg-red-950/30 hover:border-red-900 transition-all cursor-pointer flex items-center gap-1.5"
                  >
                    <Trash2 className="h-3.5 w-3.5" />
                    <span>Delete</span>
                  </button>
                )}
                
                <button
                  type="submit"
                  className="flex-1 py-2 rounded-lg font-bold text-center text-black cursor-pointer hover:brightness-110 active:scale-99 transition-all border border-transparent"
                  style={{ background: `linear-gradient(135deg, ${selectedColor.accent || "#10B981"}, ${selectedColor.accent ? selectedColor.accent + "dd" : "#059669"})` }}
                >
                  {editingItem ? "Save Changes" : "Confirm Placement"}
                </button>
              </div>

            </form>
          </div>
        </div>
      )}
      </div>
    </div>
  );
}

export default function ProductivityPage({ selectedColor }: ProductivityPageProps) {
  return (
    <CalendarProvider>
      <ProductivityPageInner selectedColor={selectedColor} />
    </CalendarProvider>
  );
}
