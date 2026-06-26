"use client";

import React from "react";
import { Event } from "../../types/calendar/event";
import { Clock, HelpCircle, AlertCircle, Bookmark } from "lucide-react";
import { useCalendarStore } from "../../store/calendarStore";

interface EventCardProps {
  event: Event;
  onClick?: () => void;
  compact?: boolean;
}

export default function EventCard({ event, onClick, compact = false }: EventCardProps) {
  const { setDraggedItem } = useCalendarStore();

  const handleDragStart = (e: React.DragEvent) => {
    e.dataTransfer.setData("text/plain", event.id);
    e.dataTransfer.effectAllowed = "move";
    setDraggedItem({ id: event.id, type: "event" });
  };

  const handleDragEnd = () => {
    setDraggedItem(null);
  };

  const colorStyle = event.color || "#a78bfa";
  const startStr = event.start.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
  const endStr = event.end.toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });

  const getIcon = () => {
    switch (event.type) {
      case "meeting":
        return <Clock className="h-3 w-3 shrink-0" />;
      case "reminder":
        return <AlertCircle className="h-3 w-3 shrink-0" />;
      default:
        return <Bookmark className="h-3 w-3 shrink-0" />;
    }
  };

  if (compact) {
    return (
      <div
        draggable
        onDragStart={handleDragStart}
        onDragEnd={handleDragEnd}
        onClick={onClick}
        className="px-2 py-1 rounded-lg border text-[9px] cursor-pointer select-none hover:scale-[1.02] active:scale-95 transition-all truncate font-mono flex items-center gap-1 leading-none w-full"
        style={{
          backgroundColor: `${colorStyle}15`,
          borderColor: `${colorStyle}35`,
          color: colorStyle,
        }}
        title={`${event.title} (${startStr} - ${endStr})`}
      >
        <span className="h-1 w-1 rounded-full" style={{ backgroundColor: colorStyle }} />
        <span className="truncate max-w-[80px] font-bold text-white">{event.title}</span>
        <span className="text-[7.5px] opacity-60 font-medium font-sans">({startStr})</span>
      </div>
    );
  }

  return (
    <div
      draggable
      onDragStart={handleDragStart}
      onDragEnd={handleDragEnd}
      onClick={onClick}
      className="p-3 rounded-xl border cursor-pointer select-none hover:scale-[1.01] active:scale-99 transition-all font-mono text-[10px] flex flex-col gap-2 relative overflow-hidden group shadow-lg"
      style={{
        backgroundColor: `${colorStyle}0a`,
        borderColor: `${colorStyle}20`,
        color: colorStyle,
        boxShadow: `0 4px 20px rgba(0,0,0,0.6), 0 0 10px ${colorStyle}05`,
      }}
    >
      <div 
        className="absolute left-0 top-0 bottom-0 w-1 rounded-l-xl transition-all group-hover:w-1.5" 
        style={{ backgroundColor: colorStyle }} 
      />

      <div className="flex justify-between items-start pl-1 gap-2 leading-snug">
        <span className="font-black text-white text-xs leading-normal line-clamp-2 uppercase tracking-wide group-hover:text-white transition-all">
          {event.title}
        </span>
        <div className="p-1 rounded bg-black/40 border border-neutral-900 shrink-0">
          {getIcon()}
        </div>
      </div>

      {event.description && (
        <p className="text-[9px] text-neutral-400 pl-1 leading-normal font-sans line-clamp-2">
          {event.description}
        </p>
      )}

      <div className="flex items-center justify-between pl-1 border-t border-neutral-900/60 pt-2 text-[8px] opacity-75 font-semibold font-sans">
        <span className="uppercase tracking-wider font-bold" style={{ color: colorStyle }}>
          {event.type}
        </span>
        <span className="text-neutral-500 font-mono">
          {startStr} – {endStr}
        </span>
      </div>
    </div>
  );
}
