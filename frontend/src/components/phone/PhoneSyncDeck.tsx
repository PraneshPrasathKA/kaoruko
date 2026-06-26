"use client";

import React from "react";
import { Smartphone, PhoneCall, Plus, Battery, Wifi } from "lucide-react";
import { SelectedColor } from "../types";

interface PhoneSyncDeckProps {
  phoneBattery: number;
  phoneCharging: boolean;
  phoneSignal: string;
  phoneFocusMode: string;
  phoneNotifications: any[];
  phoneAppsUsage: { name: string; duration: string; status: string }[];
  selectedColor: SelectedColor;
  onSimulateCall: () => void;
  onPushNotification: () => void;
}

export default function PhoneSyncDeck({
  phoneBattery,
  phoneCharging,
  phoneSignal,
  phoneFocusMode,
  phoneNotifications,
  phoneAppsUsage,
  selectedColor,
  onSimulateCall,
  onPushNotification,
}: PhoneSyncDeckProps) {
  return (
    <div className="obsidian-card p-6">
      <div className="obsidian-card-accent" />
      <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
        <div className="flex items-center gap-2">
          <Smartphone className="h-4.5 w-4.5 accent-text animate-pulse" />
          <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Samsung Phone Sync</h3>
        </div>
        <div className="flex gap-1.5">
          <button onClick={onSimulateCall} title="Simulate Call Sync" className="p-1.5 btn-modern text-white rounded-md cursor-pointer">
            <PhoneCall className="h-3.5 w-3.5" />
          </button>
          <button onClick={onPushNotification} title="Sync Telemetry" className="p-1.5 btn-modern text-white rounded-md cursor-pointer">
            <Plus className="h-3.5 w-3.5" />
          </button>
        </div>
      </div>

      {/* Diagnostic stats */}
      <div className="grid grid-cols-2 gap-2 bg-[#08080a] p-3 rounded-lg border border-[#1f1f23] mb-4 text-xs font-sans">
        <div className="flex items-center gap-2">
          <Battery className="h-4 w-4 text-emerald-500" />
          <div>
            <span className="text-[8px] text-mute uppercase font-mono block">Battery</span>
            <span className="font-semibold text-white">
              {phoneBattery}% {phoneCharging ? "⚡" : ""}
            </span>
          </div>
        </div>
        <div className="flex items-center gap-2">
          <Wifi className="h-4 w-4 accent-text" />
          <div>
            <span className="text-[8px] text-mute uppercase font-mono block">Sync Signal</span>
            <span className="font-semibold text-white">{phoneSignal}</span>
          </div>
        </div>
        <div className="col-span-2 pt-2 border-t border-[#1f1f23] mt-2 text-[9px] text-mute flex justify-between font-mono">
          <span>
            Active Profile: <strong>{phoneFocusMode}</strong>
          </span>
          <span className="accent-text flex items-center gap-1">
            <span
              className="h-1.5 w-1.5 rounded-full animate-pulse"
              style={{ backgroundColor: selectedColor.accent }}
            />
            Live sync
          </span>
        </div>
      </div>

      {/* App usage */}
      <span className="text-[9px] text-mute uppercase tracking-wider block mb-2 font-mono">Companion Apps Usage Metrics</span>
      <div className="flex flex-col gap-1.5 mb-4">
        {phoneAppsUsage.map((app, i) => (
          <div key={i} className="flex justify-between items-center text-[11px] p-2 bg-[#08080a] border border-[#1f1f23] rounded-lg">
            <span className="font-medium text-white">{app.name}</span>
            <div className="flex items-center gap-2">
              <span className="font-mono text-mute">{app.duration}</span>
              <span className={`h-1.5 w-1.5 rounded-full ${app.status === "Active" ? "bg-[#10b981] animate-pulse" : "bg-neutral-700"}`} />
            </div>
          </div>
        ))}
      </div>

      {/* Notifications */}
      <span className="text-[9px] text-mute uppercase tracking-wider block mb-2 font-mono">Synced Notification Feed</span>
      <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto pr-1">
        {phoneNotifications.map((n: any) => (
          <div key={n.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
            <div className="flex justify-between text-[9px] text-mute mb-1 font-mono">
              <span className="font-bold accent-text">{n.app}</span>
              <span>{n.time}</span>
            </div>
            <p className="text-[10px] text-white font-mono leading-normal">{n.text}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
