"use client";

import React from "react";
import { Sliders, Bot, CheckCircle, Sparkles } from "lucide-react";
import { FeatureItem, AiPersonality, SelectedColor } from "../types";

interface FeatureMatrixProps {
  features: FeatureItem[];
  aiPersonality: AiPersonality;
  setAiPersonality: (p: AiPersonality) => void;
  onToggleFeature: (id: string) => void;
  onPlanRoadmap: (name: string) => void;
}

export default function FeatureMatrix({
  features,
  aiPersonality,
  setAiPersonality,
  onToggleFeature,
  onPlanRoadmap,
}: FeatureMatrixProps) {
  return (
    <div className="obsidian-card p-6">
      <div className="obsidian-card-accent" />
      <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
        <div className="flex items-center gap-2.5">
          <Sliders className="h-5 w-5 accent-text animate-pulse" />
          <div>
            <h3 className="font-title text-sm font-bold text-white uppercase tracking-wider">
              Kaoruko Core Neural Feature Matrix
            </h3>
            <span className="text-[9px] font-mono text-[#7c77a6] block uppercase tracking-wider mt-0.5">
              Control active pipelines &amp; custom coach profiles
            </span>
          </div>
        </div>
      </div>

      {/* Personality Sub-Console */}
      <div className="bg-[#08080a] border border-[#1f1f23] rounded-lg p-4 mb-4 flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3">
          <div className="h-10 w-10 rounded-lg bg-neutral-900 border border-neutral-800 flex items-center justify-center text-white">
            <Bot className="h-5 w-5" />
          </div>
          <div>
            <span className="text-[9px] text-[#7c77a6] uppercase font-mono block">AI Coach Personality Profile</span>
            <h4 className="text-xs font-bold text-white uppercase tracking-wider mt-0.5">
              {aiPersonality === "coordinator"
                ? "⚙️ Direct Coordinator"
                : aiPersonality === "strategist"
                ? "⚡ Creative Strategist"
                : "💖 Empathic Companion"}
            </h4>
          </div>
        </div>

        <div className="flex items-center gap-2">
          {(["coordinator", "strategist", "empath"] as AiPersonality[]).map((profile) => (
            <button
              key={profile}
              onClick={() => setAiPersonality(profile)}
              className={`px-3 py-1.5 rounded-lg text-[9px] font-bold uppercase tracking-wider transition-all cursor-pointer ${
                aiPersonality === profile
                  ? "btn-modern-active"
                  : "bg-[#121214] border border-[#27272a] text-[#7c77a6] hover:text-white"
              }`}
            >
              {profile}
            </button>
          ))}
        </div>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
        {/* Core Pipelines */}
        <div className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-300 border-b border-[#1f1f23] pb-1.5 mb-1 flex items-center gap-1.5">
            <CheckCircle className="h-3.5 w-3.5 accent-text" />
            Active Core Pipelines
          </h4>
          {features
            .filter((f) => f.category === "core")
            .map((feat) => (
              <div
                key={feat.id}
                className={`p-3 bg-[#08080a] border rounded-lg flex items-center justify-between gap-3 transition-all ${
                  feat.status === "disabled" ? "border-neutral-900 opacity-55" : "border-[#1f1f23] hover:border-[#2e2e35]"
                }`}
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-white truncate block">{feat.name}</span>
                    <span
                      className={`text-[7px] font-mono uppercase px-1 rounded ${
                        feat.status === "active" || feat.status === "connected"
                          ? "bg-emerald-500/10 text-emerald-400"
                          : feat.status === "syncing"
                          ? "bg-amber-500/10 text-amber-400 animate-pulse"
                          : "bg-[#7c77a6]/10 text-[#c0bcf0]"
                      }`}
                    >
                      {feat.status}
                    </span>
                  </div>
                  <p className="text-[9px] text-[#c0bcf0] mt-0.5 line-clamp-1">{feat.description}</p>
                </div>

                <div className="relative inline-flex items-center flex-shrink-0">
                  <input
                    type="checkbox"
                    checked={feat.status !== "disabled"}
                    onChange={() => onToggleFeature(feat.id)}
                    className="sr-only peer"
                    id={`toggle-${feat.id}`}
                  />
                  <label
                    htmlFor={`toggle-${feat.id}`}
                    className="w-7 h-4 bg-neutral-900 rounded-full border border-neutral-800 peer-checked:bg-neutral-800 peer-checked:border-[#27272a] cursor-pointer transition-all after:content-[''] after:absolute after:top-1 after:left-1 after:bg-neutral-600 peer-checked:after:bg-[#f4f4f5] after:rounded-full after:h-2 after:w-2 after:transition-all peer-checked:after:translate-x-3"
                  />
                </div>
              </div>
            ))}
        </div>

        {/* Roadmap Upgrades */}
        <div className="flex flex-col gap-3">
          <h4 className="text-[10px] font-bold uppercase tracking-wider text-neutral-300 border-b border-[#1f1f23] pb-1.5 mb-1 flex items-center gap-1.5">
            <Sparkles className="h-3.5 w-3.5 accent-text" />
            Future Roadmap Upgrades
          </h4>
          {features
            .filter((f) => f.category === "roadmap")
            .map((feat) => (
              <div
                key={feat.id}
                className="p-3 bg-[#08080a] border border-[#1f1f23] hover:border-[#2e2e35] rounded-lg flex items-center justify-between gap-3 transition-all"
              >
                <div className="min-w-0">
                  <div className="flex items-center gap-1.5">
                    <span className="text-[11px] font-bold text-white truncate block">{feat.name}</span>
                    <span className="text-[7px] font-mono uppercase px-1 rounded bg-neutral-900 text-neutral-400">
                      {feat.status}
                    </span>
                  </div>
                  <p className="text-[9px] text-[#c0bcf0] mt-0.5 line-clamp-1">{feat.description}</p>
                </div>
                {feat.status === "roadmap" ? (
                  <button
                    onClick={() => onPlanRoadmap(feat.name)}
                    className="px-2.5 py-1 rounded text-[8px] btn-modern cursor-pointer font-medium flex-shrink-0"
                  >
                    + Plan
                  </button>
                ) : (
                  <span className="text-[8px] accent-text font-semibold font-mono flex-shrink-0">Running</span>
                )}
              </div>
            ))}
        </div>
      </div>
    </div>
  );
}
