"use client";

import React from "react";
import { Mail, PhoneCall, AlertCircle } from "lucide-react";
import { ActivePage } from "./types";

interface NewsTickerProps {
  activePage: ActivePage;
}

export default function NewsTicker({ activePage }: NewsTickerProps) {
  if (activePage !== "dashboard") return null;

  return (
    <div className="w-full bg-[#0c0c0e]/40 border border-[#1f1f23] rounded-lg py-1.5 px-4 overflow-hidden relative mb-6">
      <div className="flex items-center gap-4 animate-marquee whitespace-nowrap text-[10px] text-[#c0bcf0] font-mono">
        <span className="flex items-center gap-1 text-emerald-400 font-semibold mr-6">
          <Mail className="h-3.5 w-3.5" /> GMAIL INTAKE:
        </span>
        <span className="mr-12">📧 Urgent email from Mercer Capital regarding API keys (Kaoruko suggests rescheduling slot t2)</span>
        <span className="flex items-center gap-1 text-indigo-400 font-semibold mr-6">
          <PhoneCall className="h-3.5 w-3.5" /> PHONE SYNC:
        </span>
        <span className="mr-12">📞 Call sync: Missed call from client Sarah Chen at 11:30 AM (Timetable rearranged)</span>
        <span className="flex items-center gap-1 text-amber-400 font-semibold mr-6">
          <AlertCircle className="h-3.5 w-3.5 animate-pulse" /> SYSTEM LOGS:
        </span>
        <span>📂 Scaffolded project template workspace files under C:\Project\personal-agent successfully.</span>
      </div>
    </div>
  );
}
