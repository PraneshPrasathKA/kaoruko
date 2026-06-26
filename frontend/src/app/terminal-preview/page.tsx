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
  BookOpen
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

export default function TerminalPreviewPage() {
  const [themeColor, setThemeColor] = useState<"green" | "amber">("green");
  const [showAsciiLogo, setShowAsciiLogo] = useState(true);

  // Connection Simulation
  const [supabaseConnected] = useState(true);

  // States for Widgets
  const [chatMessages, setChatMessages] = useState<any[]>([
    {
      id: "c1",
      role: "assistant",
      content: "system_check: Kaoruko OS loaded successfully.\nAll offline local pipelines are synchronized.\nStanding by for user command...",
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

  // Phone Sync Widget States
  const [phoneBattery, setPhoneBattery] = useState(89);
  const [phoneCharging, setPhoneCharging] = useState(true);
  const [phoneNotifications, setPhoneNotifications] = useState<any[]>([
    { id: "n1", time: "11:32 AM", app: "Samsung Calls", text: "Missed Call: Mercer Capital" },
    { id: "n2", time: "11:15 AM", app: "Gmail Drawer", text: "Urgent Email: Mercer Capital - Proposal Updates" }
  ]);
  const [incomingCallActive, setIncomingCallActive] = useState(false);

  // Feature Checklist
  const [features, setFeatures] = useState<FeatureItem[]>([
    { id: "f1", name: "IDE Workspace Monitor (Chokidar)", category: "core", status: "active", description: "Automatically tracks saves & edits under C:\\Project" },
    { id: "f2", name: "Samsung Phone Sync", category: "core", status: "connected", description: "Fetches live battery, calls, focus mode, and app watch timers" },
    { id: "f3", name: "Real-time Call Interceptor", category: "core", status: "active", description: "Relays urgent phone call alerts and auto-reschedules tasks" },
    { id: "f4", name: "Gmail Watcher (Inbox Poll)", category: "core", status: "syncing", description: "Scans inbox for high-priority client messages" },
    { id: "f5", name: "Adaptive Timetable Scheduler", category: "core", status: "active", description: "Shuffles slot boundaries to clear scheduling conflicts" },
    { id: "f6", name: "Local Offline Chat (Qwen 2.5:3b)", category: "core", status: "ready", description: "Runs offline conversational modeling locally" },
    { id: "f7", name: "Automated File Scaffolder", category: "core", status: "active", description: "Scaffolds project.md and workflow.md directly in C:\\Project" }
  ]);

  // Skill Target Maps
  const [expertises] = useState(["React / Next.js", "TypeScript", "PostgreSQL", "Supabase API", "CSS Architecture"]);
  const [learningTargets, setLearningTargets] = useState(["Ollama Offline LLMs", "pgvector Embeddings", "AES Vault Crypto"]);
  const [emergingSuggestions, setEmergingSuggestions] = useState([
    { title: "Qwen 2.5 Coder 3B", detail: "Optimized offline coding model.", urgency: "High" },
    { title: "Web Crypto AES-GCM", detail: "For robust browser client password hashing.", urgency: "Required" }
  ]);

  // timeline stdout timeline
  const [activities, setActivities] = useState<any[]>([
    { id: "act1", time: "13:51:02", project: "SYSTEM", detail: "Hacker Terminal Preview Page mounted." },
    { id: "act2", time: "13:48:45", project: "SUPABASE", detail: "Local PostgreSQL sync initialized successfully." },
    { id: "act3", time: "13:42:12", project: "PHONE_SYNC", detail: "Samsung S24 synced. Bluetooth connection: Green." }
  ]);

  // Color selection tokens
  const activeColor = themeColor === "green" ? "#22c55e" : "#f59e0b";
  const activeColorDim = themeColor === "green" ? "#16a34a" : "#d97706";
  const activeColorDark = themeColor === "green" ? "#052e16" : "#451a03";
  const activeBorder = `1px solid ${activeColor}`;

  // Timetable Shuffler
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
        detail: "Rearranged scheduler boundaries. Task t3 shifted to 01:00 PM. Conflict cleared."
      },
      ...prev
    ]);
  };

  // Push notification simulator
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
        detail: "Incoming notification draw synchronized."
      },
      ...prev
    ]);
  };

  // AI chat terminal submit
  const handleSendChat = (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) return;

    const userMsg = {
      id: "chat-" + Date.now(),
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
        reply = "kaoruko@brain:~$ Hello, Operator. Monochromatic interface verified.\nReady to execute timetable shifting or outline folder directories under C:\\Project.";
      } else if (lower.includes("timetable") || lower.includes("schedule") || lower.includes("rearrange")) {
        reply = "kaoruko@brain:~$ Command verified: rearrange_timetable\nExecuting slot shift sequence. Shifting task t3. Conflict resolved.";
        handleAdaptiveRearrange();
      } else {
        reply = `kaoruko@brain:~$ stdout_query resolved.\nResult: processed "${prompt}" successfully.\nStatus: standing by.`;
      }

      setChatMessages(prev => [...prev, {
        id: "chat-reply-" + Date.now(),
        role: "assistant",
        content: reply,
        created_at: new Date().toLocaleTimeString()
      }]);
      setIsTyping(false);
      setActivities(prev => [
        {
          id: "act-" + Date.now(),
          time: new Date().toLocaleTimeString(),
          project: "KAORUKO_AI",
          detail: "Prompt query executed successfully in 120ms."
        },
        ...prev
      ]);
    }, 1000);
  };

  // Plan emerging technology
  const handlePlanTech = (title: string) => {
    if (!learningTargets.includes(title)) {
      setLearningTargets(prev => [...prev, title]);
      setEmergingSuggestions(prev => prev.filter(item => item.title !== title));
      setActivities(prev => [
        {
          id: "act-" + Date.now(),
          time: new Date().toLocaleTimeString(),
          project: "TECH_RADAR",
          detail: `Pushed "${title}" into active target plan.`
        },
        ...prev
      ]);
    }
  };

  return (
    <div className="min-h-screen p-6 font-mono selection:bg-neutral-800 selection:text-green-400 overflow-x-hidden relative" style={{ backgroundColor: "#000000", color: activeColor }}>
      
      {/* Custom Styles */}
      <style dangerouslySetInnerHTML={{__html: `
        .terminal-panel {
          border: ${activeBorder};
          background-color: #000000;
          position: relative;
        }
        .terminal-panel-header {
          position: absolute;
          top: -10px;
          left: 15px;
          background-color: #000000;
          padding: 0 8px;
          font-weight: bold;
          font-size: 11px;
        }
        .terminal-input {
          background-color: #000000;
          border: none;
          outline: none;
          color: ${activeColor};
        }
        .terminal-input::placeholder {
          color: ${activeColorDim};
          opacity: 0.5;
        }
        .terminal-btn {
          border: 1px solid ${activeColor};
          background-color: transparent;
          color: ${activeColor};
          transition: all 0.2s ease;
        }
        .terminal-btn:hover {
          background-color: ${activeColorDark};
          cursor: pointer;
        }
        .terminal-btn-dim {
          border: 1px dashed ${activeColorDim};
          background-color: transparent;
          color: ${activeColorDim};
          transition: all 0.2s ease;
        }
        .terminal-btn-dim:hover {
          background-color: #0c0a09;
          cursor: pointer;
        }
        .terminal-notif-row {
          border-left: 2px solid ${activeColorDim};
        }
        /* Custom scrollbar */
        ::-webkit-scrollbar {
          width: 3px;
          height: 3px;
        }
        ::-webkit-scrollbar-track {
          background: #000000;
        }
        ::-webkit-scrollbar-thumb {
          background: ${activeColorDim};
        }
        @keyframes blink {
          50% { opacity: 0; }
        }
        .cursor-blink {
          animation: blink 1s infinite step-start;
        }
      `}} />

      {/* --- INCOMING CALL HACKER PREVIEW BANNER --- */}
      {incomingCallActive && (
        <div className="fixed inset-0 z-50 bg-black/95 flex items-center justify-center p-4">
          <div className="w-full max-w-md p-6 terminal-panel border-red-600">
            <span className="terminal-panel-header text-red-500">!!! [ WARNING: PHONE EVENT ] !!!</span>
            <div className="text-center py-4">
              <span className="text-red-500 font-bold text-lg animate-pulse block">INCOMING PHONE CALL SYNC</span>
              <span className="text-white block mt-2 text-xl font-bold">MERCER CAPITAL (CLIENT)</span>
              <p className="text-xs text-neutral-400 mt-4 leading-relaxed">
                Samsung mobile sync module has intercepted an active inbound call. Synergizing daily schedulers will resolve any timetable block clashes.
              </p>
              
              <div className="flex gap-4 justify-center mt-6">
                <button
                  onClick={() => setIncomingCallActive(false)}
                  className="px-4 py-2 border border-red-900 text-red-500 text-xs hover:bg-red-950/20 cursor-pointer"
                >
                  [ IGNORE CALL ]
                </button>
                <button
                  onClick={() => {
                    setIncomingCallActive(false);
                    handleAdaptiveRearrange();
                  }}
                  className="px-4 py-2 border border-red-500 text-red-400 text-xs hover:bg-red-900 hover:text-black cursor-pointer animate-pulse"
                >
                  [ SYNC & REARRANGE ]
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* --- HIGH TECH CONSOLE TOP NAV BAR --- */}
      <header className="flex flex-col sm:flex-row items-start sm:items-center justify-between border-b pb-4 mb-6" style={{ borderColor: activeColor }}>
        
        {/* Logo and build diagnostics */}
        <div>
          <div className="flex items-center gap-2">
            <span className="font-bold text-lg tracking-widest uppercase">KAORUKO SYSTEM</span>
            <span className="text-[9px] px-1 bg-neutral-800 text-neutral-300 font-mono">v2.1_BETA</span>
          </div>
          <span className="text-[10px] text-neutral-400 block mt-0.5">
            [ COMPANION: <strong className="text-green-500">SYNCED</strong> ] | [ SQL_DB: <strong className="text-green-500">CONNECTED</strong> ] | [ AI_ENGINE: <strong className="text-green-500">OLLAMA</strong> ]
          </span>
        </div>

        {/* Console control switcher */}
        <div className="flex items-center gap-4 mt-4 sm:mt-0 text-xs">
          
          {/* Custom style selectors */}
          <div className="flex items-center gap-2 border px-2 py-1" style={{ borderColor: activeColorDim }}>
            <span className="text-[10px] text-neutral-400 uppercase">Cathode Type:</span>
            <button
              onClick={() => setThemeColor("green")}
              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${themeColor === "green" ? "bg-green-800 text-black" : "text-green-500 hover:bg-neutral-900"}`}
            >
              Green
            </button>
            <button
              onClick={() => setThemeColor("amber")}
              className={`px-1.5 py-0.5 rounded text-[10px] uppercase font-bold ${themeColor === "amber" ? "bg-amber-600 text-black" : "text-amber-500 hover:bg-neutral-900"}`}
            >
              Amber
            </button>
          </div>

          <div className="flex items-center gap-2 border px-2 py-1" style={{ borderColor: activeColorDim }}>
            <span className="text-[10px] text-neutral-400 uppercase">Logo Art:</span>
            <button
              onClick={() => setShowAsciiLogo(!showAsciiLogo)}
              className="text-[10px] font-bold text-white hover:underline cursor-pointer"
            >
              [{showAsciiLogo ? "HIDE" : "SHOW"}]
            </button>
          </div>
        </div>

      </header>

      {/* --- PREVIEW NOTIFICATION INFO PANEL --- */}
      <div className="p-3 bg-neutral-950 border border-dashed rounded-lg mb-6 text-xs text-neutral-300 flex items-center justify-between" style={{ borderColor: activeColorDim }}>
        <div>
          📢 <strong>Monochromatic Hacker Terminal Preview Active:</strong> You are viewing a separate trial page. Try clicking <strong>[ Green ]</strong> or <strong>[ Amber ]</strong> above to check both cathode schemes, or click <strong>[ Simulate Call ]</strong> in the phone registry below to test the reactive rescheduling planner loop!
        </div>
        <button
          onClick={() => window.location.href = "/"}
          className="ml-4 px-2 py-1 terminal-btn text-[10px] font-bold"
        >
          [ BACK TO HOME ]
        </button>
      </div>

      {/* --- RETRO ASCII LOGO HEADER --- */}
      {showAsciiLogo && (
        <pre className="text-[7px] leading-tight mb-8 overflow-x-auto whitespace-pre block" style={{ color: activeColor }}>
{`
██╗  ██╗ ██████╗  ██████╗ ██████╗ ██╗   ██╗██╗  ██╗ ██████╗     ██████╗ ███████╗
██║  ██║██╔═══██╗██╔═══██╗██╔══██╗██║   ██║██║ ██╔╝██╔═══██╗   ██╔═══██╗██╔════╝
███████║██║   ██║██║   ██║██████╔╝██║   ██║█████╔╝ ██║   ██║   ██║   ██║███████╗
██╔══██║██║   ██║██║   ██║██╔══██╗██║   ██║██╔═██╗ ██║   ██║   ██║   ██║╚════██║
██║  ██║╚██████╔╝╚██████╔╝██║  ██║╚██████╔╝██║  ██╗╚██████╔╝██╗╚██████╔╝███████║
╚═╝  ╚═╝ ╚═════╝  ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚═╝  ╚═╝ ╚═════╝ ╚═╝ ╚═════╝ ╚══════╝
`}
        </pre>
      )}

      {/* --- DASHBOARD TERMINAL MODULE GRID --- */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-start">
        
        {/* LEFT COLUMN: TIMETABLE & SYSTEM PIPELINES */}
        <div className="lg:col-span-2 flex flex-col gap-6">
          
          {/* TIMETABLE MODULE */}
          <div className="terminal-panel p-5 rounded-lg">
            <span className="terminal-panel-header">01 // ADAPTIVE SCHEDULER MATRIX</span>
            
            <div className="flex items-center justify-between border-b pb-3 mb-4" style={{ borderColor: activeColorDim }}>
              <span className="text-xs text-neutral-400">Live timetable availability sync</span>
              <button
                onClick={handleAdaptiveRearrange}
                className="px-3 py-1.5 terminal-btn text-xs font-bold"
              >
                [ FORCE ADAPTIVE SHIFT ]
              </button>
            </div>

            {/* Timetable visual rows */}
            <div className="flex flex-col gap-3 font-mono">
              {timetable.map(slot => (
                <div
                  key={slot.id}
                  className="p-3 border rounded flex items-center justify-between gap-4 transition-all"
                  style={{ 
                    borderColor: slot.status === "current" ? activeColor : activeColorDim,
                    backgroundColor: slot.status === "current" ? activeColorDark : "transparent"
                  }}
                >
                  <div className="flex items-center gap-4">
                    <div className="w-20 flex-shrink-0 text-center border-r pr-4" style={{ borderColor: activeColorDim }}>
                      <span className="text-xs font-bold block">{slot.time}</span>
                      <span className="text-[9px] text-neutral-400 uppercase font-mono block mt-0.5">{slot.duration_minutes}m</span>
                    </div>

                    <div>
                      <h4 className="text-xs font-bold text-white uppercase tracking-wider">{slot.task_title}</h4>
                      <div className="flex items-center gap-2 mt-1">
                        <span className="text-[9px] uppercase border px-1" style={{ borderColor: activeColorDim }}>{slot.project}</span>
                        <span className="text-[8px] uppercase text-neutral-400">{slot.urgency} PRIORITY</span>
                      </div>
                    </div>
                  </div>

                  <span className="text-[10px] font-bold uppercase tracking-wider">
                    {slot.status === "current" && `[ ACTIVE ]`}
                    {slot.status === "conflict" && `[ CLASH! ]`}
                    {slot.status === "rearranged" && `[ OPTIMIZED ]`}
                    {slot.status === "planned" && `[ PLANNED ]`}
                  </span>
                </div>
              ))}
            </div>
          </div>

          {/* NEURAL FEATURE MATRIX CHECKS */}
          <div className="terminal-panel p-5 rounded-lg">
            <span className="terminal-panel-header">02 // CORE NEURAL FEATURE PIPELINE</span>
            
            <div className="border-b pb-2 mb-3 text-xs text-neutral-400" style={{ borderColor: activeColorDim }}>
              Toggle active system daemons or inspect future roadmap tasks
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              
              {/* Active core checklists */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 text-neutral-300">Active Core Pipelines</span>
                {features.map(f => (
                  <div key={f.id} className="flex items-center justify-between text-xs p-2 border" style={{ borderColor: activeColorDim }}>
                    <div className="min-w-0">
                      <span className="font-bold text-white block truncate">{f.name}</span>
                      <span className="text-[9px] text-neutral-400 block mt-0.5 uppercase">Status: {f.status}</span>
                    </div>
                    
                    <button
                      onClick={() => {
                        setFeatures(prev =>
                          prev.map(item => item.id === f.id ? { ...item, status: item.status === "disabled" ? "active" : "disabled" } : item)
                        );
                      }}
                      className="px-2 py-0.5 text-[9px] terminal-btn"
                    >
                      [{f.status === "disabled" ? "ENABLE" : "DISABLE"}]
                    </button>
                  </div>
                ))}
              </div>

              {/* Roadmap Suggestions */}
              <div className="flex flex-col gap-2">
                <span className="text-[10px] font-bold uppercase tracking-wider block mb-1 text-neutral-300">Future Upgrades Roadmap</span>
                
                {[
                  { name: "Reply Automation Engine", task: "Compose automated drafts based on previous mail threads" },
                  { name: "Voice Chat Companion (STT/TTS)", task: "Brainstorm hands-free utilizing local speech synth" },
                  { name: "AI Custom Personality Selector", task: "Adjust tone (Coordinator, Empath, Strategist)" },
                  { name: "Personal Finance Dashboard", task: "Track budgets, recurring server costs, and invoices" }
                ].map((item, idx) => (
                  <div key={idx} className="p-2 border border-dashed text-xs flex flex-col justify-between gap-1" style={{ borderColor: activeColorDim }}>
                    <span className="font-bold text-neutral-300 uppercase block">{item.name}</span>
                    <p className="text-[9px] text-neutral-400 leading-normal">{item.task}</p>
                    <div className="mt-1 text-right">
                      <button className="px-2 py-0.5 text-[9px] terminal-btn-dim">[ QUEUE TASK ]</button>
                    </div>
                  </div>
                ))}
              </div>

            </div>
          </div>

        </div>

        {/* RIGHT COLUMN: SAMSUNG PHONE SYNC & VAULT SECRETS */}
        <div className="flex flex-col gap-6">
          
          {/* SAMSUNG PHONE SYNC */}
          <div className="terminal-panel p-5 rounded-lg">
            <span className="terminal-panel-header">03 // COMPANION PHONE SYNC</span>
            
            <div className="flex items-center justify-between border-b pb-3 mb-4" style={{ borderColor: activeColorDim }}>
              <span className="text-xs text-neutral-400">Diagnostic connection: Samsung S24</span>
              <div className="flex gap-1.5">
                <button
                  onClick={() => setIncomingCallActive(true)}
                  className="px-2 py-1 terminal-btn text-[9px] uppercase font-bold"
                >
                  [ Simulate Call ]
                </button>
                <button
                  onClick={handlePushNotification}
                  className="px-2 py-1 terminal-btn text-[9px] uppercase font-bold"
                >
                  [ Sync Telemetry ]
                </button>
              </div>
            </div>

            {/* Diagnostic stats */}
            <div className="grid grid-cols-2 gap-2 bg-neutral-950 p-2.5 rounded border text-[10px] mb-4" style={{ borderColor: activeColorDim }}>
              <div>
                <span className="text-[8px] text-neutral-400 block uppercase">BATTERY STATUS</span>
                <span className="font-bold font-mono">{phoneBattery}% {phoneCharging ? "[CHARGING]" : "[DISCHARGING]"}</span>
              </div>
              <div>
                <span className="text-[8px] text-neutral-400 block uppercase">SIGNAL STRENGTH</span>
                <span className="font-bold font-mono">EXCELLENT (4G LTE)</span>
              </div>
              <div className="col-span-2 pt-2 border-t mt-2" style={{ borderColor: activeColorDim }}>
                <span className="text-[8px] text-neutral-400 block uppercase">ACTIVE DND PROFILE</span>
                <span className="font-bold text-white uppercase">[ DEVELOPER FOCUS - BLOCK CALLS ]</span>
              </div>
            </div>

            {/* Mobile usage allocations */}
            <span className="text-[9px] text-neutral-400 uppercase tracking-wider block mb-2">Synced Mobile Application Watch</span>
            <div className="flex flex-col gap-1.5 mb-4">
              {[
                { name: "YouTube watch duration", time: "42 mins", status: "watching" },
                { name: "Samsung call log duration", time: "12 mins", status: "logged" },
                { name: "Slack workspace chat", time: "18 mins", status: "background" }
              ].map((app, i) => (
                <div key={i} className="flex justify-between items-center text-[10px] p-1.5 border" style={{ borderColor: activeColorDim }}>
                  <span className="font-semibold text-white">{app.name}</span>
                  <span className="font-mono text-neutral-300">{app.time} [{app.status}]</span>
                </div>
              ))}
            </div>

            {/* Synced draw list */}
            <span className="text-[9px] text-neutral-400 uppercase tracking-wider block mb-2">Notification Drawer Feed</span>
            <div className="flex flex-col gap-2 max-h-[150px] overflow-y-auto pr-1">
              {phoneNotifications.map(n => (
                <div key={n.id} className="p-2 border rounded" style={{ borderColor: activeColorDim }}>
                  <div className="flex justify-between text-[9px] text-neutral-400 mb-1 font-mono">
                    <span className="font-bold">{n.app}</span>
                    <span>{n.time}</span>
                  </div>
                  <p className="text-[10px] text-white font-mono">{n.text}</p>
                </div>
              ))}
            </div>
          </div>

          {/* SECURITY VAULT VAULT */}
          <div className="terminal-panel p-5 rounded-lg">
            <span className="terminal-panel-header">04 // SECURITY VAULT SECTOR</span>
            
            <div className="relative mb-3 border-b pb-3" style={{ borderColor: activeColorDim }}>
              <input
                type="text"
                placeholder="Search secure credentials..."
                className="w-full bg-transparent text-xs terminal-input"
              />
            </div>

            <div className="flex flex-col gap-2">
              {[
                { name: "GitHub Developer OAuth Token", val: "ghp_kXn82jWJp2Ls..." },
                { name: "Supabase Anon Public API Key", val: "sb_publishable_XrJg..." }
              ].map((sec, idx) => (
                <div key={idx} className="p-2 border text-xs flex justify-between items-center" style={{ borderColor: activeColorDim }}>
                  <div>
                    <span className="font-bold text-white block">{sec.name}</span>
                    <span className="font-mono text-[9px] text-neutral-400 mt-1 block select-all">{sec.val}</span>
                  </div>
                  <button className="px-2 py-1 text-[9px] terminal-btn">[ COPY ]</button>
                </div>
              ))}
            </div>
          </div>

          {/* DYNAMIC SPECTRUM SKILL MAP & RADAR */}
          <div className="terminal-panel p-5 rounded-lg">
            <span className="terminal-panel-header">05 // SKILL SPECTRUM & TECH SUGGESTIONS</span>
            
            <div className="flex flex-col gap-3 text-xs">
              <div>
                <span className="text-[9px] text-neutral-400 uppercase block mb-1">Expertise Horizon (Can Do & Know)</span>
                <div className="flex flex-wrap gap-1.5">
                  {expertises.map((s, i) => (
                    <span key={i} className="text-[9px] border px-1.5 py-0.5 rounded text-white" style={{ borderColor: activeColorDim }}>{s}</span>
                  ))}
                </div>
              </div>

              <div>
                <span className="text-[9px] text-neutral-400 uppercase block mb-1">Active Targets (Learning Now)</span>
                <div className="flex flex-wrap gap-1.5">
                  {learningTargets.map((s, i) => (
                    <span key={i} className="text-[9px] border border-dashed px-1.5 py-0.5 rounded text-white animate-pulse" style={{ borderColor: activeColor }}>{s}</span>
                  ))}
                </div>
              </div>

              <div className="border-t pt-2" style={{ borderColor: activeColorDim }}>
                <span className="text-[9px] text-amber-500 uppercase block mb-1.5 flex items-center gap-1 font-bold">
                  <BookOpen className="h-3 w-3" /> Emerging Technology Suggestion Radar
                </span>
                
                <div className="flex flex-col gap-2">
                  {emergingSuggestions.map((item, idx) => (
                    <div key={idx} className="p-2 bg-neutral-950 border border-dashed rounded text-[10px]" style={{ borderColor: activeColorDim }}>
                      <div className="flex items-center justify-between font-bold mb-1">
                        <span className="text-white">{item.title}</span>
                        <span className="text-[8px] bg-red-950 text-red-400 border border-red-900 px-1 uppercase font-bold">{item.urgency}</span>
                      </div>
                      <p className="text-neutral-400 leading-normal">{item.detail}</p>
                      <div className="text-right mt-1.5">
                        <button
                          onClick={() => handlePlanTech(item.title)}
                          className="px-2 py-0.5 text-[8px] terminal-btn"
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
        <div className="terminal-panel p-5 rounded-lg h-[300px] overflow-hidden flex flex-col">
          <span className="terminal-panel-header">06 // STDOUT TELEMETRY STREAM</span>
          
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-2 text-[10px] mt-2 font-mono scrollbar-thin">
            {activities.map(act => (
              <div key={act.id} className="leading-relaxed flex items-start gap-2">
                <span className="text-neutral-500 flex-shrink-0">[{act.time}]</span>
                <span className="font-bold uppercase flex-shrink-0" style={{ color: activeColorDim }}>{act.project} &gt;</span>
                <span className="text-white select-text">{act.detail}</span>
              </div>
            ))}
          </div>
        </div>

        {/* MONOCHROME OLLAMA CHAT CANVAS */}
        <div className="lg:col-span-2 terminal-panel p-5 rounded-lg h-[300px] flex flex-col">
          <span className="terminal-panel-header">07 // MONOCHROMATIC AI CONSOLE</span>
          
          <div className="flex-1 overflow-y-auto pr-1 flex flex-col gap-3 mt-2 text-xs scrollbar-thin font-mono">
            {chatMessages.map(msg => (
              <div key={msg.id} className="flex flex-col gap-1">
                <span className="text-[9px] uppercase font-bold text-neutral-400">
                  {msg.role === "user" ? "operator@kaoruko:~$" : "kaoruko@brain:~$" }
                </span>
                <pre className="whitespace-pre-wrap leading-relaxed select-text" style={{ color: msg.role === "user" ? "#f3f4f6" : activeColor }}>
                  {msg.content}
                </pre>
              </div>
            ))}
            
            {isTyping && (
              <div className="text-[10px] text-neutral-400 animate-pulse">
                kaoruko@brain:~$ qwen thinking... <span className="cursor-blink">▋</span>
              </div>
            )}
          </div>

          {/* Prompt inputs */}
          <form onSubmit={handleSendChat} className="flex items-center gap-2 border-t pt-3 mt-3" style={{ borderColor: activeColorDim }}>
            <span className="text-xs font-bold flex-shrink-0">operator@kaoruko:~$</span>
            <input
              type="text"
              value={chatInput}
              onChange={e => setChatInput(e.target.value)}
              placeholder="Enter brainstorming query (e.g. hello, rearrange)..."
              className="flex-1 terminal-input text-xs"
            />
            <button
              type="submit"
              className="px-4 py-1 terminal-btn text-xs font-bold"
            >
              [ ENTER ]
            </button>
          </form>
        </div>

      </div>

    </div>
  );
}
