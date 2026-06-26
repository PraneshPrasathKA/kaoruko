"use client";

import React from "react";
import { AlertCircle } from "lucide-react";
import { Alert, ActivePage } from "./types";

interface AlertsBannerProps {
  alerts: Alert[];
  activePage: ActivePage;
  onSnooze: (id: string) => void;
  onResolve: (id: string) => void;
}

export default function AlertsBanner({ alerts, activePage, onSnooze, onResolve }: AlertsBannerProps) {
  if (alerts.length === 0 || activePage !== "dashboard") return null;

  return (
    <section className="max-w-7xl mx-auto w-full mb-6 flex flex-col gap-3">
      {alerts.map((alert) => (
        <div
          key={alert.id}
          className={`p-4 obsidian-card border-l-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4 animate-slide-down ${
            alert.severity === "critical"
              ? "border-l-rose-500/80 bg-rose-950/10"
              : "border-l-amber-500/80 bg-amber-950/10"
          }`}
        >
          <div className="obsidian-card-accent" />
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 mt-0.5 text-rose-400 flex-shrink-0" />
            <div>
              <div className="flex items-center gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider text-cyan-300">
                  {alert.monitored_project_name}
                </span>
                <span className="text-[9px] px-1.5 py-0.5 rounded font-mono font-medium bg-rose-500/20 text-rose-300">
                  {alert.severity}
                </span>
              </div>
              <h4 className="font-semibold text-sm mt-0.5 text-white">{alert.title}</h4>
              <p className="text-xs text-[#c0bcf0] mt-1">{alert.description}</p>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <button onClick={() => onSnooze(alert.id)} className="px-2.5 py-1.5 text-xs btn-modern">
              Snooze
            </button>
            <button
              onClick={() => onResolve(alert.id)}
              className="px-2.5 py-1.5 text-xs bg-emerald-600/10 border border-emerald-500/20 text-emerald-300 hover:bg-emerald-600/35 cursor-pointer rounded-md"
            >
              Resolve
            </button>
          </div>
        </div>
      ))}
    </section>
  );
}
