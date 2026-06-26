"use client";

import React, { useState, useEffect } from "react";
import {
  FolderOpen,
  FileCode,
  Activity,
  Play,
  CheckCircle,
  Calendar,
  TrendingUp,
  Bot,
  Sparkles,
  Clock,
  Settings,
  AlertTriangle,
  FileText,
  ChevronRight,
  Cpu,
  GitCommit,
  Save,
  CheckSquare,
  Archive,
  ExternalLink,
  Link,
  BookOpen,
  Pin,
  Trash2,
  Plus,
  Search,
  Edit,
  FileSpreadsheet,
  Boxes,
  Users,
  GitBranch,
  RefreshCw
} from "lucide-react";
import { ProjectProgress, SelectedColor } from "../types";

interface ProjectManagementPageProps {
  projects: ProjectProgress[];
  selectedColor: SelectedColor;
  onSimulateEdit: (id: string) => void;
  onSimulateCommit: (id: string) => void;
  onSimulateTaskComplete: (id: string) => void;
  onScaffoldProject?: (folderName: string) => Promise<void>;
  activities: any[];
  pushActivity: (project: string, detail: string) => void;
}

// All project documents are dynamically scanned from the C:\Project directory in real time.

export default function ProjectManagementPage({
  projects,
  selectedColor,
  onSimulateEdit,
  onSimulateCommit,
  onSimulateTaskComplete,
  onScaffoldProject,
  activities,
  pushActivity
}: ProjectManagementPageProps) {
  // Navigation & UI States
  // Sort projects according to the requested order:
  // - Issue
  // - high priority
  // - med priority
  // - low priority
  // - planning
  // - completed
  const sortedProjects = [...projects].sort((a, b) => {
    const getRank = (proj: ProjectProgress) => {
      // 1. Completed status is lowest priority
      if (proj.status?.toLowerCase() === "completed") return 5;

      // 2. Planning status
      if (proj.status?.toLowerCase() === "planning") return 4;

      // 3. Issue
      const isIssue = proj.build_percentage < 100 ||
        proj.status?.toLowerCase() === "issue" ||
        proj.status?.toLowerCase() === "error" ||
        proj.id === "p1"; // Mock project p1 has critical AI alerts/warnings
      if (isIssue) return 0;

      // 4. High Priority (Critical / High)
      if (proj.priority?.toLowerCase() === "critical" || proj.priority?.toLowerCase() === "high") return 1;

      // 5. Medium Priority
      if (proj.priority?.toLowerCase() === "medium") return 2;

      // 6. Low Priority
      if (proj.priority?.toLowerCase() === "low") return 3;

      return 6; // default
    };

    return getRank(a) - getRank(b);
  });

  const [selectedProjectId, setSelectedProjectId] = useState<string>(sortedProjects[0]?.id || "p1");
  const [selectedFile, setSelectedFile] = useState<string>("project.md");
  const [reportsTab, setReportsTab] = useState<"daily" | "weekly" | "monthly">("daily");
  const [activeViewMode, setActiveViewMode] = useState<"hub" | "detail">("hub");

  // Comprehensive Project Details Page States
  const [editModalOpen, setEditModalOpen] = useState(false);
  const [editTitle, setEditTitle] = useState("");
  const [editDesc, setEditDesc] = useState("");
  const [editCategory, setEditCategory] = useState("");
  const [editOwner, setEditOwner] = useState("");
  const [editPriority, setEditPriority] = useState<"Low" | "Medium" | "High" | "Critical">("Medium");
  const [editStatus, setEditStatus] = useState<any>("Active");

  const [docTab, setDocTab] = useState<string>("project.md");
  const [highlightedModule, setHighlightedModule] = useState<string | null>(null);

  // Notes Board state
  const [notesSearch, setNotesSearch] = useState("");
  const [notesDateFilter, setNotesDateFilter] = useState("");
  const [newNoteTitle, setNewNoteTitle] = useState("");
  const [newNoteText, setNewNoteText] = useState("");
  const [newNoteCategory, setNewNoteCategory] = useState("General");

  const [projectNotes, setProjectNotes] = useState<Record<string, { id: string, title: string, content: string, date: string, pinned: boolean, category: string }[]>>({
    "personal-agent": [
      { id: "n1", title: "Ollama Stream Integration", content: "We need to optimize the rate limit buffer for Ollama text stream responses in the Kaoruko Brain actions box. Currently, long responses block terminal input pipelines.", date: "2026-05-30", pinned: true, category: "AI Assistant" },
      { id: "n2", title: "Chokidar Folder Bounds Checking", content: "Double-check that the file watcher never runs on node_modules or .git directories. Sandbox performance degrades drastically when traversing unindexed binary paths.", date: "2026-06-01", pinned: false, category: "Dev Hub" }
    ],
    "evo-tribe": [
      { id: "n3", title: "Dynamic WebGL Canvas", content: "Ensure GPU acceleration is supported on standard Chromium dev tools profiles. Fallback to basic HTML5 Canvas if context acquisition fails.", date: "2026-05-28", pinned: true, category: "Frontend" }
    ]
  });

  const currentProject = sortedProjects.find((p) => p.id === selectedProjectId) || sortedProjects[0] || projects[0];

  // Sync selected project ID when fetched list loads/changes
  useEffect(() => {
    if (sortedProjects && sortedProjects.length > 0) {
      const exists = sortedProjects.some((p) => p.id === selectedProjectId);
      if (!exists) {
        setSelectedProjectId(sortedProjects[0].id);
      }
    }
  }, [sortedProjects, selectedProjectId]);

  // Pre-fill Edit form when project changes or edit modal opens
  useEffect(() => {
    if (currentProject) {
      setEditTitle(currentProject.title || "");
      setEditDesc(currentProject.description || "");
      setEditCategory(currentProject.category || "Software Engineering Module");
      setEditOwner(currentProject.owner || "Operator (Local Dev)");
      setEditPriority(currentProject.priority || "Medium");
      setEditStatus(currentProject.status || "Active");
    }
  }, [currentProject, editModalOpen]);

  // Search & Category Filter States
  const [searchQuery, setSearchQuery] = useState("");
  const [activeCategoryFilter, setActiveCategoryFilter] = useState<string | null>(null);

  // Helper to categorize project state for filters and counts
  const getProjectState = (proj: ProjectProgress) => {
    if (proj.status?.toLowerCase() === "completed") return "Completed";
    if (proj.status?.toLowerCase() === "planning") return "Planning";

    const isIssue = proj.build_percentage < 100 ||
      proj.status?.toLowerCase() === "issue" ||
      proj.status?.toLowerCase() === "error" ||
      proj.id === "p1";
    if (isIssue) return "Issue";

    if (proj.priority?.toLowerCase() === "critical" || proj.priority?.toLowerCase() === "high") return "High Priority";
    if (proj.priority?.toLowerCase() === "medium") return "Medium Priority";
    if (proj.priority?.toLowerCase() === "low") return "Low Priority";
    return "Low Priority";
  };

  const counts = {
    Issue: projects.filter(p => getProjectState(p) === "Issue").length,
    High: projects.filter(p => getProjectState(p) === "High Priority").length,
    Medium: projects.filter(p => getProjectState(p) === "Medium Priority").length,
    Low: projects.filter(p => getProjectState(p) === "Low Priority").length,
    Planning: projects.filter(p => getProjectState(p) === "Planning").length,
    Completed: projects.filter(p => getProjectState(p) === "Completed").length,
  };

  // Filter projects by Search Query & Category Filter
  const filteredProjects = sortedProjects.filter((p) => {
    const query = searchQuery.toLowerCase().trim();
    const matchesSearch =
      !query ||
      p.title.toLowerCase().includes(query) ||
      p.description?.toLowerCase().includes(query) ||
      p.tags?.some((tag) => tag.toLowerCase().includes(query)) ||
      p.folderName?.toLowerCase().includes(query);

    if (!matchesSearch) return false;
    if (!activeCategoryFilter) return true;
    return getProjectState(p) === activeCategoryFilter;
  });

  // Human-in-the-loop Security Authorization State
  const [pendingApproval, setPendingApproval] = useState<{
    folderName: string;
    fileName: string;
    action: "Initialize Tracker Folder" | "Update Telemetry Metrics" | "Save Code Document";
    targetPath: string;
    proposedContent: string;
    onAuthorize: () => void;
  } | null>(null);

  const handleEditClick = (proj: any) => {
    const nextEdits = proj.local_edits + 1;
    const nextProgress = Math.min(100, proj.progress_percentage + (Math.random() > 0.5 ? 1 : 0));
    const proposed = {
      id: proj.id,
      title: proj.title,
      description: proj.description,
      local_edits: nextEdits,
      git_commits: proj.git_commits,
      build_percentage: proj.build_percentage,
      progress_percentage: nextProgress,
      status: proj.status,
      priority: proj.priority,
      tags: proj.tags,
      current_focus: proj.current_focus,
      deadline: proj.deadline,
      start_date: proj.start_date,
      goals: proj.goals,
      milestones: proj.milestones
    };

    setPendingApproval({
      folderName: proj.folderName,
      fileName: "project.json",
      action: "Update Telemetry Metrics",
      targetPath: `C:\\Project\\${proj.folderName}\\.kaoruko\\project.json`,
      proposedContent: JSON.stringify(proposed, null, 2),
      onAuthorize: () => onSimulateEdit(proj.id)
    });
  };

  const handleCommitClick = (proj: any) => {
    const nextCommits = proj.git_commits + 1;
    const nextProgress = Math.min(100, proj.progress_percentage + Math.floor(Math.random() * 3) + 1);
    const proposed = {
      id: proj.id,
      title: proj.title,
      description: proj.description,
      local_edits: proj.local_edits,
      git_commits: nextCommits,
      build_percentage: proj.build_percentage,
      progress_percentage: nextProgress,
      status: proj.status,
      priority: proj.priority,
      tags: proj.tags,
      current_focus: proj.current_focus,
      deadline: proj.deadline,
      start_date: proj.start_date,
      goals: proj.goals,
      milestones: proj.milestones
    };

    setPendingApproval({
      folderName: proj.folderName,
      fileName: "project.json",
      action: "Update Telemetry Metrics",
      targetPath: `C:\\Project\\${proj.folderName}\\.kaoruko\\project.json`,
      proposedContent: JSON.stringify(proposed, null, 2),
      onAuthorize: () => onSimulateCommit(proj.id)
    });
  };

  const handleTaskCompleteClick = (proj: any) => {
    let milestoneUpdated = false;
    const updatedMilestones = proj.milestones?.map((m: any) => {
      if (!m.completed && !milestoneUpdated) {
        milestoneUpdated = true;
        return { ...m, completed: true };
      }
      return m;
    }) || [];
    const nextProgress = Math.min(100, proj.progress_percentage + 10);
    const proposed = {
      id: proj.id,
      title: proj.title,
      description: proj.description,
      local_edits: proj.local_edits,
      git_commits: proj.git_commits,
      build_percentage: proj.build_percentage,
      progress_percentage: nextProgress,
      status: nextProgress === 100 ? "Completed" : proj.status,
      priority: proj.priority,
      tags: proj.tags,
      current_focus: proj.current_focus,
      deadline: proj.deadline,
      start_date: proj.start_date,
      goals: proj.goals,
      milestones: updatedMilestones
    };

    setPendingApproval({
      folderName: proj.folderName,
      fileName: "project.json",
      action: "Update Telemetry Metrics",
      targetPath: `C:\\Project\\${proj.folderName}\\.kaoruko\\project.json`,
      proposedContent: JSON.stringify(proposed, null, 2),
      onAuthorize: () => onSimulateTaskComplete(proj.id)
    });
  };

  const handleScaffoldClick = (folderName: string) => {
    setPendingApproval({
      folderName,
      fileName: ".kaoruko/ [Scaffold Tracker Folder]",
      action: "Initialize Tracker Folder",
      targetPath: `C:\\Project\\${folderName}\\.kaoruko\\`,
      proposedContent: `# Scaffolding 6 context tracking files:
1. .kaoruko/project.json (Telemetry metadata)
2. .kaoruko/project.md (AI metrics roadmap)
3. .kaoruko/roadmap.md (Milestone timeline)
4. .kaoruko/tasks.md (Sprint checklists)
5. .kaoruko/notes.md (Engineering scratchpad)
6. .kaoruko/context.md (Local OS guidelines)`,
      onAuthorize: () => onScaffoldProject && onScaffoldProject(folderName)
    });
  };

  const handleRepairClick = (folderName: string) => {
    setPendingApproval({
      folderName,
      fileName: ".kaoruko/ [Repair Telemetry Context]",
      action: "Initialize Tracker Folder",
      targetPath: `C:\\Project\\${folderName}\\.kaoruko\\`,
      proposedContent: `# Repairing missing or outdated/corrupted telemetry files:
1. Verify and parse project.json
2. Repair missing required parameters (id, title, status, priority, milestones, goals, tags)
3. Regenerate deleted markdown buffers (project.md, roadmap.md, tasks.md, notes.md, context.md)`,
      onAuthorize: async () => {
        try {
          const res = await fetch("/api/projects", {
            method: "PATCH",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({ folderName })
          });
          const data = await res.json();
          if (data.success) {
            pushActivity(folderName, "Successfully repaired corrupted/outdated .kaoruko files.");
          }
        } catch (e) {
          console.error("Failed to repair project telemetry directory", e);
        }
      }
    });
  };

  // Custom parser to render beautifully formatted markdown inside the editor container
  const renderMarkdown = (content: string) => {
    if (!content) return <p className="text-neutral-500 font-mono text-xs">Empty file context.</p>;

    return content.split("\n").map((line, idx) => {
      // Headers
      if (line.startsWith("# ")) {
        return (
          <h1 key={idx} className="text-sm font-bold text-white mb-4 mt-1 tracking-wide uppercase border-b border-[#1f1f23] pb-1.5 font-sans">
            {line.replace("# ", "")}
          </h1>
        );
      }
      if (line.startsWith("## ")) {
        return (
          <h2 key={idx} className="text-[11px] font-semibold text-neutral-300 mt-5 mb-2.5 tracking-wider uppercase font-sans flex items-center gap-1.5">
            <span className="h-1.5 w-1.5 rounded-full accent-bg-glow border border-cyan-500/20" style={{ backgroundColor: selectedColor.accent }} />
            {line.replace("## ", "")}
          </h2>
        );
      }
      // Completed items
      if (line.startsWith("- [x]") || line.startsWith("- `[x]`")) {
        return (
          <div key={idx} className="flex items-center gap-2.5 text-[10px] text-emerald-400 font-mono my-1.5 pl-1">
            <span className="shrink-0 bg-emerald-950/50 border border-emerald-500/30 px-1.5 py-0.5 rounded text-[8px] font-semibold tracking-wider">DONE</span>
            <span className="line-through text-neutral-400">{line.replace(/^- \[x\] |^- `\[x\]` /, "")}</span>
          </div>
        );
      }
      // In-progress items
      if (line.startsWith("- [/]") || line.startsWith("- `[/]`")) {
        return (
          <div key={idx} className="flex items-center gap-2.5 text-[10px] text-amber-400 font-mono my-1.5 pl-1">
            <span className="shrink-0 bg-amber-950/50 border border-amber-500/30 px-1.5 py-0.5 rounded text-[8px] font-semibold tracking-wider animate-pulse">ACTIVE</span>
            <span className="text-neutral-200">{line.replace(/^- \[\/\] |^- `\[\/\]` /, "")}</span>
          </div>
        );
      }
      // Pending tasks
      if (line.startsWith("- [ ]") || line.startsWith("- `[ ]`")) {
        return (
          <div key={idx} className="flex items-center gap-2.5 text-[10px] text-neutral-400 font-mono my-1.5 pl-1">
            <span className="shrink-0 bg-neutral-900/60 border border-neutral-700/60 px-1.5 py-0.5 rounded text-[8px] font-semibold tracking-wider">TODO</span>
            <span className="text-neutral-400">{line.replace(/^- \[ \] |^- `\[ \]` /, "")}</span>
          </div>
        );
      }
      // Unordered lists
      if (line.startsWith("- ")) {
        return (
          <div key={idx} className="flex items-start gap-2 text-[10px] text-neutral-300 ml-4 my-1">
            <span className="mt-1.5 h-1 w-1 rounded-full bg-neutral-500 shrink-0" />
            <span>{line.replace("- ", "")}</span>
          </div>
        );
      }

      // Empty spacing
      if (line.trim() === "") return <div key={idx} className="h-3" />;

      // Normal text paragraphs with code inline replacement
      const inlineCodeRegex = /`([^`]+)`/g;
      const parts = [];
      let lastIndex = 0;
      let match;

      while ((match = inlineCodeRegex.exec(line)) !== null) {
        if (match.index > lastIndex) {
          parts.push(line.substring(lastIndex, match.index));
        }
        parts.push(
          <code key={match.index} className="px-1.5 py-0.5 rounded bg-[#16161a] border border-[#2e2e34] text-cyan-300 font-mono text-[9px]">
            {match[1]}
          </code>
        );
        lastIndex = inlineCodeRegex.lastIndex;
      }
      if (lastIndex < line.length) {
        parts.push(line.substring(lastIndex));
      }

      return (
        <p key={idx} className="text-[10.5px] text-neutral-400 leading-relaxed font-sans mb-2">
          {parts.length > 0 ? parts : line}
        </p>
      );
    });
  };

  // Get project AI insights and health parameters dynamically
  const getAIAnalysis = () => {
    if (selectedProjectId === "p1") {
      return {
        health: "High Risk - Delayed Milestone",
        warning: "Phase 2 'WASM Bindings Stabilization' is delayed by 14 days. Current developer activity is heavily concentrated on standard gates. WASM compile pipelines are currently stagnant.",
        recommendation: "Shift visual mock tasks out of the active milestone list. Focus Rust-based test iterations on the core Accumulator bindings to clear WASM build buffers.",
        inactivityTimer: "Active (Last edit logged 2 hours ago)",
        urgency: "CRITICAL"
      };
    }
    if (selectedProjectId === "p2") {
      return {
        health: "Excellent Health - Highly Active",
        warning: "Vector index reads are highly optimized, but multi-agent sync mechanisms are unmapped in context configuration. Missing clear boundaries for local database buffering.",
        recommendation: "Ensure a secure local vector buffer is completed before integrating Ollama prompts. Establish strict token thresholds to prevent memory buffer overflows.",
        inactivityTimer: "Active (Last edit logged 5 minutes ago)",
        urgency: "STABLE"
      };
    }
    return {
      health: "Completed / Stagnant",
      warning: "Project is marked 100% completed. No active watcher edits detected in the last 72 hours. Mockup system is fully established.",
      recommendation: "Archiving project telemetry is recommended. Prepare codebase migration to standard repository wrappers or release final theme tokens.",
      inactivityTimer: "Stale (Inactive for 3 days)",
      urgency: "COMPLETE"
    };
  };

  const aiAnalysis = getAIAnalysis();

  // Generate metrics reports based on active tab
  const getReportsData = () => {
    switch (reportsTab) {
      case "weekly":
        return {
          hours: "38.5 hrs logged",
          edits: `${currentProject.local_edits * 3} file changes`,
          commits: `${currentProject.git_commits + 8} commits merged`,
          forecast: "Milestone completion expected on time.",
          accomplishments: [
            "Completed zero-knowledge cryptography schema reviews",
            "Wired vector indexing schemas locally under personal agent configuration",
            "Validated dark mode visual styles across 10 dashboard test frames"
          ],
          warnings: ["WASM compile performance is stutters on slower client nodes."]
        };
      case "monthly":
        return {
          hours: "154.2 hrs logged",
          edits: `${currentProject.local_edits * 12} file changes`,
          commits: `${currentProject.git_commits + 32} commits merged`,
          forecast: "Final project releases remain aligned to roadmap bounds.",
          accomplishments: [
            "Established fully localized personal AI operating system cockpit interface",
            "Deployed encrypted sandbox credential stores",
            "Achieved perfect glassmorphic look-and-feel specs in index.css"
          ],
          warnings: ["External Supabase APIs remain decoupled in mock sandbox."]
        };
      case "daily":
      default:
        return {
          hours: "6.2 hrs logged",
          edits: `${currentProject.local_edits} local saves`,
          commits: `${currentProject.git_commits} Git pushes`,
          forecast: "Active coding sprint on track.",
          accomplishments: [
            `Simulated ${currentProject.local_edits} workspace code edits`,
            `Registered ${currentProject.git_commits} commits in local VCS tracker`,
            "Synced folder structure context under simulated .kaoruko/ parameters"
          ],
          warnings: aiAnalysis.urgency === "CRITICAL" ? [aiAnalysis.warning] : []
        };
    }
  };

  const reportsData = getReportsData();

  // Filter activities to show only relevant entries for selected project
  const getProjectActivities = () => {
    const titleKeywords = currentProject.title.toLowerCase().split(" ");
    return activities.filter((act) => {
      const projLower = act.project.toLowerCase();
      const detailLower = act.detail.toLowerCase();
      return (
        titleKeywords.some((kw) => projLower.includes(kw) || detailLower.includes(kw)) ||
        projLower === "companion" ||
        projLower === "cockpit"
      );
    });
  };
  const projectActivities = getProjectActivities();

  if (activeViewMode === "detail") {
    // Task markdown parsing logic
    const parseTasksFromMarkdown = (mdContent: string) => {
      const completed: string[] = [];
      const inProgress: string[] = [];
      const pending: string[] = [];

      if (!mdContent) return { completed, inProgress, pending };

      const lines = mdContent.split("\n");
      for (const line of lines) {
        const trimmed = line.trim();
        if (trimmed.startsWith("- [x]") || trimmed.startsWith("- `[x]`") || trimmed.startsWith("- [X]") || trimmed.startsWith("- `[X]`")) {
          const taskText = trimmed.replace(/^- \[[xX]\] |^- `\[[xX]\]` /, "").trim();
          completed.push(taskText);
        } else if (trimmed.startsWith("- [/]") || trimmed.startsWith("- `[/]`")) {
          const taskText = trimmed.replace(/^- \[\/\] |^- `\[\/\]` /, "").trim();
          inProgress.push(taskText);
        } else if (trimmed.startsWith("- [ ]") || trimmed.startsWith("- `[ ]`")) {
          const taskText = trimmed.replace(/^- \[ \] |^- `\[ \]` /, "").trim();
          pending.push(taskText);
        }
      }

      return { completed, inProgress, pending };
    };

    const parsedTasks = parseTasksFromMarkdown(currentProject.virtualFiles?.["tasks.md"] || "");
    const completedTasks = parsedTasks.completed.length > 0 ? parsedTasks.completed : [
      "Configure backend JSON api endpoints",
      "Scaffold base pages files and assets"
    ];
    const inProgressTasks = parsedTasks.inProgress.length > 0 ? parsedTasks.inProgress : [
      "Sync simulators to disk",
      "Audit compiler check paths"
    ];
    const pendingTasks = parsedTasks.pending.length > 0 ? parsedTasks.pending : [
      "Seed calendar events rescheduling",
      "Optimize streaming text lag buffers"
    ];

    // Extract telemetry attributes
    const milestonesList = currentProject.milestones || [];
    const completedMilestonesCount = milestonesList.filter(m => m.completed).length;
    const remainingMilestonesCount = milestonesList.filter(m => !m.completed).length;

    // Notes board list
    const notesList = projectNotes[currentProject.id] || [];
    const filteredNotes = notesList.filter((note) => {
      const matchesSearch = !notesSearch ||
        note.title.toLowerCase().includes(notesSearch.toLowerCase()) ||
        note.content.toLowerCase().includes(notesSearch.toLowerCase()) ||
        note.category.toLowerCase().includes(notesSearch.toLowerCase());
      const matchesDate = !notesDateFilter || note.date === notesDateFilter;
      return matchesSearch && matchesDate;
    });

    const handleTogglePinNote = (noteId: string) => {
      setProjectNotes((prev) => {
        const list = prev[currentProject.id] || [];
        const updated = list.map((n) => n.id === noteId ? { ...n, pinned: !n.pinned } : n);
        return { ...prev, [currentProject.id]: updated };
      });
      pushActivity(currentProject.title, "Toggled engineering note pin status");
    };

    const handleAddNewNote = () => {
      if (!newNoteTitle.trim() || !newNoteText.trim()) return;
      const newNote = {
        id: "note-" + Date.now(),
        title: newNoteTitle,
        content: newNoteText,
        date: new Date().toISOString().split("T")[0],
        pinned: false,
        category: newNoteCategory
      };
      setProjectNotes((prev) => {
        const list = prev[currentProject.id] || [];
        return { ...prev, [currentProject.id]: [newNote, ...list] };
      });
      setNewNoteTitle("");
      setNewNoteText("");
      pushActivity(currentProject.title, `Added new engineering note: "${newNoteTitle}"`);
    };

    const handleSaveProjectDetails = async () => {
      // Update local state first
      projects.forEach((p) => {
        if (p.id === currentProject.id) {
          p.title = editTitle;
          p.description = editDesc;
          p.category = editCategory;
          p.owner = editOwner;
          p.priority = editPriority;
          p.status = editStatus;
        }
      });

      // Call PUT API to persist to disk if hasKaorukoFolder
      if (currentProject.hasKaorukoFolder) {
        try {
          await fetch("/api/projects", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              folderName: currentProject.folderName,
              title: editTitle,
              description: editDesc,
              category: editCategory,
              owner: editOwner,
              priority: editPriority,
              status: editStatus,
            }),
          });
        } catch (e) {
          console.error("Failed to save edited project metadata to disk", e);
        }
      }
      setEditModalOpen(false);
      pushActivity(editTitle, "Persisted project configuration updates to project.json");
    };

    const handleArchiveProject = async () => {
      projects.forEach((p) => {
        if (p.id === currentProject.id) {
          p.status = "Archived";
        }
      });

      if (currentProject.hasKaorukoFolder) {
        try {
          await fetch("/api/projects", {
            method: "PUT",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify({
              folderName: currentProject.folderName,
              status: "Archived"
            })
          });
        } catch (e) { }
      }
      pushActivity(currentProject.title, "Marked project status as Archived");
    };

    const getDocContent = (tab: string) => {
      switch (tab) {
        case "requirements":
          return `### 📋 Functional Specifications - ${currentProject.title}

1. **Dynamic FileWatch Polling Loops**
   - Automatically audit directories inside local sandbox limits \`C:\\Project\` at 4-second frequencies.
   - Ignore compiler cache outputs, local binary structures, or configuration maps.

2. **Telemetry Log Indexing**
   - Parse git VCS activity streams and log files to track milestones.
   - Maintain consistent telemetry logs inside project.json and checklist nodes inside documentation files.

3. **High-Tech Human-in-the-loop Security**
   - Require explicit developer approval on visual overlays prior to executing disk file modifications.`;

        case "architecture":
          return `### 🏛️ Platform Architecture Specification

The system utilizes Next.js 15 in React 19 concurrent batching environments:
\`\`\`
[Frontend Cockpit UI] <---> [/api/projects REST Endpoint] <---> [Local Workspace Storage]
    (React States Engine)            (Human-in-the-loop Gate)            (.kaoruko/ directory)
\`\`\`

#### core Pillars:
- **State engine**: Coordinates asynchronous polling updates and triggers synchronous telemetry edits.
- **Security gateway**: Intercepts writes to guarantee operations reside inside folder sandboxes.
- **FS Watcher Node**: Leverages continuous directory scans to capture saves and commit events in real-time.`;

        case "database":
          return `### 💾 Schema specs & telemetry config

Project metrics are synchronized dynamically inside the workspace's \`.kaoruko/project.json\` configuration:

\`\`\`json
{
  "id": "${currentProject.id}",
  "title": "${currentProject.title}",
  "local_edits": ${currentProject.local_edits},
  "git_commits": ${currentProject.git_commits},
  "progress_percentage": ${currentProject.progress_percentage},
  "status": "${currentProject.status}",
  "priority": "${currentProject.priority}"
}
\`\`\`
- Checklists are persisted directly within Markdown buffers (\`notes.md\`, \`tasks.md\`, \`roadmap.md\`) using standard markers (\`- [ ]\`, \`- [/]\`, \`- [x]\`).`;

        case "api":
          return `### 🔌 Local REST integration interfaces

- **GET \`/api/projects\`**: Audits folder names and returns active progress metrics.
- **POST \`/api/projects\`**: Scaffolds target workspaces and seeds base markdown timelines.
- **PUT \`/api/projects\`**: Merges telemetry attributes and writes log files securely to disk.`;

        case "meeting":
          return `### 👥 Standups & Sprints Sync

- **Sprint 12 Standup Meeting (June 01, 2026)**:
  - *Completed*: Stabilized TypeScript interface compile times and mapped custom sorting bounds.
  - *In Progress*: Hook up live telemetry edits to disk to enable direct markdown file appending.
  - *Next*: Design and construct the comprehensive 11-section Project Details Page.`;

        case "research":
          return `### 🔬 vector Indexes & telemetry Performance

- **Watcher Frequencies**: Polling frequencies of 4 seconds represent the ultimate trade-off between system refresh lags and CPU scheduler overheads.
- **Sub-pixel Glow Layering**: Applying glowing glass filters requires isolation parameters to bypass browser redraw paint locks.`;

        case "references":
          return `### 🔗 External Specs & SDK Links

- **React NextJS app router**: [NextJS Documentation](https://nextjs.org)
- **Lucide Icons registry**: [Lucide Library](https://lucide.dev)
- **CommonMark Syntax specification**: [Markdown Guidelines](https://commonmark.org)
- **FS Poller guidelines**: [Node.js FS SDK](https://nodejs.org)`;

        default:
          return "No document contents set.";
      }
    };

    return (
      <div className="flex flex-col gap-6 text-[#e4e4e7] animate-in fade-in slide-in-from-bottom-2 duration-300">

        {/* ==================== 1. PROJECT HEADER ==================== */}
        <div className="obsidian-card p-6 border border-[#1f1f23] relative flex flex-col gap-4">
          <div className="obsidian-card-accent" style={{ background: `linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent)` }} />

          <div className="flex flex-col lg:flex-row lg:items-start lg:justify-between gap-4">
            <div className="space-y-1.5">
              <div className="flex items-center gap-3">
                <button
                  onClick={() => setActiveViewMode("hub")}
                  className="flex items-center gap-1.5 px-2.5 py-1 bg-[#121214] border border-[#27272a] hover:border-neutral-500 rounded text-[9px] text-neutral-300 font-mono transition-all hover:text-white group cursor-pointer"
                >
                  <span className="group-hover:translate-x-[-1px] transition-transform">←</span>
                  <span>Back to Hub</span>
                </button>
                <div className="h-3 w-[1px] bg-neutral-800" />
                <span className="text-[10px] text-neutral-400 font-mono uppercase tracking-wider">
                  Category: <strong className="text-cyan-400 font-bold">{currentProject.category || "AI Productivity Platform"}</strong>
                </span>
              </div>

              <h1 className="text-xl lg:text-2xl font-black uppercase tracking-wider text-white flex items-center gap-2 mt-1">
                {currentProject.title}
                <span className="text-[8px] font-mono text-neutral-500 lowercase bg-[#0c0c0e] px-1.5 py-0.5 border border-neutral-900 rounded">
                  C:\Project\{currentProject.folderName}
                </span>
              </h1>

              <p className="text-xs text-neutral-400 max-w-3xl leading-relaxed">
                {currentProject.description || "Decoupled operational tracking configurations and development pipeline metrics."}
              </p>
              {currentProject.hasValidationIssues && (
                <div className="mt-3 p-3 bg-rose-950/20 border border-rose-500/30 text-rose-400 rounded-lg text-[10px] font-mono leading-normal flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 shrink-0 text-rose-400 mt-0.5" />
                  <div className="space-y-1">
                    <span className="font-bold uppercase block">⚠️ Telemetry Issues Detected in .kaoruko/</span>
                    <p className="text-neutral-400 text-[9.5px]">Some metadata configuration files are missing, empty, or have invalid parameters. Click <strong className="text-rose-300">Repair Telemetry</strong> above to automatically sync defaults:</p>
                    <ul className="list-disc pl-4 space-y-0.5 text-neutral-300">
                      {currentProject.validationErrors?.map((err, idx) => (
                        <li key={idx}>{err}</li>
                      ))}
                    </ul>
                  </div>
                </div>
              )}
            </div>

            {/* Actions Ribbon */}
            <div className="flex flex-wrap items-center gap-2 shrink-0">
              {currentProject.hasValidationIssues && (
                <button
                  onClick={() => currentProject.folderName && handleRepairClick(currentProject.folderName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-rose-500/10 border border-rose-500/30 hover:border-rose-400 rounded-md text-[10px] text-rose-300 font-bold font-mono transition-all hover:text-rose-400 cursor-pointer animate-pulse shadow-md"
                >
                  <RefreshCw className="h-3.5 w-3.5 shrink-0 animate-spin" />
                  <span>Repair Telemetry</span>
                </button>
              )}
              {!currentProject.hasKaorukoFolder && (
                <button
                  onClick={() => currentProject.folderName && handleScaffoldClick(currentProject.folderName)}
                  className="flex items-center gap-1.5 px-3 py-1.5 bg-amber-500/10 border border-amber-500/30 hover:border-amber-400 rounded-md text-[10px] text-amber-300 font-bold font-mono transition-all hover:text-amber-400 cursor-pointer animate-pulse shadow-md"
                >
                  <Plus className="h-3.5 w-3.5 shrink-0" />
                  <span>Initialize Tracker</span>
                </button>
              )}
              <button
                onClick={() => setEditModalOpen(true)}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] border border-[#27272a] hover:border-cyan-500/50 rounded-md text-[10px] text-neutral-300 font-bold font-mono transition-all hover:text-cyan-400 cursor-pointer"
              >
                <Edit className="h-3.5 w-3.5" />
                <span>Edit Project</span>
              </button>
              <button
                onClick={handleArchiveProject}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] border border-[#27272a] hover:border-rose-500/50 rounded-md text-[10px] text-neutral-300 font-bold font-mono transition-all hover:text-rose-400 cursor-pointer"
              >
                <Archive className="h-3.5 w-3.5" />
                <span>Archive</span>
              </button>
              <button
                onClick={() => {
                  pushActivity(currentProject.title, "Open remote repository trigger invoked [GitHub Integration]");
                  window.open("https://github.com/PraneshPrasathKA", "_blank");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] border border-[#27272a] hover:border-indigo-500/50 rounded-md text-[10px] text-neutral-300 font-bold font-mono transition-all hover:text-indigo-400 cursor-pointer"
              >
                <ExternalLink className="h-3.5 w-3.5" />
                <span>Repository</span>
              </button>
              <button
                onClick={() => {
                  setDocTab("requirements");
                  const docHubElement = document.getElementById("documentation-hub");
                  if (docHubElement) docHubElement.scrollIntoView({ behavior: "smooth" });
                  pushActivity(currentProject.title, "Scrolled to documentation section");
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] border border-[#27272a] hover:border-emerald-500/50 rounded-md text-[10px] text-neutral-300 font-bold font-mono transition-all hover:text-emerald-400 cursor-pointer"
              >
                <BookOpen className="h-3.5 w-3.5" />
                <span>Docs</span>
              </button>
              <button
                onClick={() => {
                  pushActivity(currentProject.title, `Opened folder on File Manager: C:\\Project\\${currentProject.folderName}`);
                }}
                className="flex items-center gap-1.5 px-3 py-1.5 bg-[#121214] border border-[#27272a] hover:border-amber-500/50 rounded-md text-[10px] text-neutral-300 font-bold font-mono transition-all hover:text-amber-400 cursor-pointer"
              >
                <FolderOpen className="h-3.5 w-3.5" />
                <span>File Manager</span>
              </button>
            </div>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-4 gap-4 border-t border-[#1a1a1f] pt-4 text-[10px] font-mono">
            <div className="space-y-1">
              <span className="text-neutral-500">PROJECT STATUS</span>
              <p className="flex items-center gap-1.5 font-bold">
                <span className={`h-1.5 w-1.5 rounded-full ${currentProject.status === "Archived" ? "bg-rose-500" : "bg-emerald-400"
                  }`} />
                <span className="text-white uppercase">{currentProject.status}</span>
              </p>
            </div>
            <div className="space-y-1">
              <span className="text-neutral-500">PRIORITY RANK</span>
              <p className="text-white font-bold uppercase tracking-wide">{currentProject.priority}</p>
            </div>
            <div className="space-y-1">
              <span className="text-neutral-500">TIMELINE CREATED</span>
              <p className="text-neutral-300">{currentProject.createdDate || "Jan 2026"}</p>
            </div>
            <div className="space-y-1">
              <span className="text-neutral-500">LAST SYNCED ACTIVITY</span>
              <p className="text-cyan-400 flex items-center gap-1">
                <Clock className="h-3 w-3 shrink-0" />
                {currentProject.lastUpdated || "2 Hours Ago"}
              </p>
            </div>
          </div>
        </div>

        {/* ==================== ROW 1: PROGRESS OVERVIEW + AI INSIGHTS ==================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* 2. Progress Overview (Left - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative flex flex-col justify-between">
            <div className="obsidian-card-accent" />
            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <TrendingUp className="h-4 w-4 text-[#8a84e2]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Sprints Progress Overview</h3>
            </div>

            <div className="grid grid-cols-2 gap-4">
              {/* Overall Progress circular mock */}
              <div className="bg-[#08080a] border border-[#1f1f23] rounded-lg p-4 flex flex-col items-center justify-center relative text-center">
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-neutral-800" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-cyan-400 transition-all duration-500" strokeWidth="2.5" strokeDasharray={`${currentProject.progress_percentage}, 100`} strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <span className="text-sm font-black font-mono text-white">{currentProject.progress_percentage}%</span>
                </div>
                <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest mt-3">Overall Progress</span>
              </div>

              {/* Sprint Progress circular mock */}
              <div className="bg-[#08080a] border border-[#1f1f23] rounded-lg p-4 flex flex-col items-center justify-center relative text-center">
                <div className="relative h-20 w-20 flex items-center justify-center">
                  <svg className="absolute inset-0 transform -rotate-90" viewBox="0 0 36 36">
                    <path className="text-neutral-800" strokeWidth="2.5" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                    <path className="text-indigo-400 transition-all duration-500" strokeWidth="2.5" strokeDasharray="65, 100" strokeLinecap="round" stroke="currentColor" fill="none" d="M18 2.0845 a 15.9155 15.9155 0 0 1 0 31.831 a 15.9155 15.9155 0 0 1 0 -31.831" />
                  </svg>
                  <span className="text-sm font-black font-mono text-white">65%</span>
                </div>
                <span className="text-[9px] font-mono text-neutral-400 uppercase tracking-widest mt-3">Sprint Progress</span>
              </div>
            </div>

            <div className="grid grid-cols-4 gap-2 text-center mt-4">
              <div className="bg-[#060608] border border-neutral-900 rounded p-2">
                <span className="block text-white text-xs font-bold font-mono">48</span>
                <span className="text-[7.5px] uppercase tracking-wider text-neutral-500">Tasks Done</span>
              </div>
              <div className="bg-[#060608] border border-neutral-900 rounded p-2">
                <span className="block text-neutral-400 text-xs font-bold font-mono">12</span>
                <span className="text-[7.5px] uppercase tracking-wider text-neutral-500">Tasks Left</span>
              </div>
              <div className="bg-[#060608] border border-neutral-900 rounded p-2">
                <span className="block text-emerald-400 text-xs font-bold font-mono">{completedMilestonesCount}</span>
                <span className="text-[7.5px] uppercase tracking-wider text-neutral-500">Milestones Done</span>
              </div>
              <div className="bg-[#060608] border border-neutral-900 rounded p-2">
                <span className="block text-amber-400 text-xs font-bold font-mono">{remainingMilestonesCount}</span>
                <span className="text-[7.5px] uppercase tracking-wider text-neutral-500">Milestones Left</span>
              </div>
            </div>
          </div>

          {/* 3. AI Insights Panel (Right - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative">
            <div className="obsidian-card-accent" />
            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <Bot className="h-4 w-4 text-cyan-400 animate-pulse" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Kaoruko Strategic Intelligence</h3>
            </div>

            <div className="space-y-2.5 max-h-[220px] overflow-y-auto pr-1">
              {[
                { text: "Project activity increased by 12% this week.", type: "trend", icon: Activity, color: "text-cyan-400 bg-cyan-950/20 border-cyan-800/30" },
                { text: "Sprint completion velocity remains 8% ahead of schedule.", type: "success", icon: CheckCircle, color: "text-emerald-400 bg-emerald-950/20 border-emerald-800/30" },
                { text: "Upcoming milestone 'Layout specs' deadline is in 5 days.", type: "warning", icon: Clock, color: "text-amber-400 bg-amber-950/20 border-amber-800/30" },
                { text: `Current activity counts: ${currentProject.local_edits} local saves & ${currentProject.git_commits} commits.`, type: "info", icon: GitCommit, color: "text-indigo-400 bg-indigo-950/20 border-indigo-800/30" },
                { text: "Current velocity metrics predict sprint completion 3 days early.", type: "forecast", icon: Sparkles, color: "text-purple-400 bg-purple-950/20 border-purple-800/30" }
              ].map((insight, idx) => {
                const Icon = insight.icon;
                return (
                  <div key={idx} className={`flex items-start gap-2.5 p-2.5 border rounded-lg text-[10.5px] ${insight.color} transition-all hover:translate-x-1`}>
                    <Icon className="h-4 w-4 shrink-0 mt-0.5" />
                    <p className="leading-relaxed font-sans font-medium">{insight.text}</p>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ==================== ROW 2: MILESTONE TRACKER ==================== */}
        <div className="obsidian-card p-5 border border-[#1f1f23] relative">
          <div className="obsidian-card-accent" />
          <style>{`
            @keyframes cyber-flicker {
              0%, 100% { opacity: 1; filter: drop-shadow(0 0 10px rgba(34, 197, 94, 0.9)); background-color: #22C55E; }
              50% { opacity: 0.3; filter: drop-shadow(0 0 2px rgba(34, 197, 94, 0.3)); background-color: #15803d; }
              25%, 75% { opacity: 0.8; filter: drop-shadow(0 0 6px rgba(34, 197, 94, 0.7)); background-color: #22C55E; }
            }
            .animate-cyber-flicker {
              animation: cyber-flicker 1.5s infinite alternate;
            }
            .milestones-scroll::-webkit-scrollbar {
              height: 4px;
            }
            .milestones-scroll::-webkit-scrollbar-track {
              background: #020104;
            }
            .milestones-scroll::-webkit-scrollbar-thumb {
              background: rgba(34, 197, 94, 0.25);
              border-radius: 2px;
            }
            .milestones-scroll::-webkit-scrollbar-thumb:hover {
              background: #22C55E;
              box-shadow: 0 0 8px #22C55E;
            }
          `}</style>
          <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 mb-5">
            <div className="flex items-center gap-2">
              <Calendar className="h-4 w-4 text-[#22C55E]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Milestone Sprint Tracker</h3>
            </div>
            <span className="text-[9px] font-mono text-neutral-400 uppercase">Chronological Order</span>
          </div>

          <div className="flex items-stretch gap-0 overflow-x-auto pb-4 pt-2 milestones-scroll">
            {(() => {
              const activeIndex = milestonesList.findIndex(m => !m.completed);
              return milestonesList.map((milestone, idx) => {
                const completed = milestone.completed;
                const isActive = !completed && idx === activeIndex;
                
                // Determine status text/color
                const statusText = completed ? "Completed" : isActive ? "In Progress" : "Upcoming";
                const statusColors = completed
                  ? "bg-emerald-950/30 text-emerald-400 border-emerald-500/20"
                  : isActive
                    ? "bg-[#22C55E]/10 text-[#22C55E] border-[#22C55E]/30"
                    : "bg-[#121214] text-neutral-400 border-neutral-800";

                return (
                  <React.Fragment key={idx}>
                    {/* Milestone Card */}
                    <div className={`shrink-0 w-80 p-4 rounded-xl flex flex-col justify-between relative group transition-all ${
                      completed
                        ? "bg-[#08080a] border border-emerald-500/10 shadow-[0_0_15px_rgba(34,197,94,0.02)] hover:border-[#22C55E]/30"
                        : isActive
                        ? "bg-[#0c120e] border border-[#22C55E] shadow-[0_0_20px_rgba(34,197,94,0.25)]"
                        : "bg-[#08080a] border border-[#1f1f23] hover:border-neutral-700"
                    }`}>
                      {completed && <div className="absolute top-0 right-0 h-1.5 w-1.5 rounded-full bg-emerald-400 m-3 shadow-[0_0_6px_#22C55E]" />}
                      <div>
                        <div className="flex items-start gap-2.5">
                          <span
                            className={`shrink-0 mt-0.5 h-3.5 w-3.5 rounded flex items-center justify-center border font-bold text-[8px] cursor-pointer transition-all ${completed
                              ? "bg-emerald-950/50 border-emerald-500/40 text-emerald-400"
                              : "border-neutral-700 hover:border-neutral-400 text-transparent"
                              }`}
                            onClick={() => {
                              handleTaskCompleteClick(currentProject);
                            }}
                          >
                            ✓
                          </span>
                          <div>
                            <span className={`text-[11px] font-bold text-white block ${completed ? "line-through text-neutral-500" : ""}`}>
                              {milestone.title}
                            </span>
                            <span className="text-[8px] font-mono text-neutral-500 block mt-1">DUE: {milestone.deadline}</span>
                          </div>
                        </div>
                        <p className="text-[10px] text-neutral-400 leading-normal mt-3 pl-6 font-sans">
                          {completed ? "Milestone task items successfully benchmarked." : isActive ? "Active modules core development in progress." : "Scaffold dependencies scheduled."}
                        </p>
                      </div>

                      <div className="flex items-center justify-between border-t border-[#1a1a1f] pt-3.5 mt-4 pl-6">
                        <span className={`text-[8px] font-bold font-mono px-2 py-0.5 rounded border uppercase tracking-wider ${statusColors}`}>
                          {statusText}
                        </span>
                        <span className="text-[9px] font-bold font-mono text-neutral-300">
                          {completed ? "100% DONE" : isActive ? "65% ACTIVE" : "0% WAITING"}
                        </span>
                      </div>
                    </div>

                    {/* Connecting Line (Only between cards) */}
                    {idx < milestonesList.length - 1 && (
                      <div className="flex items-center shrink-0 px-3 self-center">
                        <div className={`h-[2px] w-12 transition-all duration-500 ${
                          completed && milestonesList[idx + 1]?.completed
                            ? "bg-[#22C55E] shadow-[0_0_8px_#22C55E]"
                            : completed && !milestonesList[idx + 1]?.completed && idx + 1 === activeIndex
                            ? "h-[2px] w-12 bg-[#22C55E] animate-cyber-flicker shadow-[0_0_12px_#22C55E]"
                            : "bg-neutral-800 shadow-none"
                        }`} />
                      </div>
                    )}
                  </React.Fragment>
                );
              });
            })()}
          </div>
        </div>

        {/* ==================== ROW 3: CURRENT SPRINT ==================== */}
        {/* ==================== ROW 3: CURRENT SPRINT ==================== */}
        <div className="rounded-2xl bg-[#0D0D0E]/80 border border-[#22C55E]/15 shadow-[0_0_30px_rgba(34,197,94,0.02)] p-6 relative overflow-hidden backdrop-blur-md">
          <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-[#22C55E]/40 to-transparent" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#1f1f23] pb-4 mb-5 gap-4">
            <div>
              <span className="text-[8px] font-bold font-mono text-[#22C55E] uppercase tracking-widest block mb-0.5 animate-pulse">
                • Active Sprint Execution
              </span>
              <h3 className="text-sm font-black uppercase tracking-wider text-white font-cyber">
                Active Horizon: {currentProject.title}
              </h3>
            </div>

            <div className="flex items-center gap-4 text-[10px] font-mono shrink-0">
              <span className="text-neutral-500">START: <strong className="text-neutral-300">{currentProject.start_date || "2026-06-01"}</strong></span>
              <span className="text-neutral-500">DEADLINE: <strong className="text-neutral-300">{currentProject.deadline || "2026-09-30"}</strong></span>
              <div className="flex items-center gap-2 bg-[#121c15] border border-[#22C55E]/20 px-2.5 py-1 rounded-md">
                <span className="h-1.5 w-1.5 rounded-full bg-[#22C55E] animate-pulse" />
                <span className="text-[#22C55E] font-bold uppercase text-[9px]">{currentProject.progress_percentage}% Active</span>
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-6 items-stretch">

            {/* Sprint Goal Card */}
            <div className="lg:col-span-4 bg-[#08080a] border border-[#22C55E]/10 p-5 rounded-xl flex flex-col justify-between shadow-inner relative">
              <div className="absolute top-0 right-0 h-1.5 w-1.5 rounded-full bg-[#22C55E] m-4 animate-pulse" />
              <div>
                <p className="text-[8.5px] uppercase font-mono tracking-wider text-[#22C55E]/70 mb-3.5 font-bold">ACTIVE OBJECTIVES</p>
                <div className="bg-[#050507] border border-neutral-900 rounded-lg p-3.5 font-mono text-[10px] leading-relaxed text-neutral-300">
                  {currentProject.current_focus || "Configure .kaoruko context scopes and outline core sprints."}
                </div>
              </div>

              {/* Progress bar visualizer */}
              <div className="mt-6">
                <div className="flex justify-between items-center text-[9px] font-mono text-neutral-400 mb-1.5">
                  <span>Active Focus Completion:</span>
                  <span className="text-[#22C55E] font-bold">{currentProject.progress_percentage}%</span>
                </div>
                <div className="h-2 w-full bg-[#050506] border border-neutral-900 rounded-full overflow-hidden">
                  <div
                    className="h-full bg-[#22C55E] rounded-full transition-all duration-500 shadow-[0_0_8px_#22C55E]"
                    style={{ width: `${currentProject.progress_percentage}%` }}
                  />
                </div>
              </div>
            </div>

            {/* Sprint Tasks Lists */}
            <div className="lg:col-span-8 grid grid-cols-1 md:grid-cols-3 gap-4">
              {/* Completed column */}
              <div className="bg-[#050507]/60 border border-[#22C55E]/10 rounded-xl p-4.5 space-y-3.5 flex flex-col justify-between">
                <div>
                  <p className="text-[8.5px] uppercase font-mono font-bold tracking-wider text-[#22C55E]/80 flex items-center justify-between border-b border-neutral-900 pb-2">
                    <span>Completed [{completedTasks.length}]</span>
                    <CheckCircle className="h-3.5 w-3.5 text-[#22C55E]" />
                  </p>
                  <div className="max-h-[200px] overflow-y-auto space-y-2 pr-0.5 mt-2.5">
                    {completedTasks.map((t, idx) => (
                      <div key={idx} className="p-3 bg-[#080b08]/85 border border-[#22C55E]/10 rounded-lg text-[10px] text-neutral-450 line-through leading-normal font-sans transition-all hover:bg-[#0c120e]">
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* In Progress column */}
              <div className="bg-[#050507]/60 border border-[#22C55E]/15 rounded-xl p-4.5 space-y-3.5 flex flex-col justify-between shadow-[0_0_15px_rgba(34,197,94,0.01)]">
                <div>
                  <p className="text-[8.5px] uppercase font-mono font-bold tracking-wider text-[#22C55E] flex items-center justify-between border-b border-neutral-900 pb-2">
                    <span>In Progress [{inProgressTasks.length}]</span>
                    <Activity className="h-3.5 w-3.5 text-[#22C55E] animate-pulse" />
                  </p>
                  <div className="max-h-[200px] overflow-y-auto space-y-2 pr-0.5 mt-2.5">
                    {inProgressTasks.map((t, idx) => (
                      <div key={idx} className="p-3 bg-[#0b120c]/90 border border-[#22C55E]/30 rounded-lg text-[10px] text-white flex items-center justify-between font-sans leading-normal shadow-[0_0_8px_rgba(34,197,94,0.05)] hover:border-[#22C55E] transition-all">
                        <span className="pr-1.5 font-medium">{t}</span>
                        <span className="h-1.5 w-1.5 shrink-0 rounded-full bg-[#22C55E] animate-ping" />
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Pending column */}
              <div className="bg-[#050507]/60 border border-neutral-900 rounded-xl p-4.5 space-y-3.5 flex flex-col justify-between">
                <div>
                  <p className="text-[8.5px] uppercase font-mono font-bold tracking-wider text-neutral-500 flex items-center justify-between border-b border-neutral-900 pb-2">
                    <span>Pending Tasks [{pendingTasks.length}]</span>
                    <Clock className="h-3.5 w-3.5 text-neutral-500" />
                  </p>
                  <div className="max-h-[200px] overflow-y-auto space-y-2 pr-0.5 mt-2.5">
                    {pendingTasks.map((t, idx) => (
                      <div key={idx} className="p-3 bg-[#08080a] border border-neutral-900 rounded-lg text-[10px] text-neutral-400 leading-normal font-sans hover:border-neutral-700 transition-all">
                        {t}
                      </div>
                    ))}
                  </div>
                </div>
              </div>
            </div>

          </div>
        </div>

        {/* ==================== ROW 4: TIMELINE + ANALYTICS ==================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">
          {/* 6. Activity Timeline (Left - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative flex flex-col">
            <div className="obsidian-card-accent" />

            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <Activity className="h-4 w-4 text-cyan-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Repository Watch Timeline</h3>
            </div>

            <div className="flex-1 space-y-3.5 max-h-[300px] overflow-y-auto pr-1">
              {projectActivities.length > 0 ? (
                projectActivities.map((act, idx) => (
                  <div key={idx} className="flex gap-3 text-[10.5px] items-start border-l border-neutral-800 ml-2 pl-3.5 relative before:absolute before:left-[-3px] before:top-[4px] before:h-1.5 before:w-1.5 before:rounded-full before:bg-cyan-500">
                    <span className="text-[8px] font-mono text-neutral-500 shrink-0 mt-0.5 bg-[#0a0a0d] border border-neutral-900 px-1 rounded">{act.time}</span>
                    <div>
                      <span className="text-white font-semibold font-mono block text-[9.5px]">{act.project} Log:</span>
                      <p className="text-neutral-400 leading-normal font-sans mt-0.5">{act.detail}</p>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-neutral-500 py-12">
                  <Activity className="h-8 w-8 text-neutral-700 animate-pulse mb-3" />
                  <p className="text-[10px] font-mono">No telemetry events logged for this project today.</p>
                </div>
              )}
            </div>
          </div>

          {/* 7. Development Analytics (Right - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative flex flex-col justify-between">
            <div className="obsidian-card-accent" />

            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <Cpu className="h-4 w-4 text-indigo-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">VCS Engineering Analytics</h3>
            </div>

            <div className="grid grid-cols-2 md:grid-cols-4 gap-2.5 mb-4">
              <div className="bg-[#08080a] border border-[#1f1f23] p-2.5 rounded-lg">
                <span className="text-[8px] uppercase tracking-wider text-neutral-500 block">TOTAL COMMITS</span>
                <span className="text-lg font-bold font-mono text-white mt-1 block">{currentProject.git_commits}</span>
              </div>
              <div className="bg-[#08080a] border border-[#1f1f23] p-2.5 rounded-lg">
                <span className="text-[8px] uppercase tracking-wider text-neutral-500 block">TOTAL SAVES</span>
                <span className="text-lg font-bold font-mono text-cyan-300 mt-1 block">{currentProject.local_edits}</span>
              </div>
              <div className="bg-[#08080a] border border-[#1f1f23] p-2.5 rounded-lg">
                <span className="text-[8px] uppercase tracking-wider text-neutral-500 block">CODE ADDED</span>
                <span className="text-lg font-bold font-mono text-emerald-400 mt-1 block">+420</span>
              </div>
              <div className="bg-[#08080a] border border-[#1f1f23] p-2.5 rounded-lg">
                <span className="text-[8px] uppercase tracking-wider text-neutral-500 block">CODE REMOVED</span>
                <span className="text-lg font-bold font-mono text-rose-400 mt-1 block">-85</span>
              </div>
            </div>

            {/* Sparkline SVG Chart */}
            <div className="bg-[#08080a] border border-[#1f1f23] p-3 rounded-lg flex flex-col justify-between">
              <div className="flex justify-between items-center text-[8.5px] font-mono text-neutral-500 mb-2">
                <span>VCS Watch Velocity (Saves/Commits Trends)</span>
                <span className="text-cyan-400">Avg: 14 actions/day</span>
              </div>
              <div className="h-14 w-full bg-[#040405] border border-neutral-900 rounded overflow-hidden relative">
                <svg className="h-full w-full" viewBox="0 0 200 50" preserveAspectRatio="none">
                  <path
                    d="M0 45 Q25 25 50 35 T100 15 T150 28 T200 10 L200 50 L0 50 Z"
                    fill="url(#sparkline-grad)"
                    stroke="none"
                  />
                  <path
                    d="M0 45 Q25 25 50 35 T100 15 T150 28 T200 10"
                    fill="none"
                    stroke="#22d3ee"
                    strokeWidth="1.5"
                    className="neural-wave-path"
                  />
                  <defs>
                    <linearGradient id="sparkline-grad" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="0%" stopColor="#22d3ee" stopOpacity="0.25" />
                      <stop offset="100%" stopColor="#22d3ee" stopOpacity="0.0" />
                    </linearGradient>
                  </defs>
                </svg>
              </div>
            </div>

            <div className="grid grid-cols-3 gap-2 text-[9px] font-mono text-neutral-500 mt-3 pt-3 border-t border-[#1a1a1f]">
              <div>
                <span>Last Commit:</span>
                <strong className="text-white block mt-0.5">2 Hours Ago</strong>
              </div>
              <div>
                <span>Most Active:</span>
                <strong className="text-white block mt-0.5">Monday</strong>
              </div>
              <div>
                <span>Avg Duration:</span>
                <strong className="text-white block mt-0.5">42 mins/session</strong>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 8. DOCUMENTATION HUB ==================== */}
        <div id="documentation-hub" className="obsidian-card p-5 border border-[#1f1f23] relative">
          <div className="obsidian-card-accent" />

          <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
            <BookOpen className="h-4 w-4 text-[#8a84e2]" />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Centralized Knowledge Hub</h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-12 gap-5 min-h-[280px]">
            {/* Doc Sidebar Tab selectors */}
            <div className="sm:col-span-3 flex flex-col gap-1.5 border-r border-[#1f1f23] pr-4 bg-transparent">
              <span className="text-[8.5px] uppercase font-mono tracking-widest text-[#7c77a6] mb-2 font-bold pl-1 block">DOC SECTIONS</span>
              {[
                { tab: "project.md", label: "Project Profile (project.md)", icon: FileText },
                { tab: "roadmap.md", label: "Roadmap Milestones (roadmap.md)", icon: Cpu },
                { tab: "tasks.md", label: "Sprint Checklists (tasks.md)", icon: CheckSquare },
                { tab: "notes.md", label: "Engineering Notes (notes.md)", icon: FileCode },
                { tab: "context.md", label: "OS Boundaries (context.md)", icon: BookOpen },
                { tab: "project.json", label: "Structured Telemetry (project.json)", icon: Link }
              ].map((section) => {
                const isActive = docTab === section.tab;
                const Icon = section.icon;
                return (
                  <button
                    key={section.tab}
                    onClick={() => setDocTab(section.tab)}
                    className={`w-full flex items-center gap-2.5 px-3 py-2.5 rounded-lg text-left text-[10.5px] font-mono border transition-all cursor-pointer ${isActive
                      ? "bg-[#141418] border-[#383842] text-cyan-300 font-semibold shadow-inner"
                      : "border-transparent text-neutral-400 hover:bg-[#0c0c0f] hover:text-white"
                      }`}
                  >
                    <Icon className={`h-4 w-4 ${isActive ? "text-cyan-400" : "text-neutral-500"}`} />
                    <span className="truncate">{section.label}</span>
                  </button>
                );
              })}
            </div>

            {/* Doc Display Area */}
            <div className="sm:col-span-9 bg-[#08080a] border border-[#1f1f23] p-4.5 rounded-xl overflow-y-auto max-h-[340px] flex flex-col font-mono text-xs text-neutral-300">
              <div className="flex items-center justify-between text-[9px] font-mono text-neutral-500 border-b border-[#1b1b22] pb-2.5 mb-3.5">
                <span className="flex items-center gap-1.5">
                  <FileText className="h-3.5 w-3.5 text-cyan-400" />
                  <span>workspace: <strong className="text-neutral-300">.kaoruko/{docTab}</strong></span>
                </span>
                <span>UTF-8 • Sandbox Access</span>
              </div>

              <div className="flex-1 space-y-2 pr-1 font-sans">
                {docTab === "project.json" ? (
                  <pre className="text-[10px] text-neutral-300 font-mono bg-neutral-950 p-3 rounded-lg border border-neutral-900 overflow-x-auto whitespace-pre-wrap">
                    {JSON.stringify({
                      id: currentProject.id,
                      title: currentProject.title,
                      description: currentProject.description,
                      local_edits: currentProject.local_edits,
                      git_commits: currentProject.git_commits,
                      build_percentage: currentProject.build_percentage,
                      progress_percentage: currentProject.progress_percentage,
                      status: currentProject.status,
                      priority: currentProject.priority,
                      tags: currentProject.tags,
                      current_focus: currentProject.current_focus,
                      deadline: currentProject.deadline,
                      start_date: currentProject.start_date,
                      goals: currentProject.goals,
                      milestones: currentProject.milestones,
                      category: currentProject.category,
                      owner: currentProject.owner
                    }, null, 2)}
                  </pre>
                ) : (
                  renderMarkdown(currentProject.virtualFiles?.[docTab] || "")
                )}
              </div>
            </div>
          </div>
        </div>

        {/* ==================== 9. NOTES SECTION ==================== */}
        <div className="obsidian-card p-5 border border-[#1f1f23] relative">
          <div className="obsidian-card-accent" />

          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#1f1f23] pb-3 mb-4.5 gap-4">
            <div className="flex items-center gap-2">
              <FileCode className="h-4 w-4 text-[#8a84e2]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Project-Specific Engineering Notes</h3>
            </div>

            {/* Notes Search bar ribbon */}
            <div className="flex items-center gap-2.5 shrink-0">
              <div className="relative">
                <Search className="absolute inset-y-0 left-0 pl-2.5 h-3.5 w-3.5 text-neutral-500 self-center pointer-events-none mt-2" />
                <input
                  type="text"
                  placeholder="Search notes..."
                  value={notesSearch}
                  onChange={(e) => setNotesSearch(e.target.value)}
                  className="pl-8 pr-3 py-1.5 text-[10.5px] bg-[#08080a] border border-[#27272a] hover:border-neutral-500 focus:border-cyan-500 focus:outline-none rounded text-white font-mono transition-all w-[150px]"
                />
              </div>
              <input
                type="date"
                value={notesDateFilter}
                onChange={(e) => setNotesDateFilter(e.target.value)}
                className="px-2 py-1 bg-[#08080a] border border-[#27272a] hover:border-neutral-500 focus:border-cyan-500 focus:outline-none rounded text-[10px] text-neutral-400 font-mono transition-all"
              />
            </div>
          </div>

          <div className="grid grid-cols-1 lg:grid-cols-12 gap-5 items-start">
            {/* Note Cards Board Grid (Left - 8/12 Columns) */}
            <div className="lg:col-span-8 space-y-3.5 max-h-[350px] overflow-y-auto pr-1.5">
              {filteredNotes.length > 0 ? (
                filteredNotes.sort((a, b) => (b.pinned ? 1 : 0) - (a.pinned ? 1 : 0)).map((note) => (
                  <div
                    key={note.id}
                    className={`p-4 bg-[#08080a] border rounded-xl flex flex-col justify-between transition-all hover:bg-[#0b0b0e] relative ${note.pinned ? "border-amber-500/30 shadow-[0_0_15px_rgba(245,158,11,0.05)]" : "border-[#1f1f23]"
                      }`}
                  >
                    <div className="flex items-start justify-between gap-3">
                      <div>
                        <div className="flex items-center gap-2">
                          {note.pinned && <Pin className="h-3.5 w-3.5 text-amber-500 fill-amber-500/20 rotate-45 shrink-0" />}
                          <span className="text-[11px] font-bold text-white block">{note.title}</span>
                        </div>
                        <span className="text-[8px] font-mono text-neutral-500 block mt-1">
                          DATE: {note.date} • CATEGORY: <strong className="text-cyan-400 font-bold">{note.category}</strong>
                        </span>
                        <p className="text-[10px] text-neutral-300 leading-relaxed font-sans mt-2.5">
                          {note.content}
                        </p>
                      </div>

                      <button
                        onClick={() => handleTogglePinNote(note.id)}
                        className={`p-1.5 border rounded hover:text-amber-400 transition-colors cursor-pointer bg-[#121214] border-neutral-800 ${note.pinned ? "text-amber-500" : "text-neutral-500"
                          }`}
                        title={note.pinned ? "Unpin Note" : "Pin Note"}
                      >
                        <Pin className="h-3.5 w-3.5" />
                      </button>
                    </div>
                  </div>
                ))
              ) : (
                <div className="flex flex-col items-center justify-center text-center text-neutral-500 py-16 border border-[#1f1f23] rounded-xl bg-[#08080a]">
                  <FileText className="h-10 w-10 text-neutral-700 animate-pulse mb-3" />
                  <p className="text-[10.5px] font-mono">No engineering scratchpad notes found matching search filters.</p>
                </div>
              )}
            </div>

            {/* Note Adding Form (Right - 4/12 Columns) */}
            <div className="lg:col-span-4 bg-[#08080a] border border-[#1f1f23] p-4 rounded-xl space-y-3.5">
              <p className="text-[8.5px] uppercase font-mono tracking-wider text-[#7c77a6] font-bold border-b border-[#1a1a1f] pb-1.5 flex items-center gap-1">
                <Plus className="h-3.5 w-3.5 text-cyan-400" />
                <span>WRITE AN ENGINEERING NOTE</span>
              </p>

              <div className="space-y-3">
                <div className="space-y-1">
                  <label className="text-[8px] uppercase tracking-wider text-neutral-500 font-mono">NOTE SUMMARY TITLE</label>
                  <input
                    type="text"
                    placeholder="Enter short title summary..."
                    value={newNoteTitle}
                    onChange={(e) => setNewNoteTitle(e.target.value)}
                    className="w-full px-2.5 py-2 text-[10px] bg-[#0c0c0e] border border-neutral-850 hover:border-neutral-700 focus:border-cyan-500 focus:outline-none rounded text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] uppercase tracking-wider text-neutral-500 font-mono">WORKSPACE CATEGORY</label>
                  <input
                    type="text"
                    placeholder="e.g. AI, Database, Frontend"
                    value={newNoteCategory}
                    onChange={(e) => setNewNoteCategory(e.target.value)}
                    className="w-full px-2.5 py-2 text-[10px] bg-[#0c0c0e] border border-neutral-850 hover:border-neutral-700 focus:border-cyan-500 focus:outline-none rounded text-white font-mono"
                  />
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] uppercase tracking-wider text-neutral-500 font-mono">DETAILED TEXT CONTENT</label>
                  <textarea
                    rows={3}
                    placeholder="Store local observations, architectural notes..."
                    value={newNoteText}
                    onChange={(e) => setNewNoteText(e.target.value)}
                    className="w-full px-2.5 py-2 text-[10px] bg-[#0c0c0e] border border-neutral-850 hover:border-neutral-700 focus:border-cyan-500 focus:outline-none rounded text-white font-sans resize-none leading-relaxed"
                  />
                </div>

                <button
                  onClick={handleAddNewNote}
                  disabled={!newNoteTitle.trim() || !newNoteText.trim()}
                  className="w-full py-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-400 text-indigo-300 font-bold uppercase rounded-md text-[9px] tracking-wider transition-all duration-300 cursor-pointer disabled:opacity-40 disabled:pointer-events-none"
                >
                  Save Note to Sandbox
                </button>
              </div>
            </div>
          </div>
        </div>

        {/* ==================== ROW 7: DEPENDENCIES + RESOURCES ==================== */}
        <div className="grid grid-cols-1 xl:grid-cols-12 gap-6">

          {/* 10. Dependencies & Modules (Left - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative flex flex-col justify-between">
            <div className="obsidian-card-accent" />

            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <Boxes className="h-4 w-4 text-[#8a84e2]" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Project Modules & Dependencies Tree</h3>
            </div>

            <div className="bg-[#08080a] border border-[#1f1f23] p-4 rounded-xl flex-1 font-mono text-[10px] leading-relaxed relative">
              <p className="text-[8px] uppercase tracking-wider text-neutral-500 block mb-3">STRUCTURE MAP</p>

              <div className="space-y-2 select-none">
                <div className="flex items-center gap-2 text-white font-bold cursor-pointer hover:text-cyan-300">
                  <span>📂</span>
                  <span>{currentProject.title} (Root Environment)</span>
                </div>

                {[
                  { name: "AI Assistant Engine", desc: "Coordinates local LLM text streams and vector pipelines.", dep: "Ollama API, ChromaDB Vector Index" },
                  { name: "Dev Hub Telemetry Monitor", desc: "Continuous Chokidar filesystem directory scanner.", dep: "NodeJS FileSystem SDK" },
                  { name: "Device Android Monitor", desc: "Coordinates signal strength and charging statuses.", dep: "ADB Local Bridges" },
                  { name: "Calendar Rescheduling Core", desc: "Dynamic timetable slot rearranging engine.", dep: "Reschedule proposals API" },
                  { name: "Communication Interceptor", desc: "Intercepts mobile notifications and intercept buffers.", dep: "OAuth Integrations" },
                  { name: "Knowledge base Indexer", desc: "Indexes context rules and meeting engineering timelines.", dep: "Markdown Buffers" }
                ].map((mod, idx) => {
                  const isHighlighted = highlightedModule === mod.name;
                  return (
                    <div
                      key={idx}
                      onClick={() => setHighlightedModule(isHighlighted ? null : mod.name)}
                      className={`pl-5 border-l border-neutral-800 ml-2 py-1.5 transition-all hover:bg-neutral-900/30 rounded px-1.5 cursor-pointer relative before:absolute before:left-[-1px] before:top-[12px] before:h-[1px] before:w-[6px] before:bg-neutral-850 ${isHighlighted ? "bg-indigo-950/20 border-l border-indigo-500/50" : ""
                        }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="text-neutral-200 hover:text-cyan-300">├── ⚙️ {mod.name}</span>
                        <span className="text-[7.5px] uppercase font-bold text-neutral-500 tracking-wider">ACTIVE</span>
                      </div>

                      {isHighlighted && (
                        <div className="mt-2 p-2 bg-[#040405] border border-neutral-850 rounded animate-in fade-in duration-200">
                          <p className="text-neutral-400 leading-normal text-[9px] font-sans">{mod.desc}</p>
                          <p className="text-indigo-400 text-[8.5px] mt-1.5 uppercase font-bold">DEPS: <strong className="text-neutral-300">{mod.dep}</strong></p>
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>
          </div>

          {/* 11. Clickable Resources (Right - 6/12 Columns) */}
          <div className="xl:col-span-6 obsidian-card p-5 border border-[#1f1f23] relative flex flex-col justify-between">
            <div className="obsidian-card-accent" />

            <div className="flex items-center gap-2 border-b border-[#1f1f23] pb-3 mb-4">
              <Link className="h-4 w-4 text-indigo-400" />
              <h3 className="text-xs font-bold uppercase tracking-wider text-white">Project Resources Hub</h3>
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3 flex-1 items-stretch">
              {[
                { title: "GitHub Codebase", label: "https://github.com/PraneshPrasathKA", desc: "Remote VCS Repository link.", icon: GitBranch, color: "hover:border-purple-500/50 hover:text-purple-400" },
                { title: "Figma UI Mockup", label: "https://figma.com/file/kaoruko", desc: "Premium interface design layouts.", icon: Sparkles, color: "hover:border-cyan-500/50 hover:text-cyan-400" },
                { title: "Local Deployment", label: "http://localhost:3000", desc: "Continuous developer pipeline server.", icon: Cpu, color: "hover:border-emerald-500/50 hover:text-emerald-400" },
                { title: "Database Console", label: "localhost/admin/postgres", desc: "Scanned telemetry indices tracker.", icon: FileSpreadsheet, color: "hover:border-amber-500/50 hover:text-amber-400" },
                { title: "API Endpoint Specs", label: "/api/projects/documentation", desc: "Local REST API structures list.", icon: Link, color: "hover:border-blue-500/50 hover:text-blue-400" },
                { title: "External References", label: "https://commonmark.org", desc: "Markdown standard guidelines.", icon: BookOpen, color: "hover:border-pink-500/50 hover:text-pink-400" }
              ].map((res, idx) => {
                const Icon = res.icon;
                return (
                  <div
                    key={idx}
                    onClick={() => {
                      pushActivity(currentProject.title, `Opened resource index: "${res.title}"`);
                      if (res.label.startsWith("http")) window.open(res.label, "_blank");
                    }}
                    className={`bg-[#08080a] border border-[#1f1f23] p-3.5 rounded-xl transition-all cursor-pointer flex flex-col justify-between hover:-translate-y-0.5 ${res.color}`}
                  >
                    <div>
                      <div className="flex items-center justify-between border-b border-neutral-900 pb-1.5 mb-2">
                        <span className="text-[10px] font-bold text-white block">{res.title}</span>
                        <Icon className="h-3.5 w-3.5 shrink-0" />
                      </div>
                      <p className="text-[8.5px] font-mono text-neutral-500 block truncate">{res.label}</p>
                      <p className="text-[9.5px] text-neutral-400 mt-2 font-sans">{res.desc}</p>
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        </div>

        {/* ==================== METADATA EDIT MODAL ==================== */}
        {editModalOpen && (
          <div className="fixed inset-0 bg-black/85 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="obsidian-card max-w-lg w-full p-6 border-[#383842] bg-[#0c0c0e]/95 relative overflow-hidden animate-in fade-in zoom-in-95 duration-200">
              <div className="obsidian-card-accent" style={{ background: `linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent)` }} />

              <div className="flex items-center justify-between border-b border-[#1f1f23] pb-3 mb-4">
                <h3 className="text-xs font-black uppercase tracking-wider text-white">Configuration Metadata Manager</h3>
                <button
                  onClick={() => setEditModalOpen(false)}
                  className="text-neutral-500 hover:text-white transition-colors cursor-pointer text-xs font-mono font-bold"
                >
                  ✕ CLOSE
                </button>
              </div>

              <div className="space-y-3.5 text-[10px] font-mono">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-wider text-neutral-500">PROJECT DISPLAY TITLE</label>
                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-wider text-neutral-500">CATEGORY TYPE</label>
                    <input
                      type="text"
                      value={editCategory}
                      onChange={(e) => setEditCategory(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white"
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <label className="text-[8px] uppercase tracking-wider text-neutral-500">DETAILED ARCHITECTURAL SUMMARY</label>
                  <textarea
                    rows={2}
                    value={editDesc}
                    onChange={(e) => setEditDesc(e.target.value)}
                    className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white font-sans resize-none"
                  />
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-3 gap-3.5">
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-wider text-neutral-500">PROJECT OWNER</label>
                    <input
                      type="text"
                      value={editOwner}
                      onChange={(e) => setEditOwner(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-wider text-neutral-500">PRIORITY</label>
                    <select
                      value={editPriority}
                      onChange={(e: any) => setEditPriority(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white"
                    >
                      <option value="Low">Low</option>
                      <option value="Medium">Medium</option>
                      <option value="High">High</option>
                      <option value="Critical">Critical</option>
                    </select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-[8px] uppercase tracking-wider text-neutral-500">DEVELOPMENT STATUS</label>
                    <select
                      value={editStatus}
                      onChange={(e) => setEditStatus(e.target.value)}
                      className="w-full px-2.5 py-2 bg-[#0c0c0e] border border-neutral-850 focus:border-cyan-500 focus:outline-none rounded text-white"
                    >
                      <option value="Planning">Planning</option>
                      <option value="Active">Active</option>
                      <option value="Paused">Paused</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                </div>

                <div className="flex items-center justify-end gap-3.5 border-t border-[#1a1a1f] pt-4 mt-2">
                  <button
                    onClick={() => setEditModalOpen(false)}
                    className="px-4 py-2 text-neutral-400 hover:text-white transition-colors cursor-pointer text-[10px]"
                  >
                    Cancel
                  </button>
                  <button
                    onClick={handleSaveProjectDetails}
                    className="px-5 py-2 bg-indigo-500/10 hover:bg-indigo-500/20 border border-indigo-500/30 hover:border-indigo-400 text-indigo-300 font-bold uppercase rounded-md text-[9px] tracking-wider transition-all duration-300 cursor-pointer shadow-md"
                  >
                    Save & Sync to Disk
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Security Gate Authorization Request Modal Overlay */}
        {pendingApproval && (
          <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
            <div className="obsidian-card max-w-lg w-full p-6 border-[#f59e0b]/40 bg-[#0c0c0e]/95 shadow-[0_0_50px_rgba(245,158,11,0.15)] relative overflow-hidden animate-in fade-in zoom-in duration-300">
              <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-80" />

              <div className="flex items-center gap-3 border-b border-[#1f1f23] pb-4 mb-4">
                <div className="p-2 bg-amber-500/10 border border-amber-500/25 rounded-lg shrink-0">
                  <Bot className="h-5 w-5 text-amber-400 animate-pulse" />
                </div>
                <div>
                  <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-white">Security Authorization Gate</h3>
                  <p className="text-[9px] font-mono text-[#7c77a6] mt-0.5">Kaoruko is requesting filesystem write permissions</p>
                </div>
              </div>

              <div className="space-y-4 text-[10.5px]">
                <div className="grid grid-cols-2 gap-4 bg-[#08080a] p-3 border border-[#1f1f23] rounded-lg font-mono">
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-neutral-500">Operation</span>
                    <p className="text-amber-300 font-bold mt-0.5 uppercase tracking-wide">{pendingApproval.action}</p>
                  </div>
                  <div>
                    <span className="text-[8px] uppercase tracking-wider text-neutral-500">Target File</span>
                    <p className="text-white font-bold mt-0.5 truncate">{pendingApproval.fileName}</p>
                  </div>
                  <div className="col-span-2 border-t border-[#1f1f23]/60 pt-2 mt-1">
                    <span className="text-[8px] uppercase tracking-wider text-neutral-500">Absolute Workspace Path</span>
                    <p className="text-neutral-400 text-[9px] mt-0.5 select-all break-all bg-black/40 px-1.5 py-1 border border-[#1f1f23] rounded">{pendingApproval.targetPath}</p>
                  </div>
                </div>

                <div>
                  <span className="text-[8.5px] uppercase tracking-wider text-[#7c77a6] font-mono font-semibold block mb-1.5">Proposed File Diff</span>
                  <div className="bg-[#040405] border border-[#1f1f23] rounded-lg p-3 max-h-[180px] overflow-y-auto font-mono text-[9px] text-[#e4e4e7] whitespace-pre-wrap leading-relaxed select-all">
                    {pendingApproval.proposedContent}
                  </div>
                </div>

                <div className="p-3 bg-amber-950/20 border border-amber-500/10 rounded-lg text-neutral-400 leading-normal flex items-start gap-2.5">
                  <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                  <p className="text-[9.5px]">By authorizing this request, you consent to writing this content strictly to the dedicated <code className="text-white font-bold font-mono bg-neutral-900 border border-neutral-800 px-1 rounded">.kaoruko/</code> path inside this repository directory.</p>
                </div>

                <div className="flex items-center justify-end gap-3 border-t border-[#1f1f23] pt-4 mt-2">
                  <button
                    onClick={() => setPendingApproval(null)}
                    className="px-4 py-2 text-neutral-400 hover:text-white font-semibold transition-colors duration-300 text-xs cursor-pointer rounded bg-transparent border border-transparent"
                  >
                    Deny Request
                  </button>
                  <button
                    onClick={() => {
                      pendingApproval.onAuthorize();
                      setPendingApproval(null);
                    }}
                    className="px-5 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500 text-amber-300 font-bold uppercase rounded-md text-[10px] tracking-wider transition-all duration-300 cursor-pointer text-shadow shadow-amber-500/20"
                  >
                    Authorize Write
                  </button>
                </div>
              </div>
            </div>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="flex flex-col gap-6 text-[#e4e4e7]">
      {/* Page Heading */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between border-b border-[#1f1f23] pb-4 mb-1 gap-4">
        <div className="flex items-center gap-3">
          <div className="p-2.5 rounded-xl bg-indigo-500/10 border border-indigo-500/25">
            <Cpu className="h-6 w-6 text-indigo-400" />
          </div>
          <div>
            <h1 className="text-lg font-black uppercase tracking-wider text-white">Projects Cockpit & Sprint Hub</h1>
            <p className="text-[10px] text-neutral-400 mt-0.5">Scanned and tracked subdirectories under C:\Project directory in real-time</p>
          </div>
        </div>

        <div className="flex items-center gap-3 flex-wrap">
          <div className="flex items-center gap-1.5 px-3 py-1.5 bg-[#0c0c0e]/85 border border-[#1f1f23] rounded-lg text-[10px] font-mono text-neutral-400">
            <FolderOpen className="h-3.5 w-3.5 text-cyan-400" />
            <span>C:\Project</span>
            <span className="text-neutral-600">•</span>
            <span>Detected <strong className="text-cyan-300 font-bold">{projects.length}</strong> repositories</span>
          </div>

          <a
            href="https://github.com/PraneshPrasathKA"
            target="_blank"
            rel="noopener noreferrer"
            className="flex items-center gap-2 px-3 py-1.5 bg-[#16161a] border border-[#2e2e34] hover:border-neutral-500 rounded-lg text-[10px] text-neutral-300 transition-all hover:text-white shrink-0 group"
          >
            <div className="h-2 w-2 rounded-full bg-emerald-400 animate-pulse shrink-0" />
            <span className="font-mono text-[9px] text-neutral-400">GitHub:</span>
            <span className="font-bold text-white group-hover:text-cyan-300 transition-colors">PraneshPrasathKA</span>
            <ChevronRight className="h-3.5 w-3.5 text-neutral-500 group-hover:text-white transition-transform group-hover:translate-x-0.5 animate-pulse" />
          </a>
        </div>
      </div>

      {/* Search and Category Counts Ribbon */}
      <div className="flex flex-col lg:flex-row items-stretch lg:items-center justify-between gap-4 p-4 bg-[#0c0c0e]/95 border border-[#1f1f23] rounded-lg shadow-[0_4px_24px_rgba(0,0,0,0.4)]">
        {/* Search Input */}
        <div className="relative flex-1 max-w-md">
          <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
            <svg className="h-3.5 w-3.5 text-neutral-500" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M21 21l-6-6m2-5a7 7 0 11-14 0 7 7 0 0114 0z" />
            </svg>
          </div>
          <input
            type="text"
            placeholder="Search projects by name, folders, tags..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-9 pr-8 py-2 text-xs bg-[#08080a] border border-[#27272a] hover:border-neutral-500 focus:border-cyan-500 focus:outline-none rounded-md text-white transition-all font-mono"
          />
          {searchQuery && (
            <button
              onClick={() => setSearchQuery("")}
              className="absolute inset-y-0 right-0 pr-3 flex items-center text-neutral-500 hover:text-white text-[10px]"
            >
              ✕
            </button>
          )}
        </div>

        {/* State / Priority Counts Ribbon */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { key: "Issue", label: "Issue", count: counts.Issue, color: "border-rose-500/20 text-rose-400 bg-rose-950/20 hover:bg-rose-950/40" },
            { key: "High Priority", label: "High Priority", count: counts.High, color: "border-orange-500/20 text-orange-400 bg-orange-950/20 hover:bg-orange-950/40" },
            { key: "Medium Priority", label: "Medium Priority", count: counts.Medium, color: "border-cyan-500/20 text-cyan-400 bg-cyan-950/20 hover:bg-cyan-950/40" },
            { key: "Low Priority", label: "Low Priority", count: counts.Low, color: "border-neutral-700/30 text-neutral-400 bg-neutral-900/40 hover:bg-neutral-900/60" },
            { key: "Planning", label: "Planning", count: counts.Planning, color: "border-amber-500/20 text-amber-400 bg-amber-950/20 hover:bg-amber-950/40" },
            { key: "Completed", label: "Completed", count: counts.Completed, color: "border-emerald-500/20 text-emerald-400 bg-emerald-950/20 hover:bg-emerald-950/40" }
          ].map((item) => {
            const isActive = activeCategoryFilter === item.key;
            return (
              <button
                key={item.key}
                onClick={() => setActiveCategoryFilter(isActive ? null : item.key)}
                className={`flex items-center gap-1.5 px-2.5 py-1.5 text-[9px] font-mono font-bold uppercase tracking-wider rounded-md border transition-all cursor-pointer ${isActive
                  ? "border-cyan-500 text-white bg-cyan-950/50 shadow-[0_0_10px_rgba(6,182,212,0.2)]"
                  : item.color
                  }`}
              >
                <span>{item.label}</span>
                <span className="px-1.5 py-0.25 rounded-full bg-black/40 text-[8.5px] border border-white/5">{item.count}</span>
              </button>
            );
          })}
        </div>
      </div>

      {/* Top Banner / Selection Row */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        {filteredProjects.map((proj) => {
          const isSelected = proj.id === selectedProjectId;
          const statusColors =
            proj.status === "Completed" || proj.status === "completed"
              ? "text-emerald-400 bg-emerald-950/40 border-emerald-500/20"
              : proj.status === "Paused" || proj.status === "paused"
                ? "text-amber-400 bg-amber-950/40 border-amber-500/20"
                : "text-cyan-400 bg-cyan-950/40 border-cyan-500/20";

          const priorityColors =
            proj.priority === "Critical"
              ? "text-rose-400 bg-rose-950/40 border-rose-500/20"
              : proj.priority === "High"
                ? "text-orange-400 bg-orange-950/40 border-orange-500/20"
                : "text-neutral-400 bg-neutral-900 border-neutral-700/40";

          const pastMilestone = proj.milestones?.filter((m) => m.completed).slice(-1)[0];
          const upcomingMilestone = proj.milestones?.find((m) => !m.completed);

          const projActivities = activities.filter((act) => {
            const projLower = act.project.toLowerCase();
            const detailLower = act.detail.toLowerCase();
            const titleKeywords = proj.title.toLowerCase().split(" ");
            return (
              titleKeywords.some((kw) => projLower.includes(kw) || detailLower.includes(kw)) ||
              projLower === proj.title.toLowerCase() ||
              projLower === proj.folderName?.toLowerCase()
            );
          });
          const lastActivityTime = projActivities[0]?.time ? `Active at ${projActivities[0].time}` : (proj.lastUpdated || "2 Hours Ago");

          const getDaysRemainingStr = (deadlineStr?: string) => {
            if (!deadlineStr) return "No Deadline";
            const deadlineDate = new Date(deadlineStr);
            const currentDate = new Date();
            deadlineDate.setHours(0, 0, 0, 0);
            currentDate.setHours(0, 0, 0, 0);
            const diffTime = deadlineDate.getTime() - currentDate.getTime();
            const diffDays = Math.ceil(diffTime / (1000 * 60 * 60 * 24));
            if (diffDays < 0) return `${Math.abs(diffDays)} days overdue`;
            if (diffDays === 0) return "Due today";
            return `${diffDays} days remaining`;
          };
          const daysRemaining = getDaysRemainingStr(proj.deadline);

          return (
            <div
              key={proj.id}
              onClick={() => {
                setSelectedProjectId(proj.id);
                setSelectedFile("project.md");
                setActiveViewMode("detail");
              }}
              className={`obsidian-card p-4.5 text-left border relative overflow-hidden transition-all duration-300 group cursor-pointer ${isSelected
                ? "border-[#6366f1]/50 bg-[#0c0c0f]"
                : "border-[#1f1f23] hover:border-neutral-700"
                }`}
              style={{
                borderColor: isSelected ? selectedColor.accent : undefined,
                boxShadow: isSelected ? `0 0 15px ${selectedColor.glow}` : undefined
              }}
              role="button"
              tabIndex={0}
              onKeyDown={(e) => {
                if (e.key === "Enter" || e.key === " ") {
                  e.preventDefault();
                  setSelectedProjectId(proj.id);
                  setSelectedFile("project.md");
                  setActiveViewMode("detail");
                }
              }}
            >
              {/* Highlight line for active project */}
              {isSelected && <div className="obsidian-card-accent" style={{ background: `linear-gradient(90deg, transparent, ${selectedColor.accent}, transparent)` }} />}

              <div className="flex items-start justify-between gap-2 mb-2">
                <h3 className="text-xs font-bold text-white group-hover:text-cyan-300 transition-colors uppercase tracking-wider">
                  {proj.title}
                </h3>
                <div className="flex items-center gap-1 shrink-0">
                  <span className={`text-[8px] font-semibold px-1.5 py-0.5 rounded border uppercase tracking-wider ${statusColors}`}>
                    {proj.status}
                  </span>
                </div>
              </div>

              <p className="text-[10px] text-neutral-400 line-clamp-2 min-h-[30px] mb-3 leading-relaxed">
                {proj.description || "No description set under simulated project parameters."}
              </p>

              {/* Progress metrics */}
              <div className="space-y-2 mb-3.5">
                <div className="flex justify-between items-center text-[9px] font-mono text-neutral-400">
                  <span>Sprints Completion</span>
                  <span className="font-bold text-white">{proj.progress_percentage}%</span>
                </div>
                <div className="w-full h-1.5 bg-[#121214] border border-[#1f1f23] rounded-full overflow-hidden">
                  <div
                    className="h-full rounded-full transition-all duration-500 ease-out"
                    style={{
                      width: `${proj.progress_percentage}%`,
                      backgroundColor: selectedColor.accent,
                      boxShadow: `0 0 8px ${selectedColor.accent}`
                    }}
                  />
                </div>
              </div>

              {/* Telemetry Stats mini pills */}
              <div className="grid grid-cols-2 gap-2 text-[9px] font-mono mb-3 bg-[#08080a] p-2 border border-[#1f1f23] rounded-md">
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <Save className="h-3 w-3 text-cyan-400" />
                  <span>Saves: <strong className="text-white">{proj.local_edits}</strong></span>
                </div>
                <div className="flex items-center gap-1.5 text-neutral-400">
                  <GitCommit className="h-3 w-3 text-indigo-400" />
                  <span>Commits: <strong className="text-white">{proj.git_commits}</strong></span>
                </div>
              </div>

              {/* Milestones Info */}
              <div className="space-y-1.5 mb-3 text-[9.5px] bg-[#0c0c0e]/80 p-2.5 border border-[#1f1f23]/60 rounded-md">
                <div className="flex items-center justify-between">
                  <span className="text-neutral-400 font-mono">Past Milestone:</span>
                  <span className="text-emerald-400 font-semibold max-w-[150px] truncate text-right">
                    {pastMilestone ? `✓ ${pastMilestone.title}` : "None"}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#1f1f23]/40 pt-1.5">
                  <span className="text-neutral-400 font-mono">Upcoming:</span>
                  <span className="text-cyan-400 font-semibold max-w-[150px] truncate text-right">
                    {upcomingMilestone ? `○ ${upcomingMilestone.title}` : "None"}
                  </span>
                </div>
              </div>

              {/* Last Activity & Days Remaining */}
              <div className="space-y-1.5 mb-3 px-1 text-[9px] font-mono text-neutral-400">
                <div className="flex items-center justify-between">
                  <span>Last Activity:</span>
                  <span className="text-[#a5a1d4] font-semibold flex items-center gap-1">
                    <Activity className="h-3 w-3 text-cyan-400 shrink-0 animate-pulse" />
                    {lastActivityTime}
                  </span>
                </div>
                <div className="flex items-center justify-between border-t border-[#1f1f23]/20 pt-1.5">
                  <span>Deadline:</span>
                  <span className="text-white font-semibold flex items-center gap-1">
                    <Calendar className="h-3 w-3 text-indigo-400 shrink-0" />
                    {proj.deadline} <span className="text-neutral-500">({daysRemaining})</span>
                  </span>
                </div>
              </div>

              {/* Validation Issues Alert Banner */}
              {proj.hasValidationIssues && (
                <div className="mb-3 p-2 bg-rose-950/20 border border-rose-500/30 text-rose-400 rounded-md text-[9px] font-mono leading-normal flex items-start gap-1.5 animate-pulse">
                  <AlertTriangle className="h-3.5 w-3.5 shrink-0 text-rose-400 mt-0.5" />
                  <div>
                    <span className="font-bold uppercase block mb-0.5">⚠️ Out of Sync</span>
                    <ul className="list-disc pl-3.5 space-y-0.5 text-rose-300/90">
                      {proj.validationErrors?.slice(0, 2).map((err, idx) => (
                        <li key={idx} className="truncate max-w-[190px]">{err}</li>
                      ))}
                      {(proj.validationErrors?.length || 0) > 2 && (
                        <li>and {(proj.validationErrors?.length || 0) - 2} more issues...</li>
                      )}
                    </ul>
                  </div>
                </div>
              )}

              {/* Action row with Priority badge and telemetry button triggers */}
              <div className="flex items-center justify-between gap-2 border-t border-[#1a1a1f] pt-2.5 mt-2">
                <span className={`text-[8px] font-bold px-1.5 py-0.5 rounded border uppercase tracking-wider ${priorityColors}`}>
                  {proj.priority} Priority
                </span>

                {/* Telemetry quick simulates or Scaffold folder */}
                <div className="flex gap-1" onClick={(e) => e.stopPropagation()}>
                  {proj.hasValidationIssues ? (
                    <button
                      onClick={() => proj.folderName && handleRepairClick(proj.folderName)}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-rose-500/15 hover:bg-rose-500/25 border border-rose-500/35 hover:border-rose-400 text-rose-300 font-bold uppercase rounded text-[8px] tracking-wider transition-all duration-300 cursor-pointer shadow-md animate-pulse"
                    >
                      <RefreshCw className="h-3 w-3 shrink-0 animate-spin" />
                      <span>Repair Telemetry</span>
                    </button>
                  ) : !proj.hasKaorukoFolder ? (
                    <button
                      onClick={() => proj.folderName && handleScaffoldClick(proj.folderName)}
                      className="flex items-center gap-1.5 px-2.5 py-1 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-400 text-amber-300 font-bold uppercase rounded text-[8px] tracking-wider transition-all duration-300 cursor-pointer shadow-md"
                    >
                      <Plus className="h-3 w-3 shrink-0" />
                      <span>Initialize Tracker</span>
                    </button>
                  ) : (
                    <>
                      <button
                        onClick={() => handleEditClick(proj)}
                        title="Simulate file watcher save/edit"
                        className="p-1 btn-modern rounded bg-neutral-900 border-neutral-800 hover:text-cyan-400 transition-colors"
                      >
                        <Save className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleCommitClick(proj)}
                        title="Simulate Git commit push"
                        className="p-1 btn-modern rounded bg-neutral-900 border-neutral-800 hover:text-indigo-400 transition-colors"
                      >
                        <GitCommit className="h-3.5 w-3.5" />
                      </button>
                      <button
                        onClick={() => handleTaskCompleteClick(proj)}
                        title="Simulate milestone done check"
                        className="p-1 btn-modern rounded bg-neutral-900 border-neutral-800 hover:text-emerald-400 transition-colors"
                      >
                        <CheckSquare className="h-3.5 w-3.5" />
                      </button>
                    </>
                  )}
                </div>
              </div>
            </div>
          );
        })}
      </div>

      {/* Security Gate Authorization Request Modal Overlay */}
      {pendingApproval && (
        <div className="fixed inset-0 bg-black/80 backdrop-blur-md z-50 flex items-center justify-center p-4">
          <div className="obsidian-card max-w-lg w-full p-6 border-[#f59e0b]/40 bg-[#0c0c0e]/95 shadow-[0_0_50px_rgba(245,158,11,0.15)] relative overflow-hidden animate-in fade-in zoom-in duration-300">
            {/* Pulsing warning accent line */}
            <div className="absolute top-0 left-0 right-0 h-1 bg-gradient-to-r from-transparent via-amber-500 to-transparent opacity-80" />

            <div className="flex items-center gap-3 border-b border-[#1f1f23] pb-4 mb-4">
              <div className="p-2 bg-amber-500/10 border border-amber-500/25 rounded-lg shrink-0">
                <Bot className="h-5 w-5 text-amber-400 animate-pulse" />
              </div>
              <div>
                <h3 className="text-xs font-bold font-mono uppercase tracking-wider text-white">Security Authorization Gate</h3>
                <p className="text-[9px] font-mono text-[#7c77a6] mt-0.5">Kaoruko is requesting filesystem write permissions</p>
              </div>
            </div>

            <div className="space-y-4 text-[10.5px]">
              <div className="grid grid-cols-2 gap-4 bg-[#08080a] p-3 border border-[#1f1f23] rounded-lg font-mono">
                <div>
                  <span className="text-[8px] uppercase tracking-wider text-neutral-500">Operation</span>
                  <p className="text-amber-300 font-bold mt-0.5 uppercase tracking-wide">{pendingApproval.action}</p>
                </div>
                <div>
                  <span className="text-[8px] uppercase tracking-wider text-neutral-500">Target File</span>
                  <p className="text-white font-bold mt-0.5 truncate">{pendingApproval.fileName}</p>
                </div>
                <div className="col-span-2 border-t border-[#1f1f23]/60 pt-2 mt-1">
                  <span className="text-[8px] uppercase tracking-wider text-neutral-500">Absolute Workspace Path</span>
                  <p className="text-neutral-400 text-[9px] mt-0.5 select-all break-all bg-black/40 px-1.5 py-1 border border-[#1f1f23] rounded">{pendingApproval.targetPath}</p>
                </div>
              </div>

              <div>
                <span className="text-[8.5px] uppercase tracking-wider text-[#7c77a6] font-mono font-semibold block mb-1.5">Proposed File Write Content Diff</span>
                <div className="bg-[#040405] border border-[#1f1f23] rounded-lg p-3 max-h-[180px] overflow-y-auto font-mono text-[9px] text-[#e4e4e7] whitespace-pre-wrap leading-relaxed select-all">
                  {pendingApproval.proposedContent}
                </div>
              </div>

              <div className="p-3 bg-amber-950/20 border border-amber-500/10 rounded-lg text-neutral-400 leading-normal flex items-start gap-2.5">
                <AlertTriangle className="h-4 w-4 text-amber-500 shrink-0 mt-0.5" />
                <p className="text-[9.5px]">By authorizing this request, you consent to writing this content strictly to the dedicated <code className="text-white font-bold font-mono bg-neutral-900 border border-neutral-800 px-1 rounded">.kaoruko/</code> path inside this repository directory. Kaoruko is restricted from accessing any parent folders or source files.</p>
              </div>

              {/* Action buttons */}
              <div className="flex items-center justify-end gap-3 border-t border-[#1f1f23] pt-4 mt-2">
                <button
                  onClick={() => setPendingApproval(null)}
                  className="px-4 py-2 text-neutral-400 hover:text-white font-semibold transition-colors duration-300 text-xs cursor-pointer rounded bg-transparent border border-transparent"
                >
                  Deny Request
                </button>
                <button
                  onClick={() => {
                    pendingApproval.onAuthorize();
                    setPendingApproval(null);
                  }}
                  className="px-5 py-2 bg-amber-500/10 hover:bg-amber-500/20 border border-amber-500/30 hover:border-amber-500 text-amber-300 font-bold uppercase rounded-md text-[10px] tracking-wider transition-all duration-300 cursor-pointer text-shadow shadow-amber-500/20"
                >
                  Authorize Write
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
