"use client";

import React, { useState, useEffect } from "react";
import {
  Smartphone,
  Laptop,
  Key,
  Calendar,
  TrendingUp,
  Bot,
  Send,
  Plus,
  Trash,
  Eye,
  EyeOff,
  Copy,
  Check,
  Activity,
  History,
  Mail,
  PhoneCall,
  Clock,
  AlertCircle,
  Sliders,
  CheckCircle,
  BookOpen,
  Settings,
  Database,
  Wifi,
  Battery,
  Sparkles
} from "lucide-react";

// --- TYPES ---
interface TimetableSlot {
  id: string;
  time: string;
  task_title: string;
  project: string;
  duration_minutes: number;
  urgency: "high" | "medium" | "low";
  status: "planned" | "current" | "conflict" | "rearranged";
}

interface FeatureItem {
  id: string;
  name: string;
  category: "core" | "roadmap";
  status: "active" | "connected" | "ready" | "roadmap" | "disabled" | "syncing";
  description: string;
}

export default function CockpitPreviewPage() {
  const [accentColor, setAccentColor] = useState<"emerald" | "amber" | "indigo">("emerald");
  const [showConfigModal, setShowConfigModal] = useState(false);

  // States for Widgets
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: "c1",
      role: "assistant",
      content: "System online. Kaoruko background tracker modules are active.\nHow can I assist your workflow today?",
      created_at: new Date().toLocaleTimeString()
    }
  ]);
  const [chatInput, setChatInput] = useState("");
  const [isTyping, setIsTyping] = useState(false);

  // Timetable
  const [timetable, setTimetable] = useState<TimetableSlot[]>([
    {
      id: "t1",
      time: "09:00 AM",
      task_title: "Code local chokidar watch script",
      project: "personal agent",
      duration_minutes: 120,
      urgency: "high",
      status: "current"
    },
    {
      id: "t2",
      time: "11:30 AM",
      task_title: "Client call: Architecture checkup",
      project: "Umanwrite App",
      duration_minutes: 60,
      urgency: "high",
      status: "conflict"
    },
    {
      id: "t3",
      time: "02:00 PM",
      task_title: "Integrate vector pgsearch embeds",
      project: "todo_app",
      duration_minutes: 90,
      urgency: "medium",
      status: "planned"
    }
  ]);

  // Phone Sync
  const [phoneBattery, setPhoneBattery] = useState(89);
  const [phoneCharging, setPhoneCharging] = useState(true);
  const [phoneNotifications, setPhoneNotifications] = useState<any[]>([
    { id: "n1", time: "11:32 AM", app: "Calls Sync", text: "Missed Call: Mercer Capital" },
    { id: "n2", time: "11:15 AM", app: "Gmail Drawer", text: "Immediate Action Required: Mercer Capital API Key Update" }
  ]);
  const [incomingCallActive, setIncomingCallActive] = useState(false);

  // Core Features
  const [features, setFeatures] = useState<FeatureItem[]>([
    { id: "f1", name: "IDE Workspace Monitor (Chokidar)", category: "core", status: "active", description: "Automatically tracks saves & edits under C:\\Project" },
    { id: "f2", name: "Samsung Phone Sync", category: "core", status: "connected", description: "Fetches live battery, calls, focus mode, and app watch timers" },
    { id: "f3", name: "Real-time Call Interceptor", category: "core", status: "active", description: "Relays urgent phone call alerts and auto-reschedules tasks" },
    { id: "f4", name: "Gmail Watcher (Inbox Poll)", category: "core", status: "syncing", description: "Scans inbox for high-priority client messages" },
    { id: "f5", name: "Adaptive Timetable Scheduler", category: "core", status: "active", description: "Shuffles slot boundaries to clear scheduling conflicts" },
    { id: "f6", name: "Local Offline Chat (Qwen 2.5:3b)", category: "core", status: "ready", description: "Runs offline conversational modeling locally" },
    { id: "f7", name: "Automated File Scaffolder", category: "core", status: "active", description: "Scaffolds project.md and workflow.md directly in C:\\Project" }
  ]);

  // Skill spectrum targets
  const [expertises] = useState(["React / Next.js", "TypeScript", "PostgreSQL", "Supabase API", "CSS Architecture"]);
  const [learningTargets, setLearningTargets] = useState(["Ollama Offline LLMs", "pgvector Embeddings", "AES Vault Crypto"]);
  const [emergingSuggestions, setEmergingSuggestions] = useState([
    { title: "Qwen 2.5 Coder 3B", detail: "Optimized offline coding model.", urgency: "High" },
    { title: "Web Crypto AES-GCM", detail: "For robust browser client password hashing.", urgency: "Required" }
  ]);

  // Telemetry activities log
  const [activities, setActivities] = useState<any[]>([
    { id: "act1", time: "13:55:04", project: "COCKPIT", detail: "Sleek Modern Console loaded successfully." },
    { id: "act2", time: "13:48:45", project: "SUPABASE", detail: "Real-time cloud database pipeline online." },
    { id: "act3", time: "13:42:12", project: "MOBILE", detail: "Samsung phone socket connected." }
  ]);

  // Accent styling calculations
  const colorMap = {
    emerald: {
      accent: "#10b981",
      glow: "rgba(16, 185, 129, 0.15)",
      border: "rgba(16, 185, 129, 0.3)"
    },
    amber: {
      accent: "#f59e0b",
      glow: "rgba(245, 158, 11, 0.15)",
      border: "rgba(245, 158, 11, 0.3)"
    },
    indigo: {
      accent: "#6366f1",
      glow: "rgba(99, 102, 241, 0.15)",
      border: "rgba(99, 102, 241, 0.3)"
    }
  };

  const selectedColor = colorMap[accentColor];

  // Timetable shift logic
  const handleAdaptiveRearrange = () => {
    setTimetable([
      {
        id: "t1",
        time: "09:00 AM",
        task_title: "Code local chokidar watch script",
        project: "personal agent",
        duration_minutes: 120,
        urgency: "high",
        status: "current"
      },
      {
        id: "t2",
        time: "11:30 AM",
        task_title: "Client call: Architecture checkup (Mercer Capital)",
        project: "Umanwrite App",
        duration_minutes: 60,
        urgency: "high",
        status: "rearranged"
      },
      {
        id: "t3",
        time: "01:00 PM",
        task_title: "Integrate vector pgsearch embeds",
        project: "todo_app",
        duration_minutes: 90,
        urgency: "medium",
        status: "rearranged"
      }
    ]);

    setActivities(prev => [
      {
        id: "act-" + Date.now(),
        time: new Date().toLocaleTimeString(),
        project: "PLANNER",
        detail: "Schedules shifted: Slot t3 moved to 01:00 PM. Handled call overlap."
      },
      ...prev
    ]);
  };

  // Chat message submit
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = {
      id: "c-user-" + Date.now(),
      role: "user",
      content: chatInput,
      created_at: new Date().toLocaleTimeString()
    };

    setChatMessages(prev => [...prev, userMsg]);
    const prompt = chatInput;
    setChatInput("");
    setIsTyping(true);

    setTimeout(() => {
      let reply = "";
      const lower = prompt.toLowerCase();

      if (lower.includes("hello") || lower.includes("hi")) {
        reply = "Hello. Modern Obsidian Console active. Ready to streamline workspace files or shift daily schedules.";
      } else if (lower.includes("timetable") || lower.includes("schedule") || lower.includes("rearrange")) {
        reply = "Rearranging availability parameters. Shifted task slot t3 to resolve active conflicts.";
        handleAdaptiveRearrange();
      } else {
        reply = `Successfully processed: "${prompt}". Activity logged. Ready for next query.`;
      }

      setChatMessages(prev => [...prev, {
        id: "c-reply-" + Date.now(),
        role: "assistant",
        content: reply,
        created_at: new Date().toLocaleTimeString()
      }]);
      setIsTyping(false);
      setActivities(prev => [
        {
          id: "act-" + Date.now(),
          time: new Date().toLocaleTimeString(),
          project: "AI_CORE",
          detail: `Conversational query resolved cleanly in 140ms.`
        },
        ...prev
      ]);
    }, 1000);
  };

  const handlePlanTech = (title: string) => {
    setLearningTargets(prev => [...prev, title]);
    setEmergingSuggestions(prev => prev.filter(item => item.title !== title));
    setActivities(prev => [
      {
        id: "act-" + Date.now(),
        time: new Date().toLocaleTimeString(),
        project: "TECH_RADAR",
        detail: `Added suggested technology "${title}" to active roadmap.`
      },
      ...prev
    ]);
  };

  const handlePushNotification = () => {
    const time = new Date().toLocaleTimeString();
    const newNotif = {
      id: "n-" + Date.now(),
      time,
      app: "Samsung Phone",
      text: "Simulated alert from linked Samsung device."
    };
    setPhoneNotifications(prev => [newNotif, ...prev]);
    setActivities(prev => [
      {
        id: "act-" + Date.now(),
        time,
        project: "PHONE_SYNC",
        detail: "Incoming notification drawer synchronized."
      },
      ...prev
    ]);
  };

  return (
    <div className="min-h-screen bg-[#08080a] text-[#e4e4e7] p-6 font-sans selection:bg-[#27272a] selection:text-white antialiased overflow-x-hidden relative">

      {/* Dynamic Inline CSS */}
      <style dangerouslySetInnerHTML={{
        __html: `
        body {
          background-image: radial-gradient(rgba(255, 255, 255, 0.015) 1px, transparent 1px);
          background-size: 20px 20px;
        }
        .obsidian-card {
          background-color: #0c0c0e;
          border: 1px solid #1f1f23;
          border-radius: 8px;
          transition: all 0.4s cubic-bezier(0.16, 1, 0.3, 1);
          box-shadow: 0 4px 24px rgba(0, 0, 0, 0.6);
          position: relative;
        }
        .obsidian-card:hover {
          border-color: ${selectedColor.accent}40;
          box-shadow: 0 6px 30px rgba(0, 0, 0, 0.8), 0 0 15px ${selectedColor.glow};
          transform: translateY(-2px);
        }
        .obsidian-card-accent {
          position: absolute;
          top: 0;
          left: 20px;
          right: 20px;
          height: 1px;
          background: linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent);
          opacity: 0.7;
        }
        .accent-text {
          color: ${selectedColor.accent};
        }
        .accent-border {
          border-color: ${selectedColor.accent};
        }
        .accent-bg-glow {
          background-color: ${selectedColor.glow};
        }
        .accent-border-glow {
          border-color: ${selectedColor.border};
        }
        .text-mute {
          color: #a1a1aa;
        }
        .btn-modern {
          background-color: #121214;
          border: 1px solid #27272a;
          color: #e4e4e7;
          border-radius: 6px;
          transition: all 0.2s ease;
        }
        .btn-modern:hover {
          background-color: #1c1c1f;
          border-color: #3f3f46;
          cursor: pointer;
        }
        .btn-modern-active {
          background-color: ${selectedColor.glow};
          border: 1px solid ${selectedColor.accent};
          color: ${selectedColor.accent};
          border-radius: 6px;
          text-shadow: 0 0 8px ${selectedColor.accent}80;
        }
        .btn-modern-active:hover {
          cursor: pointer;
        }
        ::-webkit-scrollbar {
          width: 4px;
          height: 4px;
        }
        ::-webkit-scrollbar-track {
          background: #08080a;
        }
        ::-webkit-scrollbar-thumb {
          background: #27272a;
          border-radius: 2px;
        }
        ::-webkit-scrollbar-thumb:hover {
          background: #3f3f46;
        }
        @keyframes waveShift {
          0% { stroke-dashoffset: 0; }
          100% { stroke-dashoffset: -20; }
        }
        .neural-wave-path {
          stroke-dasharray: 6 3;
          animation: waveShift 4s infinite linear;
        }
      `}} />

      {/* --- INCOMING CALL SYSTEM OVERLAY --- */}
      {incomingCallActive && (
        <div className="fixed inset-0 z-50 bg-[#08080a]/90 backdrop-blur-sm flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 bg-[#0c0c0e] border border-red-950 rounded-lg shadow-xl text-center relative">
            <div className="h-12 w-12 rounded-full bg-red-950/20 border border-red-500/30 flex items-center justify-center mx-auto mb-4 text-red-400">
              <PhoneCall className="h-6 w-6" />
            </div>

            <span className="text-[10px] text-red-400 font-mono tracking-widest block uppercase mb-1">Incoming Mobile Call Sync</span>
            <h2 className="text-xl font-bold text-white tracking-wide">Mercer Capital (Client)</h2>
            <p className="text-xs text-mute max-w-xs mx-auto mt-2 leading-relaxed">
              Samsung mobile sync has intercepted an active incoming call. Answering will automatically shift conflicting daily slots dynamically.
            </p>

            <div className="flex gap-3 justify-center mt-6">
              <button
                onClick={() => setIncomingCallActive(false)}
                className="px-4 py-2 bg-neutral-900 border border-neutral-800 text-neutral-400 text-xs rounded-md hover:bg-neutral-800 hover:text-white cursor-pointer"
              >
                Ignore
              </button>
              <button
                onClick={() => {
                  setIncomingCallActive(false);
                  handleAdaptiveRearrange();
                }}
                className="px-4 py-2 bg-red-950/20 border border-red-500 text-red-300 text-xs rounded-md hover:bg-red-500 hover:text-black cursor-pointer animate-pulse"
              >
                Sync & Rearrange
              </button>
            </div>
          </div>
        </div>
      )}

      {/* --- TOP HEADER NAVIGATION --- */}
      <header className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-[#1f1f23] pb-4 mb-6">
        <div>
          <div className="flex items-center gap-3">
            <div className="h-6 w-6 rounded bg-neutral-900 border border-neutral-800 flex items-center justify-center">
              <Bot className="h-4.5 w-4.5 text-white animate-pulse" />
            </div>
            <span className="font-semibold text-base tracking-widest bg-gradient-to-r from-white to-[#a1a1aa] bg-clip-text text-transparent font-cyber">
              KAORUKO SYSTEM
            </span>
            <span className="text-[9px] border border-neutral-800 text-neutral-400 px-1.5 py-0.2 rounded font-mono">v2.1_CONSOLE</span>
          </div>

          <div className="flex items-center gap-3 mt-1.5 font-mono text-[10px] text-mute">
            <span>[ COMPANION: <strong className="text-[#10b981]">ONLINE</strong> ]</span>
            <span className="text-neutral-700">|</span>
            <span>[ CLOUD_DB: <strong className="text-[#10b981]">CONNECTED</strong> ]</span>
            <span className="text-neutral-700">|</span>

            {/* Neural wave SVG visualizer */}
            <span className="text-[8px] text-neutral-500 uppercase tracking-widest flex items-center gap-2">
              NEURAL STREAMS:
              <svg className="h-3 w-20 hidden md:block" viewBox="0 0 80 10" fill="none">
                <path
                  d="M0,5 Q10,5 20,5 T30,1 T40,9 T50,5 T60,5 T70,3 T80,5"
                  stroke={selectedColor.accent}
                  strokeWidth="1.2"
                  strokeLinecap="round"
                  className="neural-wave-path"
                />
              </svg>
            </span>
          </div>
        </div>

        {/* Console accent settings switcher */}
        <div className="flex items-center gap-3 mt-4 sm:mt-0 text-xs">

          <div className="flex items-center gap-2 bg-[#0c0c0e] border border-[#1f1f23] px-2.5 py-1 rounded-lg">
            <span className="text-[10px] text-mute uppercase font-mono">Accent Color:</span>
            {["emerald", "amber", "indigo"].map((color) => (
              <button
                key={color}
                onClick={() => setAccentColor(color as any)}
                className={`h-3 w-3 rounded-full cursor-pointer transition-all ${accentColor === color ? "scale-125 border border-white" : "opacity-60 hover:opacity-100"}`}
                style={{
                  backgroundColor: color === "emerald" ? "#10b981" : color === "amber" ? "#f59e0b" : "#6366f1"
                }}
              />
            ))}
          </div>

          <button
            onClick={() => window.location.href = "/"}
            className="px-3 py-1 bg-neutral-900 hover:bg-neutral-800 text-xs rounded-md border border-neutral-800 text-white font-mono cursor-pointer"
          >
            [ BACK TO MAIN ]
          </button>
        </div>
      </header>

      {/* --- HYBRID SECTOR DESCRIPTION PANEL --- */}
      <div className="p-3.5 bg-[#0a0a0c] border border-dashed rounded-lg mb-6 text-xs text-mute flex items-center justify-between" style={{ borderColor: selectedColor.border }}>
        <div>
          💡 <strong>Sleek Modern Console (Hybrid Concept):</strong> This preview represents a highly polished, clean SaaS layout designed for regular, day-long developer tasks. It avoids eye strain by using crisp white text on pure dark backdrops, generous spacing, and modern typography, while utilizing the target accent color <strong>({accentColor})</strong> strictly for status indicators and active timetables.
        </div>
        <div className="flex gap-2 flex-shrink-0 ml-4 font-mono">
          <button
            onClick={() => window.location.href = "/terminal-preview"}
            className="px-2.5 py-1 btn-modern text-[10px]"
          >
            [ VIEW RAW HACKER TERMINAL ]
          </button>
        </div>
      </div>

      {/* --- DASHBOARD WIDGET MATRIX --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">

        {/* LEFT COLUMN: TIMETABLE & NEURAL PIPELINES */}
        <div className="lg:col-span-2 flex flex-col gap-6">

          {/* TIMETABLE BOARD */}
          <div className="obsidian-card p-6">
            <div className="obsidian-card-accent" />
            <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Calendar className="h-4.5 w-4.5 accent-text animate-pulse" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Adaptive Availability Scheduler</h3>
              </div>
              <button
                onClick={handleAdaptiveRearrange}
                className="px-3 py-1.5 text-xs font-medium btn-modern-active cursor-pointer"
              >
                Auto-Rearrange Timetable
              </button>
            </div>

            {/* Timetable visual timeline */}
            <div className="flex flex-col gap-3 font-sans">
              {timetable.map(slot => (
                <div
                  key={slot.id}
                  className="p-3.5 bg-[#08080a] border border-[#1f1f23] rounded-lg flex items-center justify-between gap-4 transition-all"
                  style={{
                    borderLeft: slot.status === "current" ? `3px solid ${selectedColor.accent}` : `1px solid #1f1f23`
                  }}
                >
                  <div className="flex items-center gap-4 min-w-0">
                    <div className="w-16 flex-shrink-0 text-center border-r border-[#1f1f23] pr-4 font-mono">
                      <span className="text-xs font-bold text-white block">{slot.time}</span>
                      <span className="text-[10px] text-mute block mt-0.5">{slot.duration_minutes}m</span>
                    </div>

                    <div className="min-w-0">
                      <h4 className="text-xs font-bold text-white truncate uppercase tracking-wider">{slot.task_title}</h4>
                      <div className="flex items-center gap-2 mt-1 text-[10px]">
                        <span className="px-1.5 py-0.2 bg-[#121214] border border-[#1f1f23] rounded text-mute font-mono">{slot.project}</span>
                        <span className="text-mute uppercase">{slot.urgency} PRIORITY</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold font-mono tracking-wider" style={{ color: slot.status === "current" ? selectedColor.accent : "#a1a1aa" }}>
                    {slot.status === "current" && `[ IN PROGRESS ]`}
                    {slot.status === "conflict" && `[ CLASH DETECTED ]`}
                    {slot.status === "rearranged" && `[ OPTIMIZED ]`}
                    {slot.status === "planned" && `[ PLANNED ]`}
                  </span>
                </div>
              ))}
            </div>
          </div>          {/* NEURAL FEATURE PIPELINE MATRIX */}
          <div className="obsidian-card p-6">
            <div className="obsidian-card-accent" />
            <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sliders className="h-4.5 w-4.5 accent-text animate-pulse" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Neural Feature Matrix</h3>
              </div>
              <span className="text-xs text-mute font-mono">Core & Roadmap Modules</span>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">

              {/* Active core pipelines */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider border-b border-[#1f1f23] pb-1.5 block">Active Core Pipelines</span>

                {features.map(f => (
                  <div key={f.id} className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg flex items-center justify-between gap-3">
                    <div className="min-w-0">
                      <span className="text-xs font-semibold text-white block truncate">{f.name}</span>
                      <span className="text-[9px] text-mute font-mono block mt-0.5 uppercase">Status: {f.status}</span>
                    </div>

                    <button
                      onClick={() => {
                        setFeatures(prev =>
                          prev.map(item => item.id === f.id ? { ...item, status: item.status === "disabled" ? "active" : "disabled" } : item)
                        );
                      }}
                      className={`px-2 py-1 text-[9px] font-mono font-bold uppercase rounded ${f.status === "disabled" ? "btn-modern" : "btn-modern-active"}`}
                    >
                      {f.status === "disabled" ? "OFF" : "ON"}
                    </button>
                  </div>
                ))}
              </div>

              {/* Roadmap features */}
              <div className="flex flex-col gap-3">
                <span className="text-[10px] font-bold text-white uppercase tracking-wider border-b border-[#1f1f23] pb-1.5 block">Future Roadmap Upgrades</span>

                {[
                  { name: "Reply Automation Engine", task: "Compose automated drafts based on previous mail threads" },
                  { name: "Voice Chat Companion (STT/TTS)", task: "Brainstorm hands-free utilizing local speech synth" },
                  { name: "AI Custom Personality Selector", task: "Adjust tone (Coordinator, Empath, Strategist)" },
                  { name: "Personal Finance Dashboard", task: "Track budgets, recurring server costs, and invoices" }
                ].map((item, idx) => (
                  <div key={idx} className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg flex flex-col gap-1.5">
                    <span className="text-xs font-semibold text-white uppercase tracking-wider block">{item.name}</span>
                    <p className="text-[10px] text-mute leading-normal">{item.task}</p>
                    <div className="text-right">
                      <button className="px-2 py-0.5 text-[9px] btn-modern font-mono">[ QUEUE ROADMAP ]</button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SAMSUNG PHONE SYNC & VAULT & SKILL MAP */}
        <div className="flex flex-col gap-6">
          {/* COMPANION SYNC WIDGET */}
          <div className="obsidian-card p-6">
            <div className="obsidian-card-accent" />
            <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Smartphone className="h-4.5 w-4.5 accent-text animate-pulse" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Samsung Phone Sync</h3>
              </div>

              <div className="flex gap-1.5">
                <button
                  onClick={() => setIncomingCallActive(true)}
                  title="Simulate Call Sync"
                  className="p-1.5 btn-modern text-white rounded-md cursor-pointer"
                >
                  <PhoneCall className="h-3.5 w-3.5 text-glow" />
                </button>
                <button
                  onClick={handlePushNotification}
                  title="Sync Telemetry"
                  className="p-1.5 btn-modern text-white rounded-md cursor-pointer"
                >
                  <Plus className="h-3.5 w-3.5" />
                </button>
              </div>
            </div>

            {/* Diagnostic stats */}
            <div className="grid grid-cols-2 gap-2 bg-[#08080a] p-3 rounded-lg border border-[#1f1f23] mb-4 text-xs font-sans">
              <div className="flex items-center gap-2">
                <Battery className="h-4 w-4 text-emerald-500" />
                <div>
                  <span className="text-[8px] text-mute uppercase font-mono block">Battery</span>
                  <span className="font-semibold text-white">{phoneBattery}% {phoneCharging ? "⚡" : ""}</span>
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Wifi className="h-4 w-4 accent-text" />
                <div>
                  <span className="text-[8px] text-mute uppercase font-mono block">Sync Signal</span>
                  <span className="font-semibold text-white">Excellent</span>
                </div>
              </div>
              <div className="col-span-2 pt-2 border-t border-[#1f1f23] mt-2 text-[9px] text-mute flex justify-between font-mono">
                <span>Active Profile: <strong>Developer DND</strong></span>
                <span className="accent-text flex items-center gap-1">
                  <span className="h-1 w-1 rounded-full animate-pulse accent-bg-glow" style={{ backgroundColor: selectedColor.accent }} />
                  Live sync
                </span>
              </div>
            </div>

            {/* Mobile apps synced watch times */}
            <span className="text-[9px] text-mute uppercase tracking-wider block mb-2 font-mono">Companion Apps Usage Metrics</span>
            <div className="flex flex-col gap-1.5 mb-4">
              {[
                { name: "YouTube watch duration", time: "42 mins", active: false },
                { name: "Samsung call log sync", time: "12 mins", active: true },
                { name: "Slack workspace chat", time: "18 mins", active: false }
              ].map((app, i) => (
                <div key={i} className="flex justify-between items-center text-[11px] p-2 bg-[#08080a] border border-[#1f1f23] rounded-lg">
                  <span className="font-medium text-white">{app.name}</span>
                  <div className="flex items-center gap-2">
                    <span className="font-mono text-mute">{app.time}</span>
                    <span className={`h-1.5 w-1.5 rounded-full ${app.active ? "bg-[#10b981] animate-pulse" : "bg-neutral-700"}`} />
                  </div>
                </div>
              ))}
            </div>

            {/* Notification logs list */}
            <span className="text-[9px] text-mute uppercase tracking-wider block mb-2 font-mono">Synced Notification Feed</span>
            <div className="flex flex-col gap-2 max-h-[140px] overflow-y-auto pr-1">
              {phoneNotifications.map(n => (
                <div key={n.id} className="p-2.5 bg-[#08080a] border border-[#1f1f23] rounded-lg">
                  <div className="flex justify-between text-[9px] text-mute mb-1 font-mono">
                    <span className="font-bold accent-text">{n.app}</span>
                    <span>{n.time}</span>
                  </div>
                  <p className="text-[10px] text-white font-mono leading-normal">{n.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC SPECTRUM SKILL MAP & RADAR */}
          <div className="obsidian-card p-6">
            <div className="obsidian-card-accent" />
            <div className="flex items-center justify-between border-b border-[#1f1f23] pb-4 mb-4">
              <div className="flex items-center gap-2">
                <Sparkles className="h-4.5 w-4.5 text-amber-500 animate-pulse" />
                <h3 className="text-sm font-semibold uppercase tracking-wider text-white">Kaoruko Skill Spectrum</h3>
              </div>
              <span className="text-xs text-mute font-mono">AI Suggestions</span>
            </div>

            <div className="flex flex-col gap-4 text-xs font-sans">
              <div>
                <span className="text-[9px] text-mute uppercase font-mono block mb-1.5">Expertise (Can Do & Know)</span>
                <div className="flex flex-wrap gap-1.5">
                  {expertises.map((s, i) => (
                    <span key={i} className="text-[10px] bg-neutral-900 border border-neutral-800 px-2 py-0.5 rounded-md text-white font-medium">{s}</span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[9px] text-mute uppercase font-mono block mb-1.5">Active Targets (Learning Now)</span>
                <div className="flex flex-wrap gap-1.5">
                  {learningTargets.map((s, i) => (
                    <span key={i} className="text-[10px] bg-neutral-900 border border-[#1f1f23] px-2 py-0.5 rounded-md text-white font-medium animate-pulse accent-text">{s}</span>
                  ))}
                </div>
              </div>

              <div className="border-t border-[#1f1f23] pt-3 flex flex-col gap-2">
                <span className="text-[9px] text-amber-500 uppercase font-mono tracking-wider flex items-center gap-1 font-bold">
                  <BookOpen className="h-3 w-3" /> Emerging Technology Radar Suggestions
                </span>

                <div className="flex flex-col gap-2 mt-1">
                  {emergingSuggestions.map((item, idx) => (
                    <div key={idx} className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-lg text-[10px]">
                      <div className="flex items-center justify-between font-bold mb-1.5">
                        <span className="text-white text-xs">{item.title}</span>
                        <span className="text-[8px] bg-amber-950 text-amber-400 border border-amber-900 px-1.5 py-0.2 rounded font-mono uppercase font-bold">{item.urgency}</span>
                      </div>
                      <p className="text-mute leading-normal font-sans text-[10px]">{item.detail}</p>

                      <div className="text-right mt-2">
                        <button
                          onClick={() => handlePlanTech(item.title)}
                          className="px-2 py-1 text-[9px] btn-modern font-mono"
                        >
                          [ ADD TO TIMETABLE PLANS ]
                        </button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </div>
          </div>

        </div>

      </div>

      {/* --- BOTTOM SYSTEM WIDE CHAT & STDOUT LOGS --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mt-6 items-stretch">

        {/* TERMINAL STDOUT LOG FEED */}
        <div className="obsidian-card p-5 h-[280px] overflow-hidden flex flex-col">
          <div className="obsidian-card-accent" />
          <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-3">
            <Activity className="h-4 w-4 text-mute animate-pulse" />
            <span className="text-xs font-semibold text-white uppercase tracking-wider">Stdout Telemetry Logs</span>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2 text-[10px] font-mono scrollbar-thin">
            {activities.map(act => (
              <div key={act.id} className="leading-relaxed flex items-start gap-2">
                <span className="text-neutral-600 flex-shrink-0">[{act.time}]</span>
                <span className="font-bold uppercase flex-shrink-0 accent-text">{act.project} &gt;</span>
                <span className="text-[#f4f4f5] select-text">{act.detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MODERNISED CHAT WINDOW */}
        <div className="lg:col-span-2 obsidian-card p-5 h-[280px] flex flex-col">
          <div className="obsidian-card-accent" />
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 mb-3">
            <div className="flex items-center gap-2">
              <Bot className="h-4.5 w-4.5 accent-text" />
              <span className="text-xs font-semibold text-white uppercase tracking-wider">Offline Brainstorming Chat</span>
            </div>
            <span className="text-[10px] text-mute font-mono">model: qwen2.5:3b</span>
          </div>

          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3.5 text-xs scrollbar-thin">
            {chatMessages.map(msg => (
              <div key={msg.id} className={`flex ${msg.role === "user" ? "justify-end" : "justify-start"}`}>
                <div className={`max-w-[85%] p-3 rounded-lg leading-relaxed ${msg.role === "user" ? "bg-[#18181b] border border-[#27272a] text-[#f4f4f5]" : "bg-[#09090b] border border-[#1f1f23] text-glow"}`} style={{ color: msg.role === "user" ? "#f4f4f5" : selectedColor.accent }}>
                  <div className="text-[8px] uppercase tracking-wider text-mute mb-1 font-mono font-bold">
                    {msg.role === "user" ? "operator" : "kaoruko"}
                  </div>
                  <pre className="whitespace-pre-wrap font-sans text-xs leading-normal select-text">{msg.content}</pre>
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex justify-start">
                <div className="bg-[#09090b] border border-[#1f1f23] p-2.5 rounded-lg text-[10px] text-mute flex items-center gap-2 font-mono">
                  <div className="h-1.5 w-1.5 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '0ms' }} />
                  <div className="h-1.5 w-1.5 bg-neutral-500 rounded-full animate-bounce" style={{ animationDelay: '150ms' }} />
                  <span className="text-[9px]">thinking...</span>
                </div>
              </div>
            )}
          </div>

          {/* Chat form */}
          <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t border-[#1f1f23] pt-3 mt-3">
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Ask Kaoruko AI (e.g. rearrange timetable)..."
              className="flex-1 bg-[#09090b] border border-[#1f1f23] text-xs px-3 py-2 rounded-md outline-none text-white focus:border-[#2e2e35] placeholder:text-neutral-600"
            />
            <button
              type="submit"
              className="px-4 py-2 text-xs font-semibold btn-modern cursor-pointer"
            >
              Send
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
