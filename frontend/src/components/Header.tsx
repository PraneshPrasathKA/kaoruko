"use client";

import React from "react";
import { Bot, Database, Menu } from "lucide-react";
import { AccentColor, SelectedColor } from "./types";

interface HeaderProps {
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
  supabaseConnected: boolean;
  selectedColor: SelectedColor;
  onOpenConfig: () => void;
  onToggleSidebar: () => void;
}

export default function Header({
  accentColor,
  setAccentColor,
  supabaseConnected,
  selectedColor,
  onOpenConfig,
  onToggleSidebar,
}: HeaderProps) {
  return (
    <header className="w-full h-[64px] px-4 md:px-6 flex items-center justify-between gap-3 border-b border-[#1f1f23]">
      <div className="flex items-center gap-2">
        <button onClick={onToggleSidebar} className="md:hidden p-1.5 btn-modern rounded-md">
          <Menu className="h-4 w-4 text-neutral-300" />
        </button>
        <div className="flex items-center gap-3">
          <div className="h-6 w-6 rounded bg-neutral-900 border border-neutral-800 flex items-center justify-center">
            <Bot className="h-4.5 w-4.5 text-white animate-pulse" />
          </div>
          <span className="font-semibold text-base tracking-widest bg-gradient-to-r from-white to-[#a1a1aa] bg-clip-text text-transparent">
            KAORUKO SYSTEM
          </span>
          <span className="text-[9px] border border-neutral-800 text-neutral-400 px-1.5 py-0.2 rounded font-mono">v2.1_CONSOLE</span>
        </div>
      </div>

      <div className="flex items-center gap-2 text-xs">
        {/* Accent color switcher */}
        <div className="flex items-center gap-2 bg-[#0c0c0e] border border-[#1f1f23] px-2.5 py-1 rounded-lg">
          <span className="text-[10px] text-mute uppercase font-mono">Accent:</span>
          {(["emerald", "amber", "indigo"] as AccentColor[]).map((color) => (
            <button
              key={color}
              onClick={() => setAccentColor(color)}
              className={`h-3 w-3 rounded-full cursor-pointer transition-all ${accentColor === color ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
              style={{
                backgroundColor: color === "emerald" ? "#10b981" : color === "amber" ? "#f59e0b" : "#6366f1",
              }}
            />
          ))}
        </div>

        {/* DB status indicator */}
        <div
          onClick={onOpenConfig}
          className="flex items-center gap-2 cursor-pointer bg-[#0c0c0e] border border-[#1f1f23] px-2.5 py-1.5 text-xs text-[#c0bcf0] rounded-lg"
        >
          <Database className="h-3.5 w-3.5" />
          <div className={`h-1.5 w-1.5 rounded-full ${supabaseConnected ? "bg-[#10b981] animate-pulse" : "bg-amber-500"}`} />
        </div>
      </div>
    </header>
  );
}
