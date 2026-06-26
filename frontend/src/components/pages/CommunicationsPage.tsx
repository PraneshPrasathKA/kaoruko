"use client";

import React from "react";
import { Alert, SelectedColor } from "../types";

interface CommunicationsPageProps {
  alerts: Alert[];
  phoneNotifications: any[];
  incomingCallName: string;
  onSimulateCall: () => void;
}

export default function CommunicationsPage({
  alerts,
  phoneNotifications,
  incomingCallName,
  onSimulateCall,
}: CommunicationsPageProps) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="obsidian-card p-5">
        <div className="obsidian-card-accent" />
        <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Incoming Calls</h3>
          <button onClick={onSimulateCall} className="btn-modern-active px-2.5 py-1 text-[10px] rounded cursor-pointer">Intercept</button>
        </div>
        <div className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg">
          <p className="text-[10px] text-mute font-mono">Priority Caller</p>
          <p className="text-sm font-semibold text-white mt-1">{incomingCallName}</p>
          <p className="text-[10px] text-amber-300 mt-1">Route to timetable conflict resolver when accepted.</p>
        </div>
      </div>

      <div className="obsidian-card p-5">
        <div className="obsidian-card-accent" />
        <div className="border-b border-[#1f1f23] pb-3 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Gmail Watcher Preview</h3>
        </div>
        <div className="flex flex-col gap-2">
          {alerts.slice(0, 4).map((alert) => (
            <div key={alert.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
              <p className="text-[10px] text-mute font-mono">{alert.monitored_project_name}</p>
              <p className="text-xs font-semibold text-white mt-1">{alert.title}</p>
              <p className="text-[10px] text-neutral-300 mt-1 line-clamp-2">{alert.description}</p>
            </div>
          ))}
        </div>
      </div>

      <div className="obsidian-card p-5">
        <div className="obsidian-card-accent" />
        <div className="border-b border-[#1f1f23] pb-3 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Notification Feed</h3>
        </div>
        <div className="flex flex-col gap-2 max-h-[380px] overflow-y-auto pr-1">
          {phoneNotifications.map((n: any) => (
            <div key={n.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
              <div className="flex justify-between text-[9px] text-mute font-mono">
                <span>{n.app}</span>
                <span>{n.time}</span>
              </div>
              <p className="text-[11px] text-neutral-200 mt-1">{n.text}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
