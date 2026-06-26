"use client";

import React from "react";
import { Task } from "../../types/calendar/task";
import { CheckSquare, Square, AlertTriangle, CalendarDays } from "lucide-react";
import { useCalendarStore } from "../../store/calendarStore";

interface TaskCardProps {
  task: Task;
  onClick?: () => void;
  compact?: boolean;
}

const PRIORITY_META = {
  high: { bg: "rgba(244,63,94,0.08)", border: "rgba(244,63,94,0.25)", text: "#f43f5e", icon: "🔴" },
  medium: { bg: "rgba(251,191,36,0.06)", border: "rgba(251,191,36,0.20)", text: "#fbbf24", icon: "🟡" },
  low: { bg: "rgba(16,185,129,0.05)", border: "rgba(16,185,129,0.20)", text: "#10b981", icon: "🟢" },
};

export default function TaskCard({ task, onClick, compact = false }: TaskCardProps) {
  const { setDraggedItem, updateTask } = useCalendarStore();

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", task.id);
    e.dataTransfer.effectAllowed = "move";
    setDraggedItem({ id: task.id, type: "task" });
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const handleToggleCompleted = (e: React.MouseEvent) => {
    e.stopPropagation(); // Avoid opening edit dialog when clicking checkbox
    updateTask({
      ...task,
      completed: !task.completed,
    });
  };

  const meta = PRIORITY_META[task.priority] || PRIORITY_META.medium;
  const dueStr = task.dueDate.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  if (compact) {
    return (
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={onClick}
        className={`px-2 py-1 rounded-lg border text-[9px] cursor-pointer select-none hover:scale-[1.02] active:scale-95 transition-all truncate font-mono flex items-center gap-1.5 leading-none w-full ${
          task.completed ? "opacity-40" : ""
        }`}
        style={{
          backgroundColor: meta.bg,
          borderColor: meta.border,
          color: meta.text,
        }}
        title={`${task.title} (Due ${dueStr}) - Priority: ${task.priority}`}
      >
        <button onClick={handleToggleCompleted} className="cursor-pointer">
          {task.completed ? (
            <CheckSquare className="h-3 w-3 shrink-0" style={{ color: meta.text }} />
          ) : (
            <Square className="h-3 w-3 shrink-0 text-neutral-600" />
          )}
        </button>
        <span className={`truncate max-w-[85px] font-bold text-white ${task.completed ? "line-through text-neutral-600" : ""}`}>
          {task.title}
        </span>
      </div>
    );
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className={`p-3 rounded-xl border cursor-pointer select-none hover:scale-[1.01] active:scale-99 transition-all font-mono text-[10px] flex flex-col gap-2 relative overflow-hidden group shadow-lg ${
        task.completed ? "opacity-45" : ""
      }`}
      style={{
        backgroundColor: meta.bg,
        borderColor: meta.border,
        color: meta.text,
        boxShadow: "0 4px 16px rgba(0,0,0,0.6)",
      }}
    >
      <div 
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all group-hover:w-1.5" 
        style={{ backgroundColor: task.completed ? "#52525b" : meta.text }} 
      />

      <div className="flex items-start gap-2.5 pl-1 leading-snug">
        <button
          onClick={handleToggleCompleted}
          className="mt-0.5 cursor-pointer text-neutral-500 hover:text-white transition-all shrink-0"
        >
          {task.completed ? (
            <CheckSquare className="h-4 w-4" style={{ color: meta.text }} />
          ) : (
            <Square className="h-4 w-4 text-neutral-600" />
          )}
        </button>
        
        <span className={`font-black text-white text-xs leading-normal line-clamp-2 uppercase tracking-wide flex-1 transition-all ${
          task.completed ? "line-through text-neutral-500" : ""
        }`}>
          {task.title}
        </span>
      </div>

      {task.description && (
        <p className="text-[9px] text-neutral-400 pl-7 leading-normal font-sans line-clamp-2">
          {task.description}
        </p>
      )}

      <div className="flex items-center justify-between pl-7 border-t border-neutral-900/60 pt-2 text-[8px] opacity-75 font-semibold font-sans">
        <span className="uppercase tracking-wider font-black flex items-center gap-1" style={{ color: meta.text }}>
          <AlertTriangle className="h-3 w-3 shrink-0" />
          {task.priority}
        </span>
        <span className="text-neutral-500 font-mono flex items-center gap-1">
          <CalendarDays className="h-3 w-3 shrink-0" />
          {dueStr}
        </span>
      </div>
    </div>
  );
}
