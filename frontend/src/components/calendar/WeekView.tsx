"use client";

import React, { useMemo, useRef, useEffect } from "react";
import { useCalendar } from "../../hooks/useCalendar";
import { Event } from "../../types/calendar/event";
import { Task } from "../../types/calendar/task";
import { Project } from "../../types/calendar/project";
import EventCard from "./EventCard";
import TaskCard from "./TaskCard";

interface WeekViewProps {
  onEventClick: (event: Event) => void;
  onTaskClick: (task: Task) => void;
  onProjectClick: (project: Project) => void;
}

const HOURS = Array.from({ length: 24 }, (_, i) => i); // 0 to 23
const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];
const PX_PER_HOUR = 60; // 1 hour = 60px height

export default function WeekView({
  onEventClick,
  onTaskClick,
  onProjectClick,
}: WeekViewProps) {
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

  // ─── 1. Calculate active week dates ──────────────────────────────────────────
  const weekDays = useMemo(() => {
    const days: Date[] = [];
    const currentDayOfWeek = currentDate.getDay();
    const startOfWeek = new Date(currentDate);
    startOfWeek.setDate(currentDate.getDate() - currentDayOfWeek);
    startOfWeek.setHours(0, 0, 0, 0);

    for (let i = 0; i < 7; i++) {
      const day = new Date(startOfWeek);
      day.setDate(startOfWeek.getDate() + i);
      days.push(day);
    }
    return days;
  }, [currentDate]);

  // ─── 2. Filter projects active in this week ──────────────────────────────────
  const activeProjects = useMemo(() => {
    const startOfWeek = weekDays[0];
    const endOfWeek = weekDays[6];

    return filteredProjects.filter((p) => {
      const pStart = new Date(p.startDate);
      pStart.setHours(0,0,0,0);
      const pEnd = new Date(p.endDate);
      pEnd.setHours(23,59,59,999);
      return pStart <= endOfWeek && pEnd >= startOfWeek;
    });
  }, [weekDays, filteredProjects]);

  // Project vertical row slot mapper for week headers
  const projectSpans = useMemo(() => {
    const sorted = [...activeProjects].sort((a, b) => {
      const aLen = a.endDate.getTime() - a.startDate.getTime();
      const bLen = b.endDate.getTime() - b.startDate.getTime();
      return bLen - aLen;
    });

    const slotsOccupied: boolean[][] = [];

    return sorted.map((p) => {
      const pStart = new Date(p.startDate);
      const pEnd = new Date(p.endDate);

      const startOfWeek = weekDays[0];
      const endOfWeek = weekDays[6];

      const startIdx = pStart <= startOfWeek ? 0 : Math.max(0, pStart.getDay());
      const endIdx = pEnd >= endOfWeek ? 6 : Math.min(6, pEnd.getDay());
      const span = endIdx - startIdx + 1;

      let slotRow = 0;
      while (true) {
        if (!slotsOccupied[slotRow]) {
          slotsOccupied[slotRow] = Array(7).fill(false);
        }
        let hasClash = false;
        for (let c = startIdx; c <= endIdx; c++) {
          if (slotsOccupied[slotRow][c]) {
            hasClash = true;
            break;
          }
        }
        if (!hasClash) {
          break;
        }
        slotRow++;
      }

      for (let c = startIdx; c <= endIdx; c++) {
        slotsOccupied[slotRow][c] = true;
      }

      return {
        project: p,
        startIdx,
        span,
        slotRow,
      };
    });
  }, [activeProjects, weekDays]);

  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetDate: Date, hour: number) => {
    e.preventDefault();
    if (!draggedItem) return;
    const droppedTime = new Date(targetDate);
    droppedTime.setHours(hour, 0, 0, 0);
    rescheduleItem(draggedItem.id, draggedItem.type, droppedTime);
    setDraggedItem(null);
  };

  const maxRow = projectSpans.reduce((max, s) => Math.max(max, s.slotRow), -1);
  const headerHeightPx = (maxRow + 1) * 26 + 10;

  return (
    <div className="flex-1 flex flex-col bg-black text-xs font-mono select-none">
      {/* 1. Header Row containing Weekdays labels */}
      <div className="grid grid-cols-[60px_1fr] border-b border-[#1f1f23] bg-[#050507]">
        <div className="border-r border-[#1f1f23] shrink-0" />
        <div className="grid grid-cols-7 text-center py-2 relative">
          {weekDays.map((day, idx) => {
            const isToday = toISODate(day) === toISODate(new Date());
            return (
              <div key={idx} className="flex flex-col items-center gap-1">
                <span className="text-[10px] text-neutral-500 font-bold uppercase tracking-wider">
                  {DAYS_SHORT[day.getDay()]}
                </span>
                <span
                  className={`text-xs w-6 h-6 flex items-center justify-center rounded-full font-black leading-none ${
                    isToday
                      ? "bg-[#10B981] text-black shadow-[0_0_10px_rgba(16,185,129,0.4)]"
                      : "text-white"
                  }`}
                >
                  {day.getDate()}
                </span>
              </div>
            );
          })}
        </div>
      </div>

      {/* 2. Top-spanning projects strip */}
      {projectSpans.length > 0 && (
        <div className="grid grid-cols-[60px_1fr] border-b border-[#1f1f23] bg-[#08080b]">
          <div className="border-r border-[#1f1f23] flex items-center justify-center uppercase text-[7.5px] font-black text-neutral-500 shrink-0">
            Proj
          </div>
          <div 
            className="relative"
            style={{ height: `${headerHeightPx}px` }}
          >
            {projectSpans.map(({ project, startIdx, span, slotRow }, sIdx) => {
              const leftPercent = (startIdx / 7) * 100;
              const widthPercent = (span / 7) * 100;
              const topPx = slotRow * 26 + 4;

              return (
                <div
                  key={`${project.id}-${sIdx}`}
                  onClick={() => onProjectClick(project)}
                  style={{
                    left: `${leftPercent}%`,
                    width: `${widthPercent}%`,
                    top: `${topPx}px`,
                    backgroundColor: `${project.color}15`,
                    borderColor: `${project.color}45`,
                    color: project.color,
                  }}
                  className="absolute h-5 border text-[8px] font-black uppercase tracking-wider flex items-center justify-between px-2 cursor-pointer rounded-lg hover:brightness-110 active:scale-99 transition-all select-none overflow-hidden"
                >
                  <div 
                    style={{ width: `${project.progress}%`, backgroundColor: project.color }}
                    className="absolute left-0 top-0 bottom-0 opacity-[0.05] pointer-events-none transition-all duration-500"
                  />
                  <span className="truncate pr-2 z-10 text-white flex items-center gap-1 font-bold">
                    <span className="h-1.5 w-1.5 rounded-full" style={{ backgroundColor: project.color }} />
                    <span className="truncate">{project.title}</span>
                  </span>
                  <span className="text-[7.5px] z-10 shrink-0 font-mono">{project.progress}%</span>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* 3. Main Hourly Timeline Columns */}
      <div 
        ref={scrollRef}
        className="flex-1 overflow-y-auto pr-1 relative bg-[#070709]/20"
        style={{ height: "480px" }}
      >
        <div 
          className="grid grid-cols-[60px_1fr] relative"
          style={{ height: `${24 * PX_PER_HOUR}px` }}
        >
          {/* Time Labels Column */}
          <div className="border-r border-[#1f1f23] h-full bg-[#050507]/30 shrink-0 select-none">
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

          {/* 7 columns day grid layout container */}
          <div className="grid grid-cols-7 h-full relative">
            
            {/* Background grid line cells */}
            {HOURS.map((hour) => (
              <React.Fragment key={hour}>
                {weekDays.map((day, dIdx) => (
                  <div
                    key={`${hour}-${dIdx}`}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, day, hour)}
                    style={{ 
                      gridColumnStart: dIdx + 1,
                      gridRowStart: hour + 1,
                      height: `${PX_PER_HOUR}px`,
                      top: `${hour * PX_PER_HOUR}px`
                    }}
                    className="border-r border-b border-[#1f1f23]/25 absolute left-0 right-0 hover:bg-[#10B981]/[0.01] transition-colors"
                  />
                ))}
              </React.Fragment>
            ))}

            {/* Render absolute positioned Events placed precisely on their columns */}
            {weekDays.map((day, dIdx) => {
              const dayIso = toISODate(day);
              const dayEvents = filteredEvents.filter((e) => toISODate(e.start) === dayIso);

              return dayEvents.map((ev) => {
                const startMins = ev.start.getHours() * 60 + ev.start.getMinutes();
                const endMins = ev.end.getHours() * 60 + ev.end.getMinutes();
                const duration = Math.max(30, endMins - startMins); // min 30m display

                const topPx = (startMins / 60) * PX_PER_HOUR;
                const heightPx = (duration / 60) * PX_PER_HOUR;

                return (
                  <div
                    key={ev.id}
                    style={{
                      left: `calc(${(dIdx / 7) * 100}% + 4px)`,
                      width: `calc(${(1 / 7) * 100}% - 8px)`,
                      top: `${topPx}px`,
                      height: `${heightPx}px`,
                    }}
                    className="absolute z-10 p-0.5 flex"
                  >
                    <EventCard 
                      event={ev} 
                      onClick={() => onEventClick(ev)} 
                    />
                  </div>
                );
              });
            })}

            {/* Render absolute positioned Task deadline marker tags inside hourly slots */}
            {weekDays.map((day, dIdx) => {
              const dayIso = toISODate(day);
              const dayTasks = filteredTasks.filter((t) => toISODate(t.dueDate) === dayIso);

              return dayTasks.map((t) => {
                const startMins = t.dueDate.getHours() * 60 + t.dueDate.getMinutes();
                const topPx = (startMins / 60) * PX_PER_HOUR;

                return (
                  <div
                    key={t.id}
                    style={{
                      left: `calc(${(dIdx / 7) * 100}% + 4px)`,
                      width: `calc(${(1 / 7) * 100}% - 8px)`,
                      top: `${topPx}px`,
                    }}
                    className="absolute z-20 px-0.5 flex"
                  >
                    <TaskCard 
                      task={t} 
                      compact 
                      onClick={() => onTaskClick(t)} 
                    />
                  </div>
                );
              });
            })}

          </div>
        </div>
      </div>
    </div>
  );
}
