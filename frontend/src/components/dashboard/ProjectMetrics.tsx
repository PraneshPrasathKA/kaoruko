"use client";

import React from "react";
import { TrendingUp } from "lucide-react";
import { ProjectProgress, SelectedColor } from "../types";

interface ProjectMetricsProps {
  projectsProgress: ProjectProgress[];
  selectedColor: SelectedColor;
  onSimulateEdit: (id: string) => void;
  onSimulateCommit: (id: string) => void;
}

export default function ProjectMetrics({
  projectsProgress,
  selectedColor,
  onSimulateEdit,
  onSimulateCommit,
}: ProjectMetricsProps) {
  return (
    <div className="obsidian-card p-6">
      <div className="obsidian-card-accent" />
      <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
        <div className="flex items-center gap-2">
          <TrendingUp className="h-5 w-5 accent-text" />
          <h3 className="font-title text-base font-bold text-white uppercase tracking-wider">
            Repository Metric Watchers
          </h3>
        </div>
        <span className="text-xs text-[#c0bcf0] font-mono">Git &amp; Chokidar Watchers</span>
      </div>

      <div className="flex flex-col gap-4">
        {projectsProgress.map((project) => (
          <div key={project.id} className="p-4 bg-[#08080a] border border-[#1f1f23] rounded-lg flex flex-col gap-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <span className="font-title font-bold text-sm text-white capitalize">{project.title}</span>
                <span className="text-[10px] uppercase font-mono px-2 py-0.5 rounded bg-neutral-900 border border-[#1f1f23] text-neutral-400">
                  {project.status}
                </span>
              </div>
              <div className="flex items-center gap-1.5">
                <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
                <span className="text-[10px] text-emerald-400 font-mono">{project.build_percentage}% builds green</span>
              </div>
            </div>

            <div className="grid grid-cols-2 sm:grid-cols-4 gap-3 bg-black/35 p-3 rounded-lg border border-[#1f1f23] items-center">
              <div className="flex flex-col">
                <span className="text-[9px] text-[#7c77a6] uppercase font-mono">Chokidar Saves</span>
                <span className="text-xs font-bold text-white font-mono">{project.local_edits} edits</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-[#7c77a6] uppercase font-mono">Commit Logs</span>
                <span className="text-xs font-bold accent-text font-mono">{project.git_commits} commits</span>
              </div>
              <div className="flex flex-col">
                <span className="text-[9px] text-[#7c77a6] uppercase font-mono">Sync Channel</span>
                <span className="text-[10px] font-semibold text-neutral-400">Auto-Detecting</span>
              </div>
              <div className="flex items-center gap-1.5 justify-end">
                <button
                  onClick={() => onSimulateEdit(project.id)}
                  className="px-2 py-1 rounded text-[9px] btn-modern cursor-pointer font-medium"
                >
                  + Edit
                </button>
                <button
                  onClick={() => onSimulateCommit(project.id)}
                  className="px-2 py-1 rounded text-[9px] btn-modern cursor-pointer font-medium"
                >
                  + Commit
                </button>
              </div>
            </div>

            <div className="flex flex-col gap-1.5">
              <div className="flex items-center justify-between text-xs">
                <span className="text-[#c0bcf0] text-[11px]">Tasks Completion Progress</span>
                <span className="font-bold text-white text-xs font-mono">{project.progress_percentage}%</span>
              </div>
              <div className="w-full bg-[#0c0c0e] rounded-full h-1 border border-[#1f1f23] overflow-hidden">
                <div
                  className="h-full rounded-full transition-all duration-500 ease-out"
                  style={{ width: `${project.progress_percentage}%`, backgroundColor: selectedColor.accent }}
                />
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
}
