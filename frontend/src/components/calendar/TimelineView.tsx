"use client";

import React, { useMemo } from "react";
import { useCalendar } from "../../hooks/useCalendar";
import { Project } from "../../types/calendar/project";
import { CalendarDays, BarChart2, Layers } from "lucide-react";

interface TimelineViewProps {
  onProjectClick: (project: Project) => void;
}

const DAY_WIDTH_PX = 32; // width of 1 day cell in Gantt

export default function TimelineView({ onProjectClick }: TimelineViewProps) {
  const {
    currentDate,
    filteredProjects,
    draggedItem,
    rescheduleItem,
    setDraggedItem,
  } = useCalendar();

  // Helper: Format to YYYY-MM-DD
  const toISODate = (d: Date) => {
    return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
  };

  // ─── 1. Build a 60-day horizontal timeline grid range starting from 1st of navigated month ───
  const timelineDates = useMemo(() => {
    const dates: Date[] = [];
    const base = new Date(currentDate.getFullYear(), currentDate.getMonth(), 1);
    
    for (let i = 0; i < 60; i++) {
      const d = new Date(base);
      d.setDate(base.getDate() + i);
      dates.push(d);
    }
    return dates;
  }, [currentDate]);

  const startDateBound = timelineDates[0];
  const endDateBound = timelineDates[59];

  // Group days into months for drawing monthly banners in Gantt header
  const timelineMonths = useMemo(() => {
    const groups: { monthLabel: string; span: number }[] = [];
    const months = [
      "January", "February", "March", "April", "May", "June",
      "July", "August", "September", "October", "November", "December"
    ];

    let currentMonth = -1;
    let currentGroup: { monthLabel: string; span: number } | null = null;

    timelineDates.forEach((date) => {
      const m = date.getMonth();
      if (m !== currentMonth) {
        currentMonth = m;
        currentGroup = {
          monthLabel: `${months[m]} ${date.getFullYear()}`,
          span: 0,
        };
        groups.push(currentGroup);
      }
      if (currentGroup) {
        currentGroup.span++;
      }
    });

    return groups;
  }, [timelineDates]);

  // ─── 2. Drag and Drop handlers for Rescheduling Project Bounds ────────────────
  const handleDragOver = (e: React.DragEvent) => {
    e.preventDefault();
  };

  const handleDrop = (e: React.DragEvent, targetDate: Date) => {
    e.preventDefault();
    if (!draggedItem || draggedItem.type !== "project") return;
    rescheduleItem(draggedItem.id, draggedItem.type, targetDate);
    setDraggedItem(null);
  };

  return (
    <div className="flex-1 flex flex-col bg-black text-xs font-mono select-none overflow-hidden">
      
      {/* Scrollable gantt workspace wrapper */}
      <div className="flex-1 flex overflow-x-auto overflow-y-auto no-scrollbar">
        
        {/* Row Sticky Left Column: Project list */}
        <div className="w-52 shrink-0 border-r border-[#1f1f23] bg-[#050507] flex flex-col z-20 sticky left-0 shadow-[4px_0_12px_rgba(0,0,0,0.8)]">
          <div className="h-16 border-b border-[#1f1f23] flex items-center px-4 shrink-0 uppercase text-[9px] font-black text-neutral-500 tracking-wider">
            Project List
          </div>
          <div className="flex-1 flex flex-col">
            {filteredProjects.length === 0 ? (
              <div className="p-4 text-[9px] text-neutral-600 uppercase text-center font-bold">
                No Active Projects
              </div>
            ) : (
              filteredProjects.map((p) => (
                <div
                  key={p.id}
                  onClick={() => onProjectClick(p)}
                  className="h-14 border-b border-[#1f1f23]/60 px-4 flex items-center gap-2.5 cursor-pointer hover:bg-neutral-900/40 active:scale-[0.99] transition-all"
                >
                  <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                  <span className="truncate text-[10px] font-black uppercase text-white tracking-wide">
                    {p.title}
                  </span>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Scaled scrolling calendar rows timeline grid area */}
        <div className="flex-1 flex flex-col min-w-max relative bg-[#070709]/10">
          
          {/* Header row 1: Months display banners */}
          <div className="h-8 border-b border-[#1f1f23] flex bg-[#050507]/80 shrink-0">
            {timelineMonths.map((m, idx) => (
              <div
                key={idx}
                style={{ width: `${m.span * DAY_WIDTH_PX}px` }}
                className="h-full border-r border-[#1f1f23]/40 flex items-center justify-center font-black uppercase tracking-wider text-[8px] text-neutral-400 select-none bg-black/40"
              >
                {m.monthLabel}
              </div>
            ))}
          </div>

          {/* Header row 2: Day Numbers timeline grid */}
          <div className="h-8 border-b border-[#1f1f23] flex bg-[#030304]/60 shrink-0">
            {timelineDates.map((date, idx) => {
              const isToday = toISODate(date) === toISODate(new Date());
              return (
                <div
                  key={idx}
                  style={{ width: `${DAY_WIDTH_PX}px` }}
                  className="h-full border-r border-[#1f1f23]/10 flex flex-col items-center justify-center shrink-0"
                >
                  <span className={`text-[8.5px] font-black leading-none ${
                    isToday ? "text-[#10B981] animate-pulse" : "text-neutral-500"
                  }`}>
                    {date.getDate()}
                  </span>
                </div>
              );
            })}
          </div>

          {/* Rows data grids */}
          <div className="flex-1 relative flex flex-col">
            {filteredProjects.map((p) => {
              const pStart = new Date(p.startDate);
              const pEnd = new Date(p.endDate);

              // Calculate left offset & width pixels in Gantt grid boundaries
              let leftPx = 0;
              let widthPx = 0;
              let isVisible = false;

              if (pEnd >= startDateBound && pStart <= endDateBound) {
                isVisible = true;
                const startIndex = timelineDates.findIndex((d) => toISODate(d) === toISODate(pStart));
                const endIndex = timelineDates.findIndex((d) => toISODate(d) === toISODate(pEnd));

                const startIdx = startIndex !== -1 ? startIndex : 0;
                const endIdx = endIndex !== -1 ? endIndex : 59;
                const spanDays = endIdx - startIdx + 1;

                leftPx = startIdx * DAY_WIDTH_PX;
                widthPx = spanDays * DAY_WIDTH_PX;
              }

              return (
                <div
                  key={p.id}
                  onDragOver={handleDragOver}
                  onDrop={(e) => handleDrop(e, startDateBound)}
                  className="h-14 border-b border-[#1f1f23]/30 flex items-center relative hover:bg-neutral-900/[0.05] transition-colors"
                >
                  {/* Vertical lines grid divider markers */}
                  {timelineDates.map((_, idx) => (
                    <div
                      key={idx}
                      style={{
                        left: `${idx * DAY_WIDTH_PX}px`,
                        width: `${DAY_WIDTH_PX}px`,
                      }}
                      className="absolute top-0 bottom-0 border-r border-[#1f1f23]/10 pointer-events-none"
                    />
                  ))}

                  {/* Horizontal visual Project Bar Segment */}
                  {isVisible && (
                    <div
                      onClick={() => onProjectClick(p)}
                      style={{
                        left: `${leftPx + 4}px`,
                        width: `${widthPx - 8}px`,
                        backgroundColor: `${p.color}15`,
                        borderColor: `${p.color}45`,
                        color: p.color,
                        boxShadow: `0 0 12px ${p.color}05`,
                      }}
                      className="absolute h-8 border rounded-lg flex items-center justify-between px-3 cursor-pointer hover:scale-[1.002] hover:brightness-110 active:scale-[0.99] transition-all select-none overflow-hidden"
                    >
                      {/* Background Visual progress bar fill inside Gantt row pill */}
                      <div
                        style={{ width: `${p.progress}%`, backgroundColor: p.color }}
                        className="absolute left-0 top-0 bottom-0 opacity-[0.06] pointer-events-none transition-all duration-500"
                      />

                      <div className="flex items-center gap-2 truncate z-10 font-bold">
                        <span className="h-2 w-2 rounded-full shrink-0" style={{ backgroundColor: p.color }} />
                        <span className="truncate uppercase text-[9.5px] text-white tracking-wide">
                          {p.title}
                        </span>
                      </div>

                      <div className="flex items-center gap-2 z-10 shrink-0 text-[8px] font-bold">
                        <span className="opacity-60 bg-black/60 px-1.5 py-0.5 rounded border border-neutral-900">
                          {p.progress}% Done
                        </span>
                      </div>
                    </div>
                  )}
                </div>
              );
            })}
          </div>

        </div>

      </div>

      {/* Footer calendar stats overview */}
      <div className="h-10 bg-[#070709] border-t border-[#1f1f23] flex items-center px-5 gap-5 shrink-0 select-none text-[8.5px] uppercase font-bold text-neutral-500 font-sans tracking-widest">
        <div className="flex items-center gap-1.5">
          <Layers className="h-3.5 w-3.5 text-[#10B981]" />
          <span>Active Projects timeline overview</span>
        </div>
        <div className="h-3.5 w-px bg-neutral-900" />
        <div className="flex items-center gap-1.5">
          <CalendarDays className="h-3.5 w-3.5" />
          <span>Horizontal scrolling timeline</span>
        </div>
      </div>

    </div>
  );
}
