"use client";

import React from "react";
import { Settings, X } from "lucide-react";

interface ConfigModalProps {
  show: boolean;
  tempUrl: string;
  tempAnonKey: string;
  setTempUrl: (v: string) => void;
  setTempAnonKey: (v: string) => void;
  onClose: () => void;
  onSave: () => void;
}

export default function ConfigModal({
  show,
  tempUrl,
  tempAnonKey,
  setTempUrl,
  setTempAnonKey,
  onClose,
  onSave,
}: ConfigModalProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#08080a]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md p-6 bg-[#0c0c0e] border border-[#1f1f23] rounded-lg shadow-xl relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-neutral-600 hover:text-white cursor-pointer">
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2.5 border-b border-[#1f1f23] pb-3 mb-4">
          <Settings className="h-5 w-5 text-neutral-400" />
          <h3 className="font-title font-bold text-base text-white uppercase tracking-wider">Database Configurations</h3>
        </div>

        <p className="text-xs text-mute mb-4">Configure credentials to sync with your Supabase cloud project.</p>

        <div className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-[#7c77a6] uppercase font-mono">NEXT_PUBLIC_SUPABASE_URL</label>
            <input
              type="text"
              value={tempUrl}
              onChange={(e) => setTempUrl(e.target.value)}
              placeholder="https://xxx.supabase.co"
              className="bg-[#08080a] border border-[#1f1f23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-[#7c77a6] uppercase font-mono">NEXT_PUBLIC_SUPABASE_ANON_KEY</label>
            <input
              type="password"
              value={tempAnonKey}
              onChange={(e) => setTempAnonKey(e.target.value)}
              placeholder="sb_publishable_..."
              className="bg-[#08080a] border border-[#1f1f23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
          </div>
        </div>

        <div className="flex items-center justify-between gap-4 mt-6">
          <span className="text-[10px] text-mute">Stored in `.env.local`</span>
          <div className="flex gap-2">
            <button onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs btn-modern cursor-pointer">
              Cancel
            </button>
            <button onClick={onSave} className="px-3 py-1.5 rounded-lg text-xs btn-modern-active cursor-pointer">
              Link Database
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
