"use client";

import React from "react";
import { PhoneCall } from "lucide-react";

interface IncomingCallOverlayProps {
  active: boolean;
  callerName: string;
  onIgnore: () => void;
  onAcceptAndRearrange: () => void;
}

export default function IncomingCallOverlay({
  active,
  callerName,
  onIgnore,
  onAcceptAndRearrange,
}: IncomingCallOverlayProps) {
  if (!active) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#08080a]/90 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md p-6 bg-[#0c0c0e] border border-red-950 rounded-lg shadow-xl text-center relative animate-pulse">
        <div className="h-12 w-12 rounded-full bg-red-950/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4 text-red-400">
          <PhoneCall className="h-6 w-6 animate-bounce" />
        </div>

        <span className="text-[10px] text-red-400 font-mono tracking-widest block uppercase mb-1">
          Incoming Mobile Sync Call
        </span>
        <h2 className="text-xl font-bold text-white tracking-wide">{callerName}</h2>
        <p className="text-xs text-mute max-w-xs mx-auto mt-2 leading-relaxed">
          Kaoruko phone link has intercepted an active incoming call. Answering will automatically shift conflicting daily
          slots dynamically.
        </p>

        <div className="flex gap-3 justify-center mt-6">
          <button
            onClick={onIgnore}
            className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs rounded-md hover:bg-neutral-800 hover:text-white cursor-pointer"
          >
            Ignore
          </button>
          <button
            onClick={onAcceptAndRearrange}
            className="px-4 py-2 bg-red-950/20 border border-red-500 text-red-300 text-xs rounded-md hover:bg-red-500 hover:text-black cursor-pointer"
          >
            Sync &amp; Rearrange
          </button>
        </div>
      </div>
    </div>
  );
}
