"use client";

import React from "react";
import { Bot, Send } from "lucide-react";
import { ChatMessage, AiPersonality, SelectedColor } from "../types";

interface ChatPanelProps {
  chatMessages: ChatMessage[];
  chatInput: string;
  setChatInput: (v: string) => void;
  isChatTyping: boolean;
  aiPersonality: AiPersonality;
  selectedColor: SelectedColor;
  onSendChat: (e: React.FormEvent) => void;
}

export default function ChatPanel({
  chatMessages,
  chatInput,
  setChatInput,
  isChatTyping,
  aiPersonality,
  selectedColor,
  onSendChat,
}: ChatPanelProps) {
  return (
    <div className="obsidian-card p-5 h-[calc(100vh-140px)] sticky top-6 flex flex-col z-10">
      <div className="obsidian-card-accent" />

      {/* Header */}
      <div className="flex flex-col border-b border-[#1f1f23] pb-3 mb-3 gap-2">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-1.5">
            <Bot className="h-4 w-4 accent-text animate-pulse" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Ollama Brain</span>
          </div>
          <span className="text-[8px] text-mute font-mono">qwen2.5:3b</span>
        </div>

        {/* Personality label */}
        <div className="flex items-center gap-1.5">
          <span
            className="text-[9px] font-mono uppercase px-2 py-0.5 rounded border font-bold"
            style={{ color: selectedColor.accent, borderColor: selectedColor.border, backgroundColor: selectedColor.glow }}
          >
            {aiPersonality === "coordinator" ? "⚙️ COORDINATOR" : aiPersonality === "strategist" ? "⚡ STRATEGIST" : "💖 EMPATH"}
          </span>
          <span className="h-1.5 w-1.5 rounded-full bg-emerald-500 animate-pulse" />
        </div>
      </div>

      {/* Messages */}
      <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 mb-3">
        {chatMessages.map((msg) => (
          <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
            <div
              className={`max-w-[85%] p-2.5 rounded-lg text-xs leading-relaxed ${
                msg.role === "user"
                  ? "bg-[#18181b] border border-[#27272a] text-white rounded-tr-none"
                  : "bg-[#09090b] border border-[#1f1f23] rounded-tl-none"
              }`}
              style={{ color: msg.role === "user" ? "#f4f4f5" : selectedColor.accent }}
            >
              <div className="font-semibold uppercase tracking-wider text-[8px] mb-1 opacity-70">
                {msg.role === "user" ? "operator" : `kaoruko (${aiPersonality})`}
              </div>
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

      {/* Input */}
      <form onSubmit={onSendChat} className="flex items-center gap-2 border-t border-[#1f1f23] pt-3">
        <input
          type="text"
          value={chatInput}
          onChange={(e) => setChatInput(e.target.value)}
          placeholder="Ask Kaoruko AI..."
          className="flex-1 bg-[#09090b] border border-[#1f1f23] text-xs px-3 py-2 rounded-md outline-none text-white focus:border-[#2e2e35] placeholder:text-neutral-600"
        />
        <button type="submit" className="p-2 btn-modern-active rounded-md cursor-pointer">
          <Send className="h-3.5 w-3.5" />
        </button>
      </form>
    </div>
  );
}
