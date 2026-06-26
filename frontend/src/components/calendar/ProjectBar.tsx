"use client";

import React from "react";
import { Project } from "../../types/calendar/project";
import { Layers, CheckCircle2, AlertCircle } from "lucide-react";
import { useCalendarStore } from "../../store/calendarStore";

interface ProjectBarProps {
  project: Project;
  onClick?: () => void;
  compact?: boolean;
}

export default function ProjectBar({ project, onClick, compact = false }: ProjectBarProps) {
  const { setDraggedItem } = useCalendarStore();

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", project.id);
    e.dataTransfer.effectAllowed = "move";
    setDraggedItem({ id: project.id, type: "project" });
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const colorStyle = project.color || "#10b981";
  
  const startStr = project.startDate.toLocaleDateString([], { month: "short", day: "numeric" });
  const endStr = project.endDate.toLocaleDateString([], { month: "short", day: "numeric" });

  if (compact) {
    return (
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={onClick}
        className="relative px-2.5 py-1.5 rounded-lg border text-[9px] cursor-pointer select-none hover:scale-[1.01] active:scale-95 transition-all truncate font-mono flex items-center justify-between gap-2 overflow-hidden w-full"
        style={{
          backgroundColor: `${colorStyle}15`,
          borderColor: `${colorStyle}35`,
          color: colorStyle,
        }}
        title={`${project.title} (${startStr} - ${endStr}) - Progress: ${project.progress}%`}
      >
        {/* Background visual progress bar */}
        <div 
          className="absolute left-0 top-0 bottom-0 opacity-10 transition-all duration-500" 
          style={{ 
            backgroundColor: colorStyle, 
            width: `${project.progress}%` 
          }} 
        />
        
        <div className="flex items-center gap-1.5 truncate z-10">
          <span className="h-1.5 w-1.5 rounded-full shrink-0 animate-pulse" style={{ backgroundColor: colorStyle }} />
          <span className="font-black text-white uppercase truncate max-w-[100px]">{project.title}</span>
        </div>
        
        <span className="text-[7.5px] font-black z-10">{project.progress}%</span>
      </div>
    );
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className="p-3.5 rounded-xl border cursor-pointer select-none hover:scale-[1.005] active:scale-99 transition-all font-mono text-[10px] flex flex-col gap-3 relative overflow-hidden group shadow-lg"
      style={{
        backgroundColor: `${colorStyle}05`,
        borderColor: `${colorStyle}1a`,
        color: colorStyle,
        boxShadow: `0 4px 20px rgba(0,0,0,0.6), 0 0 12px ${colorStyle}02`,
      }}
    >
      {/* Background Visual Progress Fill */}
      <div 
        className="absolute left-0 top-0 bottom-0 opacity-5 transition-all duration-700" 
        style={{ 
          backgroundColor: colorStyle, 
          width: `${project.progress}%` 
        }} 
      />

      <div 
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all group-hover:w-1.5" 
        style={{ backgroundColor: colorStyle }} 
      />

      <div className="flex justify-between items-start pl-1.5 gap-2 leading-snug z-10">
        <span className="font-black text-white text-xs leading-normal line-clamp-2 uppercase tracking-wide group-hover:text-white transition-all">
          {project.title}
        </span>
        <div className="p-1 rounded bg-black/40 border border-neutral-900 shrink-0">
          <Layers className="h-3.5 w-3.5" style={{ color: colorStyle }} />
        </div>
      </div>

      {project.description && (
        <p className="text-[9px] text-neutral-400 pl-1.5 leading-normal font-sans line-clamp-2 z-10">
          {project.description}
        </p>
      )}

      {/* Progress Bar & percentage */}
      <div className="flex flex-col gap-1.5 pl-1.5 z-10">
        <div className="flex justify-between items-center text-[8px] font-bold">
          <span className="uppercase text-neutral-500">Progress metrics</span>
          <span className="font-bold text-white">{project.progress}% completed</span>
        </div>
        <div className="h-1 w-full bg-neutral-900 border border-neutral-950 rounded-full overflow-hidden">
          <div 
            className="h-full rounded-full transition-all duration-700 shadow-[0_0_8px_rgba(16,185,129,0.3)]" 
            style={{ 
              backgroundColor: colorStyle, 
              width: `${project.progress}%` 
            }} 
          />
        </div>
      </div>

      {/* Footer statistics */}
      <div className="flex items-center justify-between pl-1.5 border-t border-neutral-900/60 pt-2 text-[8px] opacity-75 font-semibold font-sans z-10">
        <span className="uppercase tracking-wider font-black flex items-center gap-1">
          {project.status === "completed" ? (
            <CheckCircle2 className="h-3 w-3 text-emerald-400 shrink-0" />
          ) : (
            <AlertCircle className="h-3 w-3 shrink-0 animate-pulse" />
          )}
          {project.status}
        </span>
        <span className="text-neutral-500 font-mono">
          {startStr} – {endStr}
        </span>
      </div>
    </div>
  );
}
