"use client";

import React from "react";
import { SelectedColor } from "../types";

interface LearningPageProps {
  learningTargets: string[];
  emergingRadar: { title: string; detail: string; urgency: string }[];
  selectedColor: SelectedColor;
}

export default function LearningPage({ learningTargets, emergingRadar, selectedColor }: LearningPageProps) {
  const videos = [
    { title: "Supabase Realtime Syncing in React", channel: "ByteGrad", progress: 84 },
    { title: "Advanced DAX Modeling in Power BI", channel: "Avi Singh - Power BI Pro", progress: 95 },
    { title: "Getting Started with Ollama & Mistral 7B", channel: "NetworkChuck", progress: 100 },
    { title: "Next.js App Router Crash Course", channel: "JavaScript Mastery", progress: 40 },
  ];

  return (
    <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
      <div className="xl:col-span-2 obsidian-card p-5">
        <div className="obsidian-card-accent" />
        <div className="border-b border-[#1f1f23] pb-3 mb-3">
          <h3 className="text-xs font-bold uppercase tracking-wider text-white">YouTube Learning Progress</h3>
        </div>
        <div className="flex flex-col gap-2.5">
          {videos.map((video) => (
            <div key={video.title} className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg">
              <div className="flex items-center justify-between">
                <div>
                  <p className="text-xs font-semibold text-white">{video.title}</p>
                  <p className="text-[10px] text-mute mt-0.5">{video.channel}</p>
                </div>
                <p className="text-[10px] text-white font-mono">{video.progress}%</p>
              </div>
              <div className="w-full mt-2 bg-[#0c0c0e] h-1 rounded-full border border-[#1f1f23] overflow-hidden">
                <div className="h-full rounded-full" style={{ width: `${video.progress}%`, backgroundColor: selectedColor.accent }} />
              </div>
            </div>
          ))}
        </div>
      </div>

      <div className="flex flex-col gap-6">
        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <div className="border-b border-[#1f1f23] pb-3 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Skill Spectrum</h3>
          </div>
          <div className="flex flex-col gap-2">
            {learningTargets.map((target) => (
              <div key={target} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg text-[11px] text-neutral-200">
                {target}
              </div>
            ))}
          </div>
        </div>

        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <div className="border-b border-[#1f1f23] pb-3 mb-3">
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Emerging Radar Targets</h3>
          </div>
          <div className="flex flex-col gap-2">
            {emergingRadar.map((target) => (
              <div key={target.title} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
                <div className="flex items-center justify-between">
                  <p className="text-[11px] text-white font-semibold">{target.title}</p>
                  <span className="text-[9px] font-mono text-neutral-300">{target.urgency}</span>
                </div>
                <p className="text-[10px] text-mute mt-1">{target.detail}</p>
              </div>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}
