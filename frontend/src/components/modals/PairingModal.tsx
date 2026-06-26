"use client";

import React from "react";
import { Smartphone, X } from "lucide-react";

interface PairingModalProps {
  show: boolean;
  pairingCode: string;
  newDeviceName: string;
  newDeviceOs: string;
  setNewDeviceName: (v: string) => void;
  setNewDeviceOs: (v: string) => void;
  onClose: () => void;
  onPair: (e: React.FormEvent) => void;
}

export default function PairingModal({
  show,
  pairingCode,
  newDeviceName,
  newDeviceOs,
  setNewDeviceName,
  setNewDeviceOs,
  onClose,
  onPair,
}: PairingModalProps) {
  if (!show) return null;

  return (
    <div className="fixed inset-0 z-50 bg-[#08080a]/80 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="w-full max-w-md p-6 bg-[#0c0c0e] border border-[#1f1f23] rounded-lg shadow-xl relative">
        <button onClick={onClose} className="absolute right-4 top-4 text-neutral-600 hover:text-white cursor-pointer">
          <X className="h-4 w-4" />
        </button>
        <div className="flex items-center gap-2.5 border-b border-[#1f1f23] pb-3 mb-4">
          <Smartphone className="h-5 w-5 text-neutral-400" />
          <h3 className="font-title font-bold text-base text-white uppercase tracking-wider">Pair Companion Device</h3>
        </div>

        <div className="flex flex-col items-center p-4 bg-[#08080a] rounded-lg border border-[#1f1f23] text-center mb-4">
          <span className="text-[9px] text-[#7c77a6] uppercase tracking-wider font-mono">Your Pairing Code</span>
          <span className="text-xl font-bold font-mono tracking-widest accent-text select-all mt-1">{pairingCode}</span>
          <p className="text-[10px] text-mute max-w-xs mt-2 leading-relaxed">
            Enter this code on your companion device (Samsung phone or Chrome tracker extension) to sync.
          </p>
        </div>

        <form onSubmit={onPair} className="flex flex-col gap-3">
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-neutral-400 uppercase font-mono">Device Name</label>
            <input
              type="text"
              required
              value={newDeviceName}
              onChange={(e) => setNewDeviceName(e.target.value)}
              placeholder="e.g. Samsung S24"
              className="bg-[#08080a] border border-[#1f1f23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            />
          </div>
          <div className="flex flex-col gap-1">
            <label className="text-[9px] text-neutral-400 uppercase font-mono">Device OS</label>
            <select
              value={newDeviceOs}
              onChange={(e) => setNewDeviceOs(e.target.value)}
              className="bg-[#08080a] border border-[#1f1f23] rounded-lg px-3 py-1.5 text-xs text-white focus:outline-none focus:border-[#2e2e35]"
            >
              <option value="Windows">Windows</option>
              <option value="macOS">macOS</option>
              <option value="Android">Android</option>
              <option value="iOS">iOS</option>
            </select>
          </div>

          <div className="flex gap-2 justify-end mt-4">
            <button type="button" onClick={onClose} className="px-3 py-1.5 rounded-lg text-xs btn-modern cursor-pointer">
              Cancel
            </button>
            <button type="submit" className="px-3 py-1.5 rounded-lg text-xs btn-modern-active animate-pulse cursor-pointer">
              Confirm Pairing
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
