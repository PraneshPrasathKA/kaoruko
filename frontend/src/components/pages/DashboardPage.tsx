"use client";

import React from "react";
import { Alert, ChatMessage, SelectedColor, TimetableSlot } from "../types";

interface DashboardPageProps {
  selectedColor: SelectedColor;
  phoneBattery: number;
  timetable: TimetableSlot[];
  alerts: Alert[];
  activities: any[];
  chatInput: string;
  setChatInput: (value: string) => void;
  onSendChat: (e: React.FormEvent) => void;
}

export default function DashboardPage({
  selectedColor,
  phoneBattery,
  timetable,
  alerts,
  activities,
  chatInput,
  setChatInput,
  onSendChat,
}: DashboardPageProps) {
  const nextSlot = timetable.find((slot) => slot.status !== "current");

  return (
    <div className="flex flex-col gap-6">
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="obsidian-card p-4">
          <div className="obsidian-card-accent" />
          <p className="text-[10px] uppercase text-[#7c77a6] font-mono">Battery</p>
          <p className="text-2xl font-bold mt-1" style={{ color: selectedColor.accent }}>{phoneBattery}%</p>
          <p className="text-[10px] text-mute mt-1">Samsung sync live</p>
        </div>
        <div className="obsidian-card p-4">
          <div className="obsidian-card-accent" />
          <p className="text-[10px] uppercase text-[#7c77a6] font-mono">Next Timetable Slot</p>
          <p className="text-xs font-semibold text-white mt-1">{nextSlot?.task_title || "No upcoming slots"}</p>
          <p className="text-[10px] text-mute mt-1">{nextSlot?.time || "-"}</p>
        </div>
        <div className="obsidian-card p-4">
          <div className="obsidian-card-accent" />
          <p className="text-[10px] uppercase text-[#7c77a6] font-mono">Active Alerts</p>
          <p className="text-2xl font-bold mt-1 text-rose-300">{alerts.length}</p>
          <p className="text-[10px] text-mute mt-1">Needs triage</p>
        </div>
        <div className="obsidian-card p-4">
          <div className="obsidian-card-accent" />
          <p className="text-[10px] uppercase text-[#7c77a6] font-mono">Recent Activity</p>
          <p className="text-2xl font-bold mt-1 text-cyan-300">{activities.length}</p>
          <p className="text-[10px] text-mute mt-1">Events logged today</p>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <div className="border-b border-[#1f1f23] pb-3 mb-3">
            <h3 className="text-sm uppercase tracking-wider font-bold text-white">Overview Feed</h3>
            <p className="text-[10px] text-[#7c77a6] mt-0.5">Latest system events across all sections</p>
          </div>
          <div className="flex flex-col gap-2 max-h-[340px] overflow-y-auto pr-1">
            {activities.slice(0, 10).map((act: any) => (
              <div key={act.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg text-[11px]">
                <div className="flex items-center justify-between text-[9px] text-mute font-mono mb-1">
                  <span className="accent-text">{act.project}</span>
                  <span>{act.time}</span>
                </div>
                <p className="text-neutral-200">{act.detail}</p>
              </div>
            ))}
          </div>
        </div>

        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <div className="border-b border-[#1f1f23] pb-3 mb-3">
            <h3 className="text-sm uppercase tracking-wider font-bold text-white">Mini Assistant</h3>
            <p className="text-[10px] text-[#7c77a6] mt-0.5">Quick prompt without leaving overview</p>
          </div>
          <form onSubmit={onSendChat} className="flex flex-col gap-2">
            <textarea
              value={chatInput}
              onChange={(e) => setChatInput(e.target.value)}
              rows={6}
              placeholder="Ask for timetable shifts, status summaries, or quick actions..."
              className="w-full bg-[#08080a] border border-[#1f1f23] rounded-lg px-3 py-2 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
            <button type="submit" className="btn-modern-active px-3 py-2 text-xs font-semibold rounded-md cursor-pointer">
              Send to Kaoruko
            </button>
          </form>
        </div>
      </div>
    </div>
  );
}
