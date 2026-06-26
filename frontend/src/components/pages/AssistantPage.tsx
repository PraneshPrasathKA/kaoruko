"use client";

import React from "react";
import { AiPersonality, ChatMessage, SelectedColor } from "../types";

interface AssistantPageProps {
  aiPersonality: AiPersonality;
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (value: string) => void;
  isChatTyping: boolean;
  selectedColor: SelectedColor;
  onSendChat: (e: React.FormEvent) => void;
}

export default function AssistantPage({
  aiPersonality,
  chatMessages,
  chatInput,
  setChatInput,
  isChatTyping,
  selectedColor,
  onSendChat,
}: AssistantPageProps) {
  return (
    <div className="grid grid-cols-1 lg:grid-cols-4 gap-6 items-stretch min-h-[70vh]">
      <div className="lg:col-span-1 obsidian-card p-6 flex flex-col gap-4">
        <div className="obsidian-card-accent" />
        <div className="border-b border-[#1f1f23] pb-3">
          <span className="font-title text-sm font-bold uppercase text-white tracking-wider">Idea Synthesizer</span>
          <p className="text-[10px] text-[#7c77a6] mt-0.5">Auto-extracted from conversations by Qwen 2.5.</p>
        </div>
        <div className="flex-1 flex flex-col gap-3 overflow-y-auto max-h-[50vh] pr-1">
          <div className="p-3 bg-neutral-900/40 border border-[#1f1f23] rounded-lg">
            <div className="flex items-center justify-between mb-1">
              <span className="text-xs font-bold text-white">Power BI Dashboard Setup</span>
              <span className="text-[9px] bg-emerald-500/10 text-emerald-400 font-mono px-1.5 py-0.2 rounded">Extracted</span>
            </div>
            <p className="text-[10px] text-mute mt-1 line-clamp-3 font-mono">Goal: Establish direct cloud PostgreSQL connections for developer telemetry.</p>
          </div>
          <div className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg opacity-60">
            <span className="text-xs font-bold text-white">Umanwrite Text Synthesizer</span>
            <p className="text-[10px] text-mute mt-1 line-clamp-3">Goal: Build a private offline writing dashboard utilizing custom local Llama templates.</p>
          </div>
        </div>
      </div>

      <div className="lg:col-span-3 obsidian-card p-5 h-[70vh] flex flex-col">
        <div className="obsidian-card-accent" />
        <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
          <div>
            <h3 className="font-title text-sm font-bold text-white uppercase tracking-wider">Offline AI Brainstorming</h3>
            <span className="text-[10px] text-[#c0bcf0] font-mono">model: qwen2.5:3b (Profile: <strong className="accent-text capitalize">{aiPersonality}</strong>)</span>
          </div>
          <div className="h-2 w-2 rounded-full bg-emerald-500 animate-pulse" />
        </div>

        <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-4 mb-4">
          {chatMessages.map((msg) => (
            <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
              <div className={`max-w-[80%] p-3 rounded-lg text-xs leading-relaxed ${msg.role === "user" ? "bg-[#18181b] border border-[#27272a] text-white rounded-tr-none" : "bg-[#09090b] border border-[#1f1f23] rounded-tl-none"}`} style={{ color: msg.role === "user" ? "#f4f4f5" : selectedColor.accent }}>
                <div className="font-semibold uppercase tracking-wider text-[8px] mb-1 opacity-70">{msg.role === "user" ? "operator" : `kaoruko (${aiPersonality})`}</div>
                <p className="whitespace-pre-wrap font-sans text-xs leading-normal select-text">{msg.content}</p>
              </div>
            </div>
          ))}

          {isChatTyping && (
            <div className="flex justify-start">
              <div className="bg-[#09090b] border border-[#1f1f23] p-2.5 rounded-lg text-[10px] text-mute flex items-center gap-2 font-mono">
                <div className="h-1.5 w-1.5 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: "0ms" }} />
                <div className="h-1.5 w-1.5 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: "150ms" }} />
                <span className="text-[9px]">thinking...</span>
              </div>
            </div>
          )}
        </div>

        <form onSubmit={onSendChat} className="flex items-center gap-2 border-t border-[#1f1f23] pt-3">
          <input type="text" value={chatInput} onChange={(e) => setChatInput(e.target.value)} placeholder="Ask Kaoruko AI (e.g. rearrange timetable)..." className="flex-1 bg-[#09090b] border border-[#1f1f23] text-xs px-3 py-2 rounded-md outline-none text-white focus:border-[#2e2e35] placeholder:text-neutral-600" />
          <button type="submit" className="px-4 py-2 text-xs font-semibold btn-modern cursor-pointer">Send</button>
        </form>
      </div>
    </div>
  );
}
