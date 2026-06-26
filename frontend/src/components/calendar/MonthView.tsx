"use client";

import React, { useMemo } from "react";
import { useCalendar } from "../../hooks/useCalendar";
import { Event } from "../../types/calendar/event";
import { Task } from "../../types/calendar/task";
import { Project } from "../../types/calendar/project";
import EventCard from "./EventCard";
import TaskCard from "./TaskCard";
import ProjectBar from "./ProjectBar";

interface MonthViewProps {
  onEventClick: (event: Event) => void;
  onTaskClick: (task: Task) => void;
  onProjectClick: (project: Project) => void;
}

const DAYS_SHORT = ["Sun", "Mon", "Tue", "Wed", "Thu", "Fri", "Sat"];

export default function MonthView({
  onEventClick,
  onTaskClick,
  onProjectClick,
}: MonthViewProps) {
  const {
    currentDate,
    filteredEvents,
    filteredTasks,
    filteredProjects,
    draggedItem,
    rescheduleItem,
    setDraggedItem,
  } = useCalendar();

  // Helper: Format to YYYY-MM-DD
  const toISODate = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // ─── 1. Build calendar month grid 6-week matrix ──────────────────────────────
  const weeks = useMemo(() => {
    const startOfMonth = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    
    // Find the starting Sunday of the first week
    const startDay = startOfMonth.getDay();
    const startDate = new Date(startOfMonth);
    startDate.setDate(startOfMonth.getDate() - startDay);

    const weekMatrix: Date[][] = [];
    let currentCursor = new Date(startDate);

    // Render 6 full weeks for consistent layout grid
    for (let w = 0; w < 6; w++) {
      const week: Date[] = [];
      for (let d = 0; d < 7; d++) {
        week.push(new Date(currentCursor));
        currentCursor.setDate(currentCursor.getDate() + 1);
      }
      weekMatrix.push(week);
    }
    return weekMatrix;
  }, [currentDate]);

  // ─── 2. Slot-Allocation Algorithm for Multi-Day Project Bars ─────────────────
  const weekProjects = useMemo(() => {
    return weeks.map((week) => {
      const startOfWeek = week[0];
      const endOfWeek = week[6];
      
      // Filter projects that overlap with this week
      const overlapping = filteredProjects.filter((p) => {
        const pStart = new Date(p.startDate);
        pStart.setHours(0,0,0,0);
        const pEnd = new Date(p.endDate);
        pEnd.setHours(23,59,59,999);
        return pStart <= endOfWeek && pEnd >= startOfWeek;
      });

      // Sort by duration (longest first) and start date
      const sorted = [...overlapping].sort((a, b) => {
        const aLen = a.endDate.getTime() - a.startDate.getTime();
        const bLen = b.endDate.getTime() - b.startDate.getTime();
        if (bLen !== aLen) return bLen - aLen;
        return a.startDate.getTime() - b.startDate.getTime();
      });

      // Slot matrix to track vertical positioning rows (index represents row index, value is day-occupancy boolean array of size 7)
      const slotsOccupied: boolean[][] = [];

      return sorted.map((p) => {
        const pStart = new Date(p.startDate);
        const pEnd = new Date(p.endDate);

        // Find grid segment bounds inside this specific week
        const startIdx = pStart <= startOfWeek ? 0 : Math.max(0, pStart.getDay());
        const endIdx = pEnd >= endOfWeek ? 6 : Math.min(6, pEnd.getDay());
        const span = endIdx - startIdx + 1;

        // Find the first vertical slot row that has columns startIdx to endIdx free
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

        // Lock columns in this row slot
        for (let c = startIdx; c <= endIdx; c++) {
          slotsOccupied[slotRow][c] = true;
        }

        return {
          project: p,
          startIdx,
          span,
          slotRow,
          isStartOfWeek: pStart <= startOfWeek || pStart.getDay() === 0,
          isEndOfWeek: pEnd >= endOfWeek || pEnd.getDay() === 6,
        };
      });
    });
  }, [weeks, filteredProjects]);

  // ─── 3. Drag & Drop Event dropzone triggers ────────────────────────────────
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    if (!draggedItem) return;
    rescheduleItem(draggedItem.id, draggedItem.type, targetDate);
    setDraggedItem(null);
  };

  return (
    <div className="flex-1 flex flex-col font-mono bg-black text-xs select-none">
      {/* Grid Header week labels */}
      <div className="grid grid-cols-7 border-b border-[#1f1f23] text-center font-black uppercase tracking-widest text-neutral-500 py-2.5 bg-[#050507]">
        {DAYS_SHORT.map((day) => (
          <div key={day} className="text-[10px]">
            {day}
          </div>
        ))}
      </div>

      {/* Grid calendar block */}
      <div className="flex-1 grid grid-rows-6 border-l border-b border-[#1f1f23]">
        {weeks.map((week, wIdx) => {
          const activeProjSegments = weekProjects[wIdx];
          
          // Calculate max slot row occupied inside this week for custom responsive spacing heights
          const maxRow = activeProjSegments.reduce((max, s) => Math.max(max, s.slotRow), -1);
          const topSpanningHeightPx = (maxRow + 1) * 24 + 10; // each bar takes 20px + 4px spacing

          return (
            <div key={wIdx} className="grid grid-cols-7 relative border-b border-[#1f1f23] min-h-[120px] bg-[#070709]/10">
              
              {/* Layer 1: Background grid cell containers */}
              {week.map((date, dIdx) => {
                const isCurrentMonth = date.getMonth() === currentDate.getMonth();
                const isToday = toISODate(date) === toISODate(new Date());
                const dateIso = toISODate(date);

                // Filter events and tasks strictly mapped to this date
                const dayEvents = filteredEvents.filter(
                  (e) => toISODate(e.start) === dateIso
                );
                const dayTasks = filteredTasks.filter(
                  (t) => toISODate(t.dueDate) === dateIso
                );

                return (
                  <div
                    key={dIdx}
                    onDragOver={handleDragOver}
                    onDrop={(e) => handleDrop(e, date)}
                    className={`relative border-r border-[#1f1f23] p-2 flex flex-col transition-colors group ${
                      isCurrentMonth ? "bg-[#070709]/70" : "bg-[#030304]/20 opacity-30 pointer-events-none"
                    } ${isToday ? "shadow-[inset_0_0_8px_rgba(16,185,129,0.08)]" : ""}`}
                  >
                    {/* Header cell numbers display */}
                    <div className="flex items-center justify-between font-bold mb-1.5">
                      <span
                        className={`text-[10px] w-5 h-5 flex items-center justify-center rounded-full leading-none transition-all ${
                          isToday 
                            ? "bg-[#10B981] text-black font-black scale-105 shadow-[0_0_10px_rgba(16,185,129,0.4)]" 
                            : "text-neutral-400 group-hover:text-white"
                        }`}
                      >
                        {date.getDate()}
                      </span>
                      
                      {/* Interactive indicator triggers */}
                      {(dayEvents.length > 0 || dayTasks.length > 0) && (
                        <div className="flex gap-1 shrink-0">
                          {dayEvents.length > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#a78bfa] shadow-[0_0_4px_#a78bfa]" />
                          )}
                          {dayTasks.length > 0 && (
                            <span className="h-1.5 w-1.5 rounded-full bg-[#60a5fa] shadow-[0_0_4px_#60a5fa]" />
                          )}
                        </div>
                      )}
                    </div>

                    {/* Spacer placeholder reserved inside cell body for absolute positioned projects overlay bar */}
                    <div 
                      style={{ height: `${topSpanningHeightPx}px` }} 
                      className="w-full pointer-events-none transition-all duration-300"
                    />

                    {/* Layer 3: Dynamic timeline list events & tasks list */}
                    <div className="flex-1 flex flex-col gap-1 overflow-y-auto no-scrollbar max-h-[80px]">
                      {dayEvents.map((ev) => (
                        <EventCard
                          key={ev.id}
                          event={ev}
                          compact
                          onClick={() => onEventClick(ev)}
                        />
                      ))}
                      {dayTasks.map((t) => (
                        <TaskCard
                          key={t.id}
                          task={t}
                          compact
                          onClick={() => onTaskClick(t)}
                        />
                      ))}
                    </div>
                  </div>
                );
              })}

              {/* Layer 2: Absolute positioned Project Segment Bars overlay */}
              <div 
                className="absolute left-0 right-0 pointer-events-none"
                style={{ top: "32px", height: `${topSpanningHeightPx}px` }}
              >
                {activeProjSegments.map(({ project, startIdx, span, slotRow, isStartOfWeek, isEndOfWeek }, sIdx) => {
                  const leftOffset = (startIdx / 7) * 100;
                  const widthPercent = (span / 7) * 100;
                  const topOffsetPx = slotRow * 24;

                  return (
                    <div
                      key={`${project.id}-${sIdx}`}
                      style={{
                        left: `${leftOffset}%`,
                        width: `${widthPercent}%`,
                        top: `${topOffsetPx}px`,
                      }}
                      className="absolute h-5 px-1 flex items-center select-none"
                    >
                      <div
                        onClick={() => onProjectClick(project)}
                        style={{
                          backgroundColor: `${project.color}18`,
                          borderColor: `${project.color}45`,
                          color: project.color,
                        }}
                        className={`w-full h-full border text-[8px] font-black uppercase tracking-wider flex items-center justify-between px-2 cursor-pointer pointer-events-auto rounded-lg shadow-sm transition-all hover:brightness-115 active:scale-[0.99] overflow-hidden ${
                          !isStartOfWeek ? "rounded-l-none border-l-0" : ""
                        } ${!isEndOfWeek ? "rounded-r-none border-r-0" : ""}`}
                        title={`${project.title} (${project.progress}% Complete)`}
                      >
                        {/* Progress percentage inner layer fill bar */}
                        <div 
                          style={{ width: `${project.progress}%`, backgroundColor: project.color }}
                          className="absolute left-0 top-0 bottom-0 opacity-[0.06] pointer-events-none transition-all duration-500"
                        />

                        {/* Title text display (only render title segment inside its visible start portion of week grid) */}
                        <span className="truncate pr-2 z-10 text-white font-bold flex items-center gap-1">
                          {isStartOfWeek && (
                            <span className="h-1.5 w-1.5 rounded-full shrink-0" style={{ backgroundColor: project.color }} />
                          )}
                          <span className="truncate">{project.title}</span>
                        </span>

                        <span className="text-[7.5px] opacity-90 z-10 shrink-0 font-mono">
                          {project.progress}%
                        </span>
                      </div>
                    </div>
                  );
                })}
              </div>

            </div>
          );
        })}
      </div>
    </div>
  );
}
