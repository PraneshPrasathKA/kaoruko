"use client";

import React from "react";
import PhoneSyncDeck from "../phone/PhoneSyncDeck";
import { Device, SelectedColor } from "../types";

interface DeviceHubPageProps {
  devices: Device[];
  phoneBattery: number;
  phoneCharging: boolean;
  phoneSignal: string;
  phoneFocusMode: string;
  phoneNotifications: any[];
  phoneAppsUsage: { name: string; duration: string; status: string }[];
  selectedColor: SelectedColor;
  onSimulateCall: () => void;
  onPushNotification: () => void;
  onOpenPairing: () => void;
}

export default function DeviceHubPage({
  devices,
  phoneBattery,
  phoneCharging,
  phoneSignal,
  phoneFocusMode,
  phoneNotifications,
  phoneAppsUsage,
  selectedColor,
  onSimulateCall,
  onPushNotification,
  onOpenPairing,
}: DeviceHubPageProps) {
  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-start">
      <div className="xl:col-span-2">
        <PhoneSyncDeck
          phoneBattery={phoneBattery}
          phoneCharging={phoneCharging}
          phoneSignal={phoneSignal}
          phoneFocusMode={phoneFocusMode}
          phoneNotifications={phoneNotifications}
          phoneAppsUsage={phoneAppsUsage}
          selectedColor={selectedColor}
          onSimulateCall={onSimulateCall}
          onPushNotification={onPushNotification}
        />
      </div>

      <div className="obsidian-card p-5">
        <div className="obsidian-card-accent" />
        <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">Paired Devices</h3>
          <button onClick={onOpenPairing} className="btn-modern px-2.5 py-1 text-[10px] rounded cursor-pointer">
            + Pair
          </button>
        </div>
        <div className="flex flex-col gap-2">
          {devices.map((device) => (
            <div key={device.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
              <p className="text-xs font-semibold text-white">{device.device_name}</p>
              <div className="flex items-center justify-between mt-1 text-[10px] text-mute font-mono">
                <span>{device.os}</span>
                <span className="flex items-center gap-1.5">
                  <span className={`h-1.5 w-1.5 rounded-full ${device.is_active ? "bg-emerald-500" : "bg-neutral-600"}`} />
                  {device.is_active ? "active" : "idle"}
                </span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
