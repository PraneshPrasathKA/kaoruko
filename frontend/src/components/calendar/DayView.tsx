"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { useCalendar } from "../../hooks/useCalendar";
import { Event } from "../../types/calendar/event";
import { Task } from "../../types/calendar/task";
import { Project } from "../../types/calendar/project";
import EventCard from "./EventCard";
import TaskCard from "./TaskCard";
import ProjectBar from "./ProjectBar";

interface DayViewProps {
  onEventClick: (event: Event) => void;
  onTaskClick: (task: Task) => void;
  onProjectClick: (project: Project) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i);
const PX_PER_HOUR = 60; // 1 hour = 60px height

export default function DayView({
  onEventClick,
  onTaskClick,
  onProjectClick,
}: DayViewProps) {
  const {
    currentDate,
    filteredEvents,
    filteredTasks,
    filteredProjects,
    draggedItem,
    rescheduleItem,
    setDraggedItem,
  } = useCalendar();

  const scrollRef = useRef<HTMLDivElement>(null);

  // Auto-scroll to morning hours on mount
  useEffect(() => {
    if (scrollRef.current) {
      scrollRef.current.scrollTop = 7 * PX_PER_HOUR; // scroll to 7:00 AM
    }
  }, []);

  const toISODate = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  const activeDateIso = toISODate(currentDate);

  // ─── 1. Filter day items ─────────────────────────────────────────────────────
  const dayEvents = useMemo(() => {
    return filteredEvents.filter((e) => toISODate(e.start) === activeDateIso);
  }, [filteredEvents, activeDateIso]);

  const dayTasks = useMemo(() => {
    return filteredTasks.filter((t) => toISODate(t.dueDate) === activeDateIso);
  }, [filteredTasks, activeDateIso]);

  // Filter projects spanning across this active day
  const dayProjects = useMemo(() => {
    return filteredProjects.filter((p) => {
      const pStart = new Date(p.startDate);
      pStart.setHours(0,0,0,0);
      const pEnd = new Date(p.endDate);
      pEnd.setHours(23,59,59,999);
      return pStart <= currentDate && pEnd >= currentDate;
    });
  }, [filteredProjects, currentDate]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, hour: number) => {
    e.preventDefault();
    if (!draggedItem) return;
    const droppedTime = new Date(currentDate);
    droppedTime.setHours(hour, 0, 0, 0);
    rescheduleItem(draggedItem.id, draggedItem.type, droppedTime);
    setDraggedItem(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-xs font-mono select-none">
      {/* 1. Spanning Projects Header Strip */}
      {dayProjects.length > 0 && (
        <div className="grid grid-cols-[60px_1fr] border-b border-[#1f1f23] bg-[#08080b]">
          <div className="border-r border-[#1f1f23] flex items-center justify-center uppercase text-[7.5px] font-black text-neutral-500 shrink-0">
            Proj
          </div>
          <div className="p-3 flex flex-wrap gap-2.5">
            {dayProjects.map((p) => (
              <div 
                key={p.id} 
                className="max-w-[200px] shrink-0"
              >
                <ProjectBar 
                  project={p} 
                  compact 
                  onClick={() => onProjectClick(p)} 
                />
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 2. Hourly Grid Display */}
      <div
        ref={scrollRef}
        className="flex-1 overflow-y-auto pr-1 relative bg-[#070709]/20"
        style={{ height: "480px" }}
      >
        <div 
          className="grid grid-cols-[60px_1fr] relative"
          style={{ height: `${24 * PX_PER_HOUR}px` }}
        >
          {/* Time Labels */}
          <div className="border-r border-[#1f1f23] h-full bg-[#050507]/30 shrink-0">
            {HOURS.map((hour) => (
              <div
                key={hour}
                style={{ height: `${PX_PER_HOUR}px` }}
                className="text-[9px] font-bold text-neutral-600 text-right pr-3 pt-1 border-b border-[#1f1f23]/10"
              >
                {hour === 0 ? "12 AM" : hour === 12 ? "12 PM" : hour > 12 ? `${hour - 12} PM` : `${hour} AM`}
              </div>
            ))}
          </div>

          {/* Daily Hourly Timeline grid cell blocks */}
          <div className="relative h-full w-full">
            {/* Background hour lines */}
            {HOURS.map((hour) => (
              <div
                key={hour}
                onDragOver={handleDragOver}
                onDrop={(e) => handleDrop(e, hour)}
                style={{ 
                  top: `${hour * PX_PER_HOUR}px`,
                  height: `${PX_PER_HOUR}px` 
                }}
                className="absolute left-0 right-0 border-b border-[#1f1f23]/25 hover:bg-[#10B981]/[0.01] transition-colors"
              />
            ))}

            {/* Absolute Positioned Events list */}
            {dayEvents.map((ev) => {
              const startMins = ev.start.getHours() * 60 + ev.start.getMinutes();
              const endMins = ev.end.getHours() * 60 + ev.end.getMinutes();
              const duration = Math.max(30, endMins - startMins);

              const topPx = (startMins / 60) * PX_PER_HOUR;
              const heightPx = (duration / 60) * PX_PER_HOUR;

              return (
                <div
                  key={ev.id}
                  style={{
                    left: "12px",
                    right: "12px",
                    top: `${topPx}px`,
                    height: `${heightPx}px`,
                  }}
                  className="absolute z-10 flex"
                >
                  <EventCard 
                    event={ev} 
                    onClick={() => onEventClick(ev)} 
                  />
                </div>
              );
            })}

            {/* Absolute Positioned Tasks list */}
            {dayTasks.map((t) => {
              const startMins = t.dueDate.getHours() * 60 + t.dueDate.getMinutes();
              const topPx = (startMins / 60) * PX_PER_HOUR;

              return (
                <div
                  key={t.id}
                  style={{
                    left: "12px",
                    right: "12px",
                    top: `${topPx}px`,
                  }}
                  className="absolute z-20 flex"
                >
                  <TaskCard 
                    task={t} 
                    compact 
                    onClick={() => onTaskClick(t)} 
                  />
                </div>
              );
            })}

          </div>
        </div>
      </div>
    </div>
  );
}
