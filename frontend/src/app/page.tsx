"use client";

import React, { useState, useEffect, useCallback } from "react";
import { Database } from "lucide-react";

import Header from "@/components/Header";
import Sidebar from "@/components/Sidebar";
import NewsTicker from "@/components/NewsTicker";
import AlertsBanner from "@/components/AlertsBanner";
import IncomingCallOverlay from "@/components/IncomingCallOverlay";
import ConfigModal from "@/components/modals/ConfigModal";
import PairingModal from "@/components/modals/PairingModal";

import DashboardPage from "@/components/pages/DashboardPage";
import AssistantPage from "@/components/pages/AssistantPage";
import ProjectManagementPage from "@/components/pages/ProjectManagementPage";
import DeviceHubPage from "@/components/pages/DeviceHubPage";
import CommunicationsPage from "@/components/pages/CommunicationsPage";
import ProductivityPage from "@/components/pages/ProductivityPage";
import LearningPage from "@/components/pages/LearningPage";
import AnalyticsPage from "@/components/pages/AnalyticsPage";
import VaultPage from "@/components/pages/VaultPage";
import SettingsPage from "@/components/pages/SettingsPage";

import {
  Device,
  VaultSecret,
  Alert,
  ChatMessage,
  ProjectProgress,
  TimetableSlot,
  FeatureItem,
  AccentColor,
  AiPersonality,
  ActivePage,
  LogFilter,
} from "@/components/types";

const colorMap = {
  emerald: { accent: "#10b981", glow: "rgba(16, 185, 129, 0.15)", border: "rgba(16, 185, 129, 0.3)" },
  amber: { accent: "#f59e0b", glow: "rgba(245, 158, 11, 0.15)", border: "rgba(245, 158, 11, 0.3)" },
  indigo: { accent: "#6366f1", glow: "rgba(99, 102, 241, 0.15)", border: "rgba(99, 102, 241, 0.3)" },
};

const INITIAL_LEARNING = ["Ollama Offline LLMs", "pgvector Embeddings", "AES Vault Crypto"];
const INITIAL_RADAR = [
  { title: "Qwen 2.5 Coder 3B", detail: "Optimized offline coding model.", urgency: "High" },
  { title: "Web Crypto AES-GCM", detail: "For robust browser client password hashing.", urgency: "Required" },
  { title: "FastAPI REST Server", detail: "Local high-performance Python endpoints.", urgency: "Medium" },
];

type ActivityLog = {
  id: string;
  time: string;
  project: string;
  detail: string;
};

type PhoneNotification = {
  id: string;
  time: string;
  app: string;
  text: string;
};

export default function Home() {
  const HEADER_HEIGHT = 64;
  const SIDEBAR_COLLAPSED = 64;
  const SIDEBAR_EXPANDED = 240;

  const [isClient, setIsClient] = useState(false);
  const [activePage, setActivePage] = useState<ActivePage>("dashboard");
  const [mobileSidebarOpen, setMobileSidebarOpen] = useState(false);
  const [desktopSidebarExpanded, setDesktopSidebarExpanded] = useState(false);
  const [accentColor, setAccentColor] = useState<AccentColor>("emerald");

  const [supabaseConnected] = useState(false);
  const [showConfigModal, setShowConfigModal] = useState(false);
  const [googleAuthenticated] = useState(false);
  const [isSyncingCalendar] = useState(false);
  const [tempUrl, setTempUrl] = useState("");
  const [tempAnonKey, setTempAnonKey] = useState("");

  const [devices, setDevices] = useState<Device[]>([
    {
      id: "d1",
      device_name: "Samsung Galaxy S24 Ultra",
      device_id: "device-s24u",
      os: "Android",
      tracker_version: "v2.0.4",
      last_seen: new Date().toISOString(),
      is_active: true,
    },
    {
      id: "d2",
      device_name: "MacBook Pro M3 Max",
      device_id: "device-mbp",
      os: "macOS",
      tracker_version: "v1.8.2",
      last_seen: new Date().toISOString(),
      is_active: true,
    }
  ]);
  const [vaultSecrets, setVaultSecrets] = useState<VaultSecret[]>([
    {
      id: "v1",
      type: "api_key",
      name: "Mercer Capital API Gateway",
      encrypted_value: "sk-proj-mercer-cap-98xYZ...T88B",
      metadata: { url: "https://api.mercer.capital" },
      created_at: new Date(Date.now() - 3600000 * 24).toISOString(),
    },
    {
      id: "v2",
      type: "password",
      name: "Supabase Staging CLUSTER",
      encrypted_value: "db-pass-pgvector-secure-1234",
      metadata: { username: "postgres", url: "aws-0-us-east-1.pooler.supabase.com" },
      created_at: new Date(Date.now() - 3600000 * 48).toISOString(),
    }
  ]);
  const [alerts, setAlerts] = useState<Alert[]>([
    {
      id: "a1",
      monitored_project_name: "Umanwrite Synthesizer",
      alert_type: "pipeline_failure",
      severity: "critical",
      title: "Immediate Action: Build compilation failed",
      description: "ESLint syntax clash: Duplicate declarations of 'LogFilter' in index.d.ts",
      affected_service: "Vercel Serverless Function",
      status: "new",
      created_at: new Date().toISOString(),
    }
  ]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [activities, setActivities] = useState<ActivityLog[]>([
    {
      id: "act-1",
      time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      project: "COMPANION",
      detail: "Kaoruko companion dashboard active. Switched to secure local buffer.",
    },
    {
      id: "act-2",
      time: new Date(Date.now() - 5000).toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
      project: "COCKPIT",
      detail: "Direct Coordinator offline profile loaded with pre-populated telemetry.",
    }
  ]);
  const [projectsProgress, setProjectsProgress] = useState<ProjectProgress[]>([
    {
      id: "p1",
      title: "Evo Tribe Core Infrastructure",
      description: "High-performance decentralized identity registry and zero-knowledge member directory.",
      local_edits: 284,
      git_commits: 41,
      build_percentage: 100,
      progress_percentage: 85,
      status: "Active",
      priority: "Critical",
      tags: ["Rust", "Wasm", "Cryptography"],
      current_focus: "Refactoring standard registry verification gates and testing WASM bindings.",
      deadline: "2026-07-15",
      start_date: "2026-03-10",
      goals: [
        "Deliver secure decentralized schemas for identity resolution",
        "Minimize proof generation latency to < 200ms in browser",
        "Ensure full compatibility with next-gen EVM client structures"
      ],
      milestones: [
        { title: "ZKP Cryptographic Core Complete", deadline: "2026-05-01", completed: true },
        { title: "WASM Bindings Stabilization", deadline: "2026-06-15", completed: false },
        { title: "E2E Integration Test Suite", deadline: "2026-07-01", completed: false },
        { title: "Audited Production Deployment", deadline: "2026-07-15", completed: false }
      ]
    },
    {
      id: "p2",
      title: "Kaoruko strategist core",
      description: "AI cognitive orchestration framework and local prompt routing heuristics engine.",
      local_edits: 580,
      git_commits: 64,
      build_percentage: 100,
      progress_percentage: 68,
      status: "Active",
      priority: "High",
      tags: ["Next.js", "Ollama", "TypeScript"],
      current_focus: "Optimizing memory retrievals from pgvector and fine-tuning prompt-routing boundaries.",
      deadline: "2026-08-30",
      start_date: "2026-05-01",
      goals: [
        "Zero-dependency local-first semantic index updates",
        "Sub-100ms intent routing using light local classifier models",
        "Fully offline operations fallback support"
      ],
      milestones: [
        { title: "Intent Routing Heuristics Core", deadline: "2026-05-20", completed: true },
        { title: "pgvector Index Sync Pipeline", deadline: "2026-06-25", completed: false },
        { title: "Offline Multi-agent Protocol", deadline: "2026-07-20", completed: false },
        { title: "Final E2E Performance Validation", deadline: "2026-08-30", completed: false }
      ]
    },
    {
      id: "p3",
      title: "Obsidian glass dashboard mockup",
      description: "A premium glassmorphic visual system for the Kaoruko operating cockpit design shell.",
      local_edits: 142,
      git_commits: 15,
      build_percentage: 100,
      progress_percentage: 100,
      status: "Completed",
      priority: "Medium",
      tags: ["CSS", "Design-System", "Aesthetics"],
      current_focus: "Polishing micro-interactions and ensuring consistent active glows.",
      deadline: "2026-05-25",
      start_date: "2026-04-15",
      goals: [
        "Establish unified custom color palettes and obsidian theme base tokens",
        "Implement sub-pixel card outline glows and hover tilt micro-animations",
        "Provide seamless mobile/desktop responsive reflow structures"
      ],
      milestones: [
        { title: "Figma Theme Spec Drafted", deadline: "2026-04-20", completed: true },
        { title: "Tailwind V4 CSS Variable Bridge", deadline: "2026-05-05", completed: true },
        { title: "Interactive Card Glow Components", deadline: "2026-05-18", completed: true },
        { title: "Cross-browser Animation Audit", deadline: "2026-05-25", completed: true }
      ]
    }
  ]);

  const [timetable, setTimetable] = useState<TimetableSlot[]>([
    {
      id: "t1",
      time: "09:00 AM",
      task_title: "Code local chokidar watch script",
      project: "personal agent",
      duration_minutes: 120,
      urgency: "high",
      status: "current",
      horizon: "day",
      date: new Date().toISOString().split("T")[0],
    },
    {
      id: "t2",
      time: "11:30 AM",
      task_title: "Client call: Architecture checkup",
      project: "Umanwrite App",
      duration_minutes: 60,
      urgency: "high",
      status: "conflict",
      horizon: "day",
      date: new Date().toISOString().split("T")[0],
    },
    {
      id: "t3",
      time: "02:00 PM",
      task_title: "Integrate vector pgsearch embeds",
      project: "todo_app",
      duration_minutes: 90,
      urgency: "medium",
      status: "planned",
      horizon: "day",
      date: new Date().toISOString().split("T")[0],
    }
  ]);
  const [schedulerConflict, setSchedulerConflict] = useState(false);
  const [activeProposal, setActiveProposal] = useState<any | null>(null);
  const [isSeeding, setIsSeeding] = useState(false);

  const [secretSearch, setSecretSearch] = useState("");
  const [showNewSecretForm, setShowNewSecretForm] = useState(false);
  const [newSecret, setNewSecret] = useState({ name: "", type: "password", value: "", username: "", url: "" });
  const [revealedSecrets, setRevealedSecrets] = useState<Record<string, boolean>>({});
  const [copiedSecretId, setCopiedSecretId] = useState<string | null>(null);

  const [chatInput, setChatInput] = useState("");
  const [isChatTyping, setIsChatTyping] = useState(false);

  const [showPairingModal, setShowPairingModal] = useState(false);
  const [pairingCode] = useState("");
  const [newDeviceName, setNewDeviceName] = useState("");
  const [newDeviceOs, setNewDeviceOs] = useState("Windows");

  const [aiPersonality, setAiPersonality] = useState<AiPersonality>("coordinator");
  const [phoneBattery, setPhoneBattery] = useState(100);
  const [phoneCharging] = useState(false);
  const [phoneSignal] = useState("Excellent");
  const [phoneFocusMode] = useState("Developer Focus - DND");
  const [phoneNotifications, setPhoneNotifications] = useState<PhoneNotification[]>([]);
  const [phoneAppsUsage] = useState<any[]>([]);
  const [incomingCallActive, setIncomingCallActive] = useState(false);
  const [incomingCallName] = useState("");

  const [features, setFeatures] = useState<FeatureItem[]>([
    { id: "f1", name: "IDE Workspace Monitor (Chokidar)", category: "core", status: "disabled", description: "Automatically tracks saves & edits under C:\\Project" },
    { id: "f2", name: "Samsung Phone Sync", category: "core", status: "disabled", description: "Fetches live battery, calls, focus mode, and app watch timers" },
    { id: "f3", name: "Real-time Call Interceptor", category: "core", status: "disabled", description: "Relays urgent phone call alerts and auto-reschedules tasks" },
    { id: "f4", name: "Gmail Watcher (Inbox Poll)", category: "core", status: "disabled", description: "Scans inbox for high-priority client messages" },
    { id: "f5", name: "Adaptive Timetable Scheduler", category: "core", status: "active", description: "Shuffles slot boundaries to clear scheduling conflicts" },
    { id: "f6", name: "Local Offline Chat (Qwen 2.5:3b)", category: "core", status: "disabled", description: "Runs offline conversational modeling locally" },
    { id: "f7", name: "Automated File Scaffolder", category: "core", status: "disabled", description: "Scaffolds project.md and workflow.md directly in workspace folders" },
    { id: "f8", name: "Skill Map & Expertise Spectrum", category: "core", status: "disabled", description: "Tracks can-do lists, what-I-know, and learning horizons" },
    { id: "f9", name: "Reply Automation Engine", category: "roadmap", status: "roadmap", description: "Contextual Gmail & Slack draft pre-composition" },
    { id: "f10", name: "Voice Chat Companion (STT/TTS)", category: "roadmap", status: "roadmap", description: "Hands-free speech brainstorming" },
    { id: "f11", name: "AI Custom Personality Modules", category: "roadmap", status: "active", description: "Custom cognitive profiling for Kaoruko Core" },
    { id: "f12", name: "Personal Finance Hub", category: "roadmap", status: "roadmap", description: "Tracks software subscriptions, invoices, and developer payouts" },
  ]);
  const [learningTargets, setLearningTargets] = useState<string[]>(INITIAL_LEARNING);
  const [emergingRadar] = useState<any[]>(INITIAL_RADAR);

  const [logFilter, setLogFilter] = useState<LogFilter>("ALL");

  const selectedColor = colorMap[accentColor];

  // Fetch actual scanned projects from our C:\Project scanner
  const fetchScannedProjects = useCallback(async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success && data.projects) {
        setProjectsProgress(data.projects);
      }
    } catch (e) {
      console.error("Failed to fetch scanned projects from C:\\Project", e);
    }
  }, []);

  const handleScaffoldProject = async (folderName: string) => {
    try {
      const res = await fetch("/api/projects", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ folderName })
      });
      const data = await res.json();
      if (data.success) {
        pushActivity(folderName, "Initialized .kaoruko context structure in repository.");
        await fetchScannedProjects();
      } else {
        console.error("Scaffolding failed", data.error);
      }
    } catch (e) {
      console.error("Error during scaffolding", e);
    }
  };

  useEffect(() => {
    const id = window.setTimeout(() => setIsClient(true), 0);
    return () => window.clearTimeout(id);
  }, []);

  useEffect(() => {
    if (isClient) {
      fetchScannedProjects();
      
      // Setup live filesystem polling every 4 seconds
      const pollInterval = setInterval(() => {
        fetchScannedProjects();
      }, 4000);

      return () => clearInterval(pollInterval);
    }
  }, [isClient, fetchScannedProjects]);

  const getGreeting = useCallback(() => {
    if (aiPersonality === "coordinator") {
      return "Greetings, Operator. I am Kaoruko, operating under the Offline Sandbox profile. Supabase and Google Sync links are fully decoupled. Use settings to test accent skins or shift daily slots.";
    }
    if (aiPersonality === "strategist") {
      return "Welcome back. I am Kaoruko, running your Creative Strategist mock profile. Let's design local architectures or brainstorm custom modules in our sandbox.";
    }
    return "Hello! I am Kaoruko, your Empathic Companion space. I'm monitoring your mock focus blocks. Ready for offline session testing!";
  }, [aiPersonality]);

  useEffect(() => {
    const id = window.setTimeout(() => {
      setChatMessages([
        {
          id: "c1",
          role: "assistant",
          content: getGreeting(),
          created_at: new Date(Date.now() - 60000 * 10).toISOString(),
        },
      ]);
    }, 0);

    return () => window.clearTimeout(id);
  }, [aiPersonality, getGreeting]);

  const saveTimetableToSupabase = async (slots: TimetableSlot[]) => {
    try {
      localStorage.setItem("kaoruko_timetable_sandbox", JSON.stringify(slots));
    } catch (e) {
      console.warn("Could not save to local sandbox cache", e);
    }
  };

  const handleSyncCalendar = async () => {
    // Isolated Mock sync
    pushActivity("Google Sync", "Google OAuth sync decoupled from cockpit frame. Sync is handled within the Productivity Page tab.");
  };

  const handleLinkCalendar = () => {
    pushActivity("Google Auth", "Google OAuth sync decoupled from cockpit frame. Sync is handled within the Productivity Page tab.");
  };

  const pushActivity = (project: string, detail: string) => {
    setActivities((prev) => [
      {
        id: Date.now().toString(),
        time: new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" }),
        project,
        detail,
      },
      ...prev,
    ]);
  };

  const handleAdaptiveRearrange = () => {
    pushActivity("Timetable Scheduler", "Rearranging Availability horizons (Offline)...");
    setTimeout(() => {
      const updated = timetable.map(t => t.id === "t3" ? { ...t, time: "01:00 PM", status: "rearranged" as const } : t);
      setTimetable(updated);
      setSchedulerConflict(false);
      setActiveProposal(null);
      pushActivity("Timetable Scheduler", "Conflict successfully resolved offline. Shifted slot t3 to 01:00 PM.");
      saveTimetableToSupabase(updated);
    }, 1000);
  };

  const handleAcceptProposal = () => {
    if (!activeProposal) return;
    handleAdaptiveRearrange();
  };

  const handleRejectProposal = () => {
    setActiveProposal(null);
    pushActivity("Timetable Scheduler", "Reschedule proposal rejected offline. Clash indicators active.");
  };

  const handleDeleteSlot = async (id: string) => {
    const updated = timetable.filter((s) => s.id !== id);
    setTimetable(updated);
    saveTimetableToSupabase(updated);
    pushActivity("Timetable Scheduler", "Deleted slot/objective (Offline).");
  };

  const handleUpdateSlot = async (updatedSlot: TimetableSlot) => {
    setTimetable((prev) => prev.map((s) => (s.id === updatedSlot.id ? updatedSlot : s)));
    pushActivity("Timetable Scheduler", `Updated slot: '${updatedSlot.task_title}' (Offline)`);
  };

  const handleAddSlot = (slot: Omit<TimetableSlot, "id" | "status">) => {
    const freshSlot: TimetableSlot = {
      id: "t-" + Date.now(),
      time: slot.time,
      task_title: slot.task_title,
      project: slot.project,
      duration_minutes: slot.duration_minutes,
      urgency: slot.urgency,
      status: "planned",
      horizon: slot.horizon || "day",
      date: slot.date || new Date().toISOString().split("T")[0],
    };

    const updated = [...timetable, freshSlot];
    setTimetable(updated);
    saveTimetableToSupabase(updated);
    pushActivity("Timetable Scheduler", `Added offline task: '${slot.task_title}' to [${freshSlot.horizon?.toUpperCase()}]`);
  };

  const handleSimulateConflict = (type: "call" | "build") => {
    setSchedulerConflict(true);
    let reason = "";
    let updated = [...timetable];

    if (type === "call") {
      reason = "Samsung Call Interceptor: Urgent incoming call from Mercer Capital (11:30 AM).";
      updated = timetable.map((t) =>
        t.time === "11:30 AM" ? { ...t, status: "conflict" as const } : t
      );
    } else {
      reason = "Alert Poller: High-severity pipeline failure in 'Umanwrite Synthesizer' deployment.";
      updated = timetable.map((t, idx) =>
        idx === 1
          ? {
            ...t,
            task_title: "Emergency Triage: Build Failure",
            status: "conflict" as const,
            urgency: "high" as const,
          }
          : t
      );
    }

    setTimetable(updated);
    pushActivity("Samsung Sync", `Simulated Conflict Active: [${type.toUpperCase()}]`);
  };

  const handleSeedDatabase = async () => {
    pushActivity("Database Sync", "Seed bypassed in offline sandbox preview mode.");
  };

  const handleSendChat = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!chatInput.trim()) {
      return;
    }

    const userMsg: ChatMessage = {
      id: Date.now().toString(),
      role: "user",
      content: chatInput,
      created_at: new Date().toISOString(),
    };

    setChatMessages((prev) => [...prev, userMsg]);
    const prompt = chatInput;
    setChatInput("");
    setIsChatTyping(true);

    setTimeout(() => {
      const lower = prompt.toLowerCase();
      let reply = `Sandbox processed: "${prompt}"`;

      // Dynamic Context Extraction: Find the project that has virtual files (specifically personal agent or the first scaffolded one)
      const activeProject = projectsProgress.find(p => p.hasKaorukoFolder) || projectsProgress[0];
      const contextContent = activeProject?.virtualFiles?.["context.md"] || "";
      const tasksContent = activeProject?.virtualFiles?.["tasks.md"] || "";

      if (lower.includes("timetable") || lower.includes("schedule") || lower.includes("rearrange")) {
        reply = "Rearranging mock schedule slots offline. Conflicting blocks shifted.";
        handleAdaptiveRearrange();
      } else if (lower.includes("hello") || lower.includes("hi")) {
        reply =
          aiPersonality === "coordinator"
            ? "Greetings. Simulated offline command ready. Active workspace project context successfully parsed and injected."
            : aiPersonality === "strategist"
              ? "Simulated strategic overview active. What should we design locally?"
              : "Hello! Testing comfy offline brainstorming spaces!";
      } else if (
        lower.includes("project") || 
        lower.includes("build") || 
        lower.includes("context") || 
        lower.includes("task") || 
        lower.includes("status") ||
        lower.includes("guideline") ||
        lower.includes("telemetry")
      ) {
        reply = `I have successfully analyzed the dynamic project workspace context for **${activeProject?.title || "personal agent"}**.\n\n` +
          `### 📊 Live Telemetry Status\n` +
          `- **Current Focus**: *${activeProject?.current_focus || "Define architectural bounds"}*\n` +
          `- **Completion Progress**: \`${activeProject?.progress_percentage || 0}%\`\n` +
          `- **Local File Edits**: \`${activeProject?.local_edits || 0}\` | **Git Commits**: \`${activeProject?.git_commits || 0}\`\n` +
          `- **Project Status**: \`${activeProject?.status || "Active"}\` | **Priority**: \`${activeProject?.priority || "Medium"}\`\n\n` +
          `### 📝 Active Workspace Guidelines (\`.kaoruko/context.md\`)\n` +
          `${contextContent ? `\`\`\`markdown\n${contextContent}\n\`\`\`` : `*No context guidelines found on disk at \`C:\\Project\\${activeProject?.folderName || "personal agent"}\\.kaoruko\\context.md\`.*`}\n\n` +
          `### ☑️ Project Tasks Checklist (\`.kaoruko/tasks.md\`)\n` +
          `${tasksContent ? `\`\`\`markdown\n${tasksContent}\n\`\`\`` : `*No active tasks checklist found on disk at \`C:\\Project\\${activeProject?.folderName || "personal agent"}\\.kaoruko\\tasks.md\`.*`}`;
      }

      setChatMessages((prev) => [
        ...prev,
        { id: (Date.now() + 1).toString(), role: "assistant", content: reply, created_at: new Date().toISOString() },
      ]);
      setIsChatTyping(false);
      pushActivity("Kaoruko Sandbox", `Chat reply: [${aiPersonality.toUpperCase()}] offline query resolved.`);
    }, 1200);
  };

  const handleCreateSecret = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSecret.name || !newSecret.value) {
      return;
    }

    const secretItem: VaultSecret = {
      id: Date.now().toString(),
      name: newSecret.name,
      type: newSecret.type,
      encrypted_value: newSecret.value,
      metadata: { username: newSecret.username, url: newSecret.url },
      created_at: new Date().toISOString(),
    };

    setVaultSecrets((prev) => [secretItem, ...prev]);
    setShowNewSecretForm(false);
    setNewSecret({ name: "", type: "password", value: "", username: "", url: "" });
    pushActivity("Vault Sync", `Created simulated secret: '${secretItem.name}' (Offline)`);
  };

  const toggleRevealSecret = (id: string) => setRevealedSecrets((prev) => ({ ...prev, [id]: !prev[id] }));
  const handleCopySecret = (id: string, value: string) => {
    navigator.clipboard.writeText(value);
    setCopiedSecretId(id);
    setTimeout(() => setCopiedSecretId(null), 2000);
  };
  const handleDeleteSecret = async (id: string) => {
    setVaultSecrets((prev) => prev.filter((s) => s.id !== id));
    pushActivity("Vault Sync", "Deleted simulated secret (Offline).");
  };
  const handleResolveAlert = async (id: string) => {
    setAlerts((prev) => prev.filter((a) => a.id !== id));
    pushActivity("Alerts Panel", "Resolved simulated pipeline failure alert (Offline).");
  };
  const handleSnoozeAlert = (id: string) => setAlerts((prev) => prev.filter((a) => a.id !== id));

  const handleSimulateFileEdit = async (projectId: string) => {
    const target = projectsProgress.find((p) => p.id === projectId);
    if (!target) return;

    const nextLocalEdits = target.local_edits + 1;
    const nextProgress = Math.min(100, target.progress_percentage + (Math.random() > 0.5 ? 1 : 0));
    
    const notesContent = target.virtualFiles?.["notes.md"] || "# Engineering Notes\n";
    const logLine = `\n- **Watch Event** (${new Date().toLocaleString()}): Saved source changes (Edits: ${nextLocalEdits})`;
    const nextNotesContent = notesContent.trimEnd() + logLine + "\n";
    
    const updatedVirtualFiles = {
      ...target.virtualFiles,
      "notes.md": nextNotesContent
    };

    setProjectsProgress((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          local_edits: nextLocalEdits,
          progress_percentage: nextProgress,
          virtualFiles: updatedVirtualFiles
        };
      })
    );

    if (target.hasKaorukoFolder) {
      try {
        await fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            folderName: target.folderName,
            local_edits: nextLocalEdits,
            git_commits: target.git_commits,
            progress_percentage: nextProgress,
            status: target.status,
            priority: target.priority,
            milestones: target.milestones,
            fileName: "notes.md",
            fileContent: nextNotesContent
          })
        });
      } catch (e) {
        console.error("Failed to write updated telemetry/notes.md", e);
      }
    }

    pushActivity(target.title, "Local file edit: Saved source changes [Chokidar Watcher Simulator]");
  };

  const handleSimulateGitCommit = async (projectId: string) => {
    const target = projectsProgress.find((p) => p.id === projectId);
    if (!target) return;

    const nextGitCommits = target.git_commits + 1;
    const nextProgress = Math.min(100, target.progress_percentage + Math.floor(Math.random() * 3) + 1);
    
    const tasksContent = target.virtualFiles?.["tasks.md"] || "# Active Tasks Log\n";
    const logLine = `\n- [x] **Git Commit**: Pushed simulated commit #${nextGitCommits} on ${new Date().toLocaleString()}`;
    const nextTasksContent = tasksContent.trimEnd() + logLine + "\n";
    
    const updatedVirtualFiles = {
      ...target.virtualFiles,
      "tasks.md": nextTasksContent
    };

    setProjectsProgress((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          git_commits: nextGitCommits,
          progress_percentage: nextProgress,
          virtualFiles: updatedVirtualFiles
        };
      })
    );

    if (target.hasKaorukoFolder) {
      try {
        await fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            folderName: target.folderName,
            local_edits: target.local_edits,
            git_commits: nextGitCommits,
            progress_percentage: nextProgress,
            status: target.status,
            priority: target.priority,
            milestones: target.milestones,
            fileName: "tasks.md",
            fileContent: nextTasksContent
          })
        });
      } catch (e) {
        console.error("Failed to write updated telemetry/tasks.md", e);
      }
    }

    pushActivity(target.title, "Pushed simulated Git commit to remote [VCS Simulator]");
  };

  const handleSimulateTaskComplete = async (projectId: string) => {
    const target = projectsProgress.find((p) => p.id === projectId);
    if (!target) return;

    let milestoneUpdated = false;
    const updatedMilestones = target.milestones?.map((m) => {
      if (!m.completed && !milestoneUpdated) {
        milestoneUpdated = true;
        return { ...m, completed: true };
      }
      return m;
    }) || [];

    const nextProgress = Math.min(100, target.progress_percentage + 10);
    const nextStatus = (nextProgress === 100 ? "Completed" : target.status) as any;

    const roadmapContent = target.virtualFiles?.["roadmap.md"] || "# Roadmap Timeline\n";
    const completedMilestone = target.milestones?.find((m) => !m.completed);
    const milestoneTitle = completedMilestone ? completedMilestone.title : "Extra Sprint Goal";
    const logLine = `\n- [x] **Milestone Done**: Completed "${milestoneTitle}" on ${new Date().toLocaleString()} (Progress: ${nextProgress}%)`;
    const nextRoadmapContent = roadmapContent.trimEnd() + logLine + "\n";
    
    const updatedVirtualFiles = {
      ...target.virtualFiles,
      "roadmap.md": nextRoadmapContent
    };

    setProjectsProgress((prev) =>
      prev.map((p) => {
        if (p.id !== projectId) return p;
        return {
          ...p,
          progress_percentage: nextProgress,
          status: nextStatus,
          milestones: updatedMilestones,
          virtualFiles: updatedVirtualFiles
        };
      })
    );

    if (target.hasKaorukoFolder) {
      try {
        await fetch("/api/projects", {
          method: "PUT",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            folderName: target.folderName,
            local_edits: target.local_edits,
            git_commits: target.git_commits,
            progress_percentage: nextProgress,
            status: nextStatus,
            priority: target.priority,
            milestones: updatedMilestones,
            fileName: "roadmap.md",
            fileContent: nextRoadmapContent
          })
        });
      } catch (e) {
        console.error("Failed to write updated telemetry/roadmap.md", e);
      }
    }

    pushActivity(target.title, "Completed simulated roadmap milestone task!");
  };

  const handleSimulateIncomingCall = () => {
    setIncomingCallActive(true);
    pushActivity("Samsung Sync", "Simulated Samsung Sync: Intercepted call from Mercer Capital!");
  };

  const handlePushNotification = () => {
    const apps = ["WhatsApp Mobile", "Cal.com Scheduler", "GitHub Mobile", "Gmail Drawer"];
    const msgs = [
      "Simulated alert: API deployment pipeline succeeded.",
      "Simulated request from Sarah Chen at 02:00 PM.",
      "Simulated repository edit pushed by partner.",
      "Workspace simulated check complete.",
    ];
    const app = apps[Math.floor(Math.random() * apps.length)];
    const text = msgs[Math.floor(Math.random() * msgs.length)];
    const time = new Date().toLocaleTimeString([], { hour: "2-digit", minute: "2-digit" });
    setPhoneNotifications((prev) => [{ id: "pn-" + Date.now(), time, app, text }, ...prev]);
    setPhoneBattery((b) => Math.max(10, Math.min(100, b + (Math.random() > 0.5 ? 1 : -1))));
    pushActivity("Phone Sync", `Simulated Notification: [${app}] ${text}`);
  };

  const handleToggleFeature = (id: string) => {
    setFeatures((prev) =>
      prev.map((f) => {
        if (f.id !== id) {
          return f;
        }
        const nextStatus = f.status === "disabled" ? "active" : "disabled";
        pushActivity("Feature Matrix", `Neural pipeline toggled: ${f.name} marked [${nextStatus.toUpperCase()}]`);
        return { ...f, status: nextStatus };
      }),
    );
  };

  const handlePlanRoadmap = (name: string) => {
    pushActivity("Roadmap Plan", `Planned simulated roadmap build: ${name}`);
  };

  const handleSetAiPersonality = (personality: AiPersonality) => {
    setAiPersonality(personality);
    pushActivity("AI Personality", `Kaoruko AI set to [${personality.toUpperCase()}] profile.`);
  };

  if (!isClient) {
    return (
      <div className="flex min-h-screen items-center justify-center bg-[#08080a] text-cyan-300 font-mono text-xs">
        <div className="flex flex-col items-center gap-4">
          <Database className="h-10 w-10 animate-spin text-cyan-400" />
          <span>Syncing Kaoruko Cockpit Console...</span>
        </div>
      </div>
    );
  }

  return (
    <div className="h-screen bg-[#08080a] text-[#e4e4e7] font-sans selection:bg-[#27272a] selection:text-white antialiased overflow-hidden relative">
      <style
        dangerouslySetInnerHTML={{
          __html: `
          body { background-image: radial-gradient(rgba(255,255,255,0.015) 1px, transparent 1px); background-size: 20px 20px; }
          .obsidian-card { background-color: #0c0c0e; border: 1px solid #1f1f23; border-radius: 8px; transition: all 0.4s cubic-bezier(0.16,1,0.3,1); box-shadow: 0 4px 24px rgba(0,0,0,0.6); position: relative; }
          .obsidian-card:hover { border-color: ${selectedColor.accent}40; box-shadow: 0 6px 30px rgba(0,0,0,0.8), 0 0 15px ${selectedColor.glow}; transform: translateY(-2px); z-index: 20; }
          .obsidian-card-accent { position: absolute; top: 0; left: 20px; right: 20px; height: 1px; background: linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent); opacity: 0.7; z-index: 10; pointer-events: none; }
          .accent-text { color: ${selectedColor.accent}; }
          .accent-border { border-color: ${selectedColor.accent}; }
          .accent-bg-glow { background-color: ${selectedColor.glow}; }
          .accent-border-glow { border-color: ${selectedColor.border}; }
          .text-mute { color: #a1a1aa; }
          .btn-modern { background-color: #121214; border: 1px solid #27272a; color: #e4e4e7; border-radius: 6px; transition: all 0.2s ease; }
          .btn-modern:hover { background-color: #1c1c1f; border-color: #3f3f46; cursor: pointer; }
          .btn-modern-active { background-color: ${selectedColor.glow}; border: 1px solid ${selectedColor.accent}; color: ${selectedColor.accent}; border-radius: 6px; text-shadow: 0 0 8px ${selectedColor.accent}80; }
          .btn-modern-active:hover { cursor: pointer; }
          ::-webkit-scrollbar { width: 4px; height: 4px; }
          ::-webkit-scrollbar-track { background: #08080a; }
          ::-webkit-scrollbar-thumb { background: ${selectedColor.accent}40; border-radius: 2px; transition: background 0.3s ease; }
          ::-webkit-scrollbar-thumb:hover { background: ${selectedColor.accent}; box-shadow: 0 0 8px ${selectedColor.accent}; }
          @keyframes waveShift { 0% { stroke-dashoffset: 0; } 100% { stroke-dashoffset: -20; } }
          .neural-wave-path { stroke-dasharray: 6 3; animation: waveShift 4s infinite linear; }
          @media (min-width: 768px) {
            .desktop-shell {
              margin-left: var(--sidebar-offset);
            }
          }
        `,
        }}
      />

      <IncomingCallOverlay
        active={incomingCallActive}
        callerName="Mercer Capital"
        onIgnore={() => setIncomingCallActive(false)}
        onAcceptAndRearrange={() => {
          setIncomingCallActive(false);
          handleAdaptiveRearrange();
        }}
      />

      <Sidebar
        activePage={activePage}
        setActivePage={setActivePage}
        selectedColor={selectedColor}
        supabaseConnected={supabaseConnected}
        phoneConnected={devices.some((d) => d.os === "Android" && d.is_active)}
        ollamaConnected={true}
        mobileOpen={mobileSidebarOpen}
        desktopExpanded={desktopSidebarExpanded}
        topOffset={HEADER_HEIGHT}
        onDesktopExpand={() => setDesktopSidebarExpanded(true)}
        onDesktopCollapse={() => setDesktopSidebarExpanded(false)}
        onCloseMobile={() => setMobileSidebarOpen(false)}
      />

      <div className="h-full flex flex-col min-w-0">
        <Header
          accentColor={accentColor}
          setAccentColor={setAccentColor}
          supabaseConnected={supabaseConnected}
          selectedColor={selectedColor}
          onOpenConfig={() => setShowConfigModal(true)}
          onToggleSidebar={() => setMobileSidebarOpen((v) => !v)}
        />

        <div
          className="desktop-shell flex-1 min-h-0 flex flex-col transition-[margin-left] duration-500 ease-[cubic-bezier(0.16,1,0.3,1)]"
          style={{ ["--sidebar-offset" as string]: `${desktopSidebarExpanded ? SIDEBAR_EXPANDED : SIDEBAR_COLLAPSED}px` }}
        >
          <div className="px-4 md:px-6 pt-4">
            <NewsTicker activePage={activePage} />
            <AlertsBanner
              alerts={alerts}
              activePage={activePage}
              onSnooze={handleSnoozeAlert}
              onResolve={handleResolveAlert}
            />
          </div>

          <main className="flex-1 overflow-y-auto px-4 md:px-6 pt-4 pb-6">
            {activePage === "dashboard" && (
              <DashboardPage
                selectedColor={selectedColor}
                phoneBattery={phoneBattery}
                timetable={timetable}
                alerts={alerts}
                activities={activities}
                chatInput={chatInput}
                setChatInput={setChatInput}
                onSendChat={handleSendChat}
              />
            )}

            {activePage === "assistant" && (
              <AssistantPage
                aiPersonality={aiPersonality}
                chatMessages={chatMessages}
                chatInput={chatInput}
                setChatInput={setChatInput}
                isChatTyping={isChatTyping}
                selectedColor={selectedColor}
                onSendChat={handleSendChat}
              />
            )}

            {activePage === "projects" && (
              <ProjectManagementPage
                projects={projectsProgress}
                selectedColor={selectedColor}
                onSimulateEdit={handleSimulateFileEdit}
                onSimulateCommit={handleSimulateGitCommit}
                onSimulateTaskComplete={handleSimulateTaskComplete}
                onScaffoldProject={handleScaffoldProject}
                activities={activities}
                pushActivity={pushActivity}
              />
            )}

            {activePage === "device-hub" && (
              <DeviceHubPage
                devices={devices}
                phoneBattery={phoneBattery}
                phoneCharging={phoneCharging}
                phoneSignal={phoneSignal}
                phoneFocusMode={phoneFocusMode}
                phoneNotifications={phoneNotifications}
                phoneAppsUsage={phoneAppsUsage}
                selectedColor={selectedColor}
                onSimulateCall={handleSimulateIncomingCall}
                onPushNotification={handlePushNotification}
                onOpenPairing={() => setShowPairingModal(true)}
              />
            )}

            {activePage === "communications" && (
              <CommunicationsPage
                alerts={alerts}
                phoneNotifications={phoneNotifications}
                incomingCallName="Mercer Capital"
                onSimulateCall={handleSimulateIncomingCall}
              />
            )}

            {activePage === "productivity" && (
              <ProductivityPage
                selectedColor={selectedColor}
              />
            )}

            {activePage === "learning" && (
              <LearningPage
                learningTargets={learningTargets}
                emergingRadar={emergingRadar}
                selectedColor={selectedColor}
              />
            )}

            {activePage === "analytics" && (
              <AnalyticsPage
                selectedColor={selectedColor}
                activities={activities}
                logFilter={logFilter}
                setLogFilter={setLogFilter}
              />
            )}

            {activePage === "vault" && (
              <VaultPage
                vaultSecrets={vaultSecrets}
                secretSearch={secretSearch}
                setSecretSearch={setSecretSearch}
                revealedSecrets={revealedSecrets}
                copiedSecretId={copiedSecretId}
                showNewSecretForm={showNewSecretForm}
                newSecret={newSecret}
                setNewSecret={setNewSecret}
                setShowNewSecretForm={setShowNewSecretForm}
                onToggleReveal={toggleRevealSecret}
                onCopySecret={handleCopySecret}
                onDeleteSecret={handleDeleteSecret}
                onCreateSecret={handleCreateSecret}
              />
            )}

            {activePage === "settings" && (
              <SettingsPage
                accentColor={accentColor}
                setAccentColor={setAccentColor}
                aiPersonality={aiPersonality}
                setAiPersonality={handleSetAiPersonality}
                supabaseConnected={supabaseConnected}
                isSeeding={isSeeding}
                tempUrl={tempUrl}
                tempAnonKey={tempAnonKey}
                setTempUrl={setTempUrl}
                setTempAnonKey={setTempAnonKey}
                onOpenConfig={() => setShowConfigModal(true)}
                onSeedDatabase={handleSeedDatabase}
                googleAuthenticated={googleAuthenticated}
                isSyncingCalendar={isSyncingCalendar}
                onLinkCalendar={handleLinkCalendar}
                onSyncCalendar={handleSyncCalendar}
              />
            )}
          </main>
        </div>
      </div>

      <ConfigModal
        show={showConfigModal}
        tempUrl={tempUrl}
        tempAnonKey={tempAnonKey}
        setTempUrl={setTempUrl}
        setTempAnonKey={setTempAnonKey}
        onClose={() => setShowConfigModal(false)}
        onSave={() => {
          setShowConfigModal(false);
        }}
      />

      <PairingModal
        show={showPairingModal}
        pairingCode={pairingCode}
        newDeviceName={newDeviceName}
        newDeviceOs={newDeviceOs}
        setNewDeviceName={setNewDeviceName}
        setNewDeviceOs={setNewDeviceOs}
        onClose={() => setShowPairingModal(false)}
        onPair={async (e) => {
          e.preventDefault();
          if (!newDeviceName.trim()) {
            return;
          }

          const freshDevice: Device = {
            id: Date.now().toString(),
            device_name: newDeviceName,
            device_id: "device-" + Math.random().toString(36).substring(2, 8),
            os: newDeviceOs,
            tracker_version: "v1.0.0",
            last_seen: new Date().toISOString(),
            is_active: true,
          };

          setDevices((prev) => [...prev, freshDevice]);
          setShowPairingModal(false);
          pushActivity("Phone Sync", `Simulated pairing completed for '${freshDevice.device_name}' (Offline)`);
        }}
      />
    </div>
  );
}
