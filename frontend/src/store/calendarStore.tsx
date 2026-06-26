"use client";

import React, { createContext, useContext, useState, useEffect } from "react";
import { Event } from "../types/calendar/event";
import { Task } from "../types/calendar/task";
import { Project } from "../types/calendar/project";
import { TimetableSlot } from "../components/types";
import { supabase } from "../lib/supabase";

// ─── Filter Types ─────────────────────────────────────────────────────────────
export interface CalendarFilters {
  showEvents: boolean;
  showTasks: boolean;
  showProjects: boolean;
  priority: "all" | "low" | "medium" | "high";
  status: "all" | "planned" | "active" | "completed";
}

// ─── Drag-and-Drop Coordinate Carrier ──────────────────────────────────────────
export interface DraggedItem {
  id: string;
  type: "event" | "task" | "project";
}

// ─── Central Store Interface ──────────────────────────────────────────────────
interface CalendarContextType {
  events: Event[];
  tasks: Task[];
  projects: Project[];
  currentDate: Date;
  view: "month" | "week" | "day" | "timeline";
  searchQuery: string;
  filters: CalendarFilters;
  draggedItem: DraggedItem | null;

  // CRUD Actions
  addEvent: (event: Omit<Event, "id">) => void;
  updateEvent: (event: Event) => void;
  deleteEvent: (id: string) => void;
  
  addTask: (task: Omit<Task, "id" | "completed">) => void;
  updateTask: (task: Task) => void;
  deleteTask: (id: string) => void;

  addProject: (project: Omit<Project, "id" | "progress">) => void;
  updateProject: (project: Project) => void;
  deleteProject: (id: string) => void;

  // Core navigation state manipulators
  setCurrentDate: (date: Date) => void;
  setView: (view: "month" | "week" | "day" | "timeline") => void;
  setSearchQuery: (query: string) => void;
  setFilters: React.Dispatch<React.SetStateAction<CalendarFilters>>;
  setDraggedItem: (item: DraggedItem | null) => void;

  // Snappy reschedulers (e.g. for drag-and-drop dropzones)
  rescheduleItem: (id: string, type: "event" | "task" | "project", newDate: Date) => void;
  
  // Future Mock API bridges
  simulateGitHubCommit: (repo: string, message: string) => void;

  // Google Calendar Integration
  googleAuthenticated: boolean;
  isSyncingCalendar: boolean;
  linkGoogleCalendar: () => void;
  syncGoogleCalendar: () => Promise<void>;
  unlinkGoogleCalendar: () => void;
}

const CalendarContext = createContext<CalendarContextType | undefined>(undefined);

// ─── Initial Mock Data Generators ─────────────────────────────────────────────
const generateInitialData = () => {
  const today = new Date();
  const year = today.getFullYear();
  const month = today.getMonth();

  const mockProjects: Project[] = [
    {
      id: "p-1",
      title: "Evo Tribe Core Infrastructure",
      description: "Scale high-performance systems and model bindings.",
      startDate: new Date(year, month, 2),
      endDate: new Date(year, month + 1, 5),
      progress: 68,
      status: "active",
      color: "#10b981", // Emerald Green
    },
    {
      id: "p-2",
      title: "Kaoruko strategist core",
      description: "Optimize context memory buffers and vector search models.",
      startDate: new Date(year, month, 12),
      endDate: new Date(year, month, 22),
      progress: 42,
      status: "active",
      color: "#a78bfa", // Lavender
    },
    {
      id: "p-3",
      title: "Obsidian glass dashboard mockup",
      description: "Design state-of-the-art UI system for the main PA cockpit.",
      startDate: new Date(year, month - 1, 25),
      endDate: new Date(year, month, 10),
      progress: 100,
      status: "completed",
      color: "#60a5fa", // Sapphire Blue
    },
  ];

  const mockEvents: Event[] = [
    {
      id: "e-1",
      title: "Evo Tribe Weekly Sync Meeting",
      description: "Align model performance matrices and API response logs.",
      start: new Date(year, month, today.getDate(), 10, 0),
      end: new Date(year, month, today.getDate(), 11, 30),
      type: "meeting",
      color: "#a78bfa",
    },
    {
      id: "e-2",
      title: "Routine PA review",
      description: "Evaluate active prompts and latency rates of memory layers.",
      start: new Date(year, month, today.getDate() + 1, 14, 0),
      end: new Date(year, month, today.getDate() + 1, 15, 0),
      type: "personal",
      color: "#10b981",
    },
    {
      id: "e-3",
      title: "Server Security patches updates",
      description: "Apply memory leakage fixes to Supabase clusters.",
      start: new Date(year, month, today.getDate() - 3, 9, 0),
      end: new Date(year, month, today.getDate() - 3, 10, 0),
      type: "reminder",
      color: "#f43f5e",
    },
  ];

  const mockTasks: Task[] = [
    {
      id: "t-1",
      title: "Design core DB tables",
      description: "Write highly optimized indexed SQL models for events.",
      dueDate: new Date(year, month, today.getDate(), 17, 0),
      completed: false,
      priority: "high",
      horizon: "day",
    },
    {
      id: "t-2",
      title: "Audit layout bounds on Mobile screens",
      description: "Perform chrome responsive analysis of Gantt segments.",
      dueDate: new Date(year, month, today.getDate() + 2, 12, 0),
      completed: true,
      priority: "low",
      horizon: "week",
    },
    {
      id: "t-3",
      title: "Synchronize local schedules",
      description: "Align scheduler.ts types with local browser storage.",
      dueDate: new Date(year, month, today.getDate() - 1, 23, 59),
      completed: false,
      priority: "medium",
      horizon: "month",
    },
  ];

  return { mockEvents, mockTasks, mockProjects };
};

// ─── Provider Component ───────────────────────────────────────────────────────
export function CalendarProvider({ children }: { children: React.ReactNode }) {
  const [events, setEvents] = useState<Event[]>([]);
  const [tasks, setTasks] = useState<Task[]>([]);
  const [projects, setProjects] = useState<Project[]>([]);
  
  const [currentDate, setCurrentDate] = useState<Date>(new Date());
  const [view, setView] = useState<"month" | "week" | "day" | "timeline">("month");
  const [searchQuery, setSearchQuery] = useState("");
  const [draggedItem, setDraggedItem] = useState<DraggedItem | null>(null);
  
  const [filters, setFilters] = useState<CalendarFilters>({
    showEvents: true,
    showTasks: true,
    showProjects: true,
    priority: "all",
    status: "all",
  });

  const [googleAuthenticated, setGoogleAuthenticated] = useState(false);
  const [isSyncingCalendar, setIsSyncingCalendar] = useState(false);

  // ─── Offline Local Storage Backups & Sync Helpers ──────────────────────────
  const saveTasksBackupFile = async (updatedTasks: Task[]) => {
    try {
      await fetch("/api/tasks/backup", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ tasks: updatedTasks }),
      });
    } catch (err) {
      console.warn("Could not save tasks backup to local JSON file:", err);
    }
  };

  const loadTasksFromBackup = (): Task[] => {
    try {
      const cached = localStorage.getItem("kaoruko_calendar_tasks");
      if (cached) {
        const parsed = JSON.parse(cached);
        return parsed.map((t: any) => ({
          ...t,
          dueDate: new Date(t.dueDate)
        }));
      }
    } catch (err) {
      console.warn("Could not load tasks from backup:", err);
    }
    return [];
  };

  const saveTasksBackup = (updatedTasks: Task[]) => {
    try {
      localStorage.setItem("kaoruko_calendar_tasks", JSON.stringify(updatedTasks));
      // Save to local JSON backup file as well
      saveTasksBackupFile(updatedTasks);
    } catch (err) {
      console.warn("Could not save tasks backup:", err);
    }
  };

  const getOrCreatePlanId = async (horizon: "day" | "week" | "month"): Promise<string | null> => {
    try {
      const { data: existing, error: existErr } = await supabase
        .from("plans")
        .select("id")
        .eq("horizon", horizon)
        .limit(1);

      if (existing && existing.length > 0) {
        return existing[0].id;
      }

      const { data: created, error: createErr } = await supabase
        .from("plans")
        .insert({
          title: `${horizon.charAt(0).toUpperCase() + horizon.slice(1)} Plan Horizon`,
          horizon: horizon,
        })
        .select("id")
        .single();

      if (createErr || !created) {
        console.error("Could not create plan horizon:", createErr);
        return null;
      }

      return created.id;
    } catch (err) {
      console.error("Plan ID query failed:", err);
      return null;
    }
  };

  const fetchSupabaseTasks = async () => {
    try {
      const { data: items, error } = await supabase
        .from("plan_items")
        .select(`
          id,
          plan_id,
          title,
          estimated_minutes,
          priority,
          status,
          recurrence,
          plans (horizon)
        `);

      if (error) {
        console.warn("Could not fetch plan items from Supabase:", error);
        return null;
      }

      const mappedTasks: Task[] = (items || []).map((item: any) => {
        const horizonVal = item.plans?.horizon || item.recurrence?.horizon || "day";
        const dueDateVal = item.recurrence?.due_date 
          ? new Date(item.recurrence.due_date) 
          : new Date();
        const descriptionVal = item.recurrence?.description || "";
        const priorityVal = item.priority === 1 ? "high" : item.priority === 3 ? "medium" : "low";

        return {
          id: item.id,
          title: item.title,
          description: descriptionVal,
          dueDate: dueDateVal,
          completed: item.status === "completed",
          priority: priorityVal as "low" | "medium" | "high",
          horizon: horizonVal as "day" | "week" | "month",
        };
      });

      return mappedTasks;
    } catch (err) {
      console.warn("Error inside fetchSupabaseTasks:", err);
      return null;
    }
  };

  const syncOfflineTasksToSupabase = async (currentTasks: Task[]) => {
    try {
      const offlineTasks = currentTasks.filter(t => t.id && t.id.startsWith("t-"));
      if (offlineTasks.length === 0) return currentTasks;

      const updatedTasks = [...currentTasks];

      for (const t of offlineTasks) {
        const planId = await getOrCreatePlanId(t.horizon || "day");
        if (!planId) continue;

        const { data, error } = await supabase
          .from("plan_items")
          .insert({
            plan_id: planId,
            title: t.title,
            estimated_minutes: 30,
            priority: t.priority === "high" ? 1 : t.priority === "medium" ? 3 : 5,
            status: t.completed ? "completed" : "planned",
            recurrence: {
              due_date: t.dueDate.toISOString(),
              description: t.description || "",
              horizon: t.horizon
            }
          })
          .select("id")
          .single();

        if (error || !data) {
          console.warn("Failed to push offline task:", error);
          continue;
        }

        const idx = updatedTasks.findIndex(item => item.id === t.id);
        if (idx !== -1) {
          updatedTasks[idx] = {
            ...updatedTasks[idx],
            id: data.id
          };
        }
      }

      saveTasksBackup(updatedTasks);
      return updatedTasks;
    } catch (err) {
      console.warn("Syncing offline tasks failed:", err);
      return currentTasks;
    }
  };

  const fetchScannedProjects = async () => {
    try {
      const res = await fetch("/api/projects");
      const data = await res.json();
      if (data.success && data.projects) {
        const getProjectColor = (title: string) => {
          const t = title.toLowerCase();
          if (t.includes("evo")) return "#10b981"; // Emerald Green
          if (t.includes("kaoruko") || t.includes("personal")) return "#a78bfa"; // Lavender
          if (t.includes("obsidian") || t.includes("glass") || t.includes("dashboard")) return "#60a5fa"; // Sapphire Blue
          return "#3b82f6"; // Default blue
        };

        const mapped = data.projects.map((p: any) => {
          const statusLower = (p.status || "planned").toLowerCase();
          const mappedStatus: "planned" | "active" | "completed" =
            statusLower === "planning" || statusLower === "planned" ? "planned" :
            statusLower === "completed" ? "completed" : "active";

          return {
            id: p.id,
            title: p.title,
            description: p.description,
            startDate: new Date(p.start_date || p.startDate || new Date()),
            endDate: new Date(p.deadline || p.endDate || new Date()),
            progress: p.progress_percentage !== undefined ? p.progress_percentage : (p.progress || 0),
            status: mappedStatus,
            color: p.color || getProjectColor(p.title),
          };
        });

        setProjects(mapped);
      }
    } catch (e) {
      console.warn("Failed to fetch scanned projects inside CalendarProvider:", e);
    }
  };

  const checkGoogleAuth = async () => {
    try {
      const res = await fetch("/api/calendar/sync");
      const data = await res.json();
      if (data.authenticated) {
        setGoogleAuthenticated(true);
        return true;
      }
    } catch (err) {
      console.warn("Could not verify Google Calendar status", err);
    }
    setGoogleAuthenticated(false);
    return false;
  };

  const syncGoogleCalendar = async () => {
    if (isSyncingCalendar) return;
    setIsSyncingCalendar(true);
    try {
      // 1. Fetch current Google events (GET)
      const getRes = await fetch("/api/calendar/sync");
      const getData = await getRes.json();

      if (!getData.authenticated) {
        setGoogleAuthenticated(false);
        setIsSyncingCalendar(false);
        return;
      }

      setGoogleAuthenticated(true);
      const googleSlots: TimetableSlot[] = getData.slots || [];

      // Helper to map TimetableSlot to Event
      const mapSlotToEvent = (slot: TimetableSlot): Event => {
        let start = new Date();
        if (slot.date) {
          start = new Date(slot.date + "T00:00:00");
        }
        const timeParts = slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (timeParts) {
          let hours = parseInt(timeParts[1]);
          const minutes = parseInt(timeParts[2]);
          const ampm = timeParts[3].toUpperCase();
          if (ampm === "PM" && hours < 12) hours += 12;
          if (ampm === "AM" && hours === 12) hours = 0;
          start.setHours(hours, minutes, 0, 0);
        } else {
          start.setHours(9, 0, 0, 0);
        }
        const end = new Date(start.getTime() + (slot.duration_minutes || 60) * 60000);

        return {
          id: slot.id,
          title: slot.task_title,
          description: slot.project,
          start,
          end,
          type: ((slot.task_title.toLowerCase().includes("sync") || slot.task_title.toLowerCase().includes("meet")) ? "meeting" : "personal") as "meeting" | "personal" | "reminder",
          color: slot.urgency === "high" ? "#f43f5e" : slot.urgency === "low" ? "#10b981" : "#a78bfa",
        };
      };

      // Helper to map TimetableSlot to Task
      const mapSlotToTask = (slot: TimetableSlot): Task => {
        let start = new Date();
        if (slot.date) {
          start = new Date(slot.date + "T00:00:00");
        }
        const timeParts = slot.time.match(/(\d+):(\d+)\s*(AM|PM)/i);
        if (timeParts) {
          let hours = parseInt(timeParts[1]);
          const minutes = parseInt(timeParts[2]);
          const ampm = timeParts[3].toUpperCase();
          if (ampm === "PM" && hours < 12) hours += 12;
          if (ampm === "AM" && hours === 12) hours = 0;
          start.setHours(hours, minutes, 0, 0);
        } else {
          start.setHours(9, 0, 0, 0);
        }

        return {
          id: slot.id,
          title: slot.task_title,
          description: slot.project,
          dueDate: start,
          completed: false,
          priority: slot.urgency as "low" | "medium" | "high",
          horizon: (slot.horizon === "year" ? "month" : slot.horizon) as "day" | "week" | "month",
        };
      };

      // Map googleSlots to Event arrays only
      const fetchedEvents = googleSlots.map(mapSlotToEvent);

      // 2. Identify local offline events (starting with "e-") and push to Google
      const offlineSlots: TimetableSlot[] = [
        ...events.filter(e => e.id && e.id.startsWith("e-")).map(e => {
          const duration = Math.round((e.end.getTime() - e.start.getTime()) / 60000) || 60;
          const start = new Date(e.start);
          let hours = start.getHours();
          const minutes = start.getMinutes();
          const ampm = hours >= 12 ? "PM" : "AM";
          hours = hours % 12;
          hours = hours ? hours : 12;
          const timeStr = `${hours < 10 ? "0" : ""}${hours}:${minutes < 10 ? "0" : ""}${minutes} ${ampm}`;
          const dateIso = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0") + "-" + String(start.getDate()).padStart(2, "0");
          return {
            id: e.id,
            time: timeStr,
            task_title: e.title,
            project: e.description || "Google Sync",
            duration_minutes: duration,
            urgency: "medium" as const,
            status: "planned" as const,
            horizon: "day" as const,
            date: dateIso,
          };
        })
      ];

      if (offlineSlots.length > 0) {
        const postRes = await fetch("/api/calendar/sync", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ slots: offlineSlots }),
        });
        const postData = await postRes.json();
        if (postData.success && postData.createdSlots) {
          // Re-fetch to get complete updated slots list
          const finalRes = await fetch("/api/calendar/sync");
          const finalData = await finalRes.json();
          if (finalData.slots) {
            const finalSlots: TimetableSlot[] = finalData.slots;
            const syncedEvents = finalSlots.map(mapSlotToEvent);

            setEvents(syncedEvents);
          }
        }
      } else {
        // Merge Google events with local-only projects/events
        setEvents(prev => {
          const localOnly = prev.filter(e => e.id && (e.id.startsWith("e-") || e.id.startsWith("git-")));
          const combined = [...localOnly];
          fetchedEvents.forEach(ge => {
            if (!combined.some(c => c.id === ge.id)) {
              combined.push(ge);
            }
          });
          return combined;
        });
      }
    } catch (e) {
      console.error("Sync error in calendar dashboard:", e);
    } finally {
      setIsSyncingCalendar(false);
    }
  };

  const linkGoogleCalendar = () => {
    const width = 500;
    const height = 650;
    const left = window.screen.width / 2 - width / 2;
    const top = window.screen.height / 2 - height / 2;

    const popup = window.open(
      "/api/calendar/auth",
      "Google Calendar Authentication",
      `width=${width},height=${height},top=${top},left=${left}`
    );

    const handleAuthMessage = async (event: MessageEvent) => {
      if (event.data === "CALENDAR_AUTH_SUCCESS") {
        setGoogleAuthenticated(true);
        setTimeout(() => {
          syncGoogleCalendar();
        }, 500);
        window.removeEventListener("message", handleAuthMessage);
      }
    };

    window.addEventListener("message", handleAuthMessage);
  };

  const unlinkGoogleCalendar = async () => {
    try {
      setGoogleAuthenticated(false);
      setEvents(prev => prev.filter(e => e.id && (e.id.startsWith("e-") || e.id.startsWith("git-"))));
    } catch (e) {
      console.error(e);
    }
  };

  // Load Initial data and check google auth on mount
  useEffect(() => {
    const { mockEvents, mockTasks, mockProjects } = generateInitialData();
    setEvents(mockEvents);
    setProjects(mockProjects);

    const initTasks = async () => {
      // 1. Load from local JSON backup API first for instant render and complete offline support
      let initialTasks = mockTasks;
      try {
        const res = await fetch("/api/tasks/backup");
        const data = await res.json();
        if (data.success && data.tasks && data.tasks.length > 0) {
          initialTasks = data.tasks.map((t: any) => ({
            ...t,
            dueDate: new Date(t.dueDate)
          }));
        } else {
          // Fallback to localStorage if server backup file is empty
          const localBackup = loadTasksFromBackup();
          if (localBackup.length > 0) {
            initialTasks = localBackup;
          }
        }
      } catch (err) {
        console.warn("Could not fetch tasks from local JSON backup API, falling back to localStorage", err);
        const localBackup = loadTasksFromBackup();
        if (localBackup.length > 0) {
          initialTasks = localBackup;
        }
      }
      setTasks(initialTasks);

      // 2. Try fetching from Supabase to sync
      const dbTasks = await fetchSupabaseTasks();
      if (dbTasks) {
        // We are online and successfully fetched!
        setTasks((prev) => {
          // Merge local-only tasks (that haven't been pushed yet) with Supabase tasks
          const localOnly = prev.filter((t) => t.id && t.id.startsWith("t-"));
          const combined = [...dbTasks];

          localOnly.forEach((lt) => {
            // Deduplicate: if a Supabase task already has the same title and date, skip it
            const alreadyInDb = dbTasks.some(
              (dt) =>
                dt.title === lt.title &&
                dt.horizon === lt.horizon &&
                new Date(dt.dueDate).toDateString() === new Date(lt.dueDate).toDateString()
            );
            if (!alreadyInDb) {
              combined.push(lt);
            }
          });

          // Trigger background sync of any remaining local-only tasks
          setTimeout(async () => {
            const synced = await syncOfflineTasksToSupabase(combined);
            setTasks(synced);
          }, 500);

          saveTasksBackup(combined);
          return combined;
        });
      }
    };

    initTasks();

    const initGoogle = async () => {
      const auth = await checkGoogleAuth();
      if (auth) {
        // Wait briefly for calendar provider to mount with mock state before calling sync
        setTimeout(() => {
          syncGoogleCalendar();
        }, 100);
      }
    };
    initGoogle();
  }, []);

  // Dynamic workspace scanner & telemetry sync polling
  useEffect(() => {
    fetchScannedProjects();
    const pollInterval = setInterval(() => {
      fetchScannedProjects();
    }, 4000);
    return () => clearInterval(pollInterval);
  }, []);

  // CRUD for Events
  const addEvent = (payload: Omit<Event, "id">) => {
    const newEv: Event = {
      ...payload,
      id: "e-" + Date.now(),
    };
    setEvents((prev) => [...prev, newEv]);
    if (googleAuthenticated) {
      setTimeout(() => syncGoogleCalendar(), 200);
    }
  };

  const updateEvent = (updated: Event) => {
    setEvents((prev) => prev.map((e) => (e.id === updated.id ? updated : e)));

    if (googleAuthenticated && updated.id && !updated.id.startsWith("e-") && !updated.id.startsWith("git-")) {
      const duration = Math.round((updated.end.getTime() - updated.start.getTime()) / 60000) || 60;
      const start = new Date(updated.start);
      let hours = start.getHours();
      const minutes = start.getMinutes();
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      const timeStr = `${hours < 10 ? "0" : ""}${hours}:${minutes < 10 ? "0" : ""}${minutes} ${ampm}`;
      const dateIso = start.getFullYear() + "-" + String(start.getMonth() + 1).padStart(2, "0") + "-" + String(start.getDate()).padStart(2, "0");

      const slot: TimetableSlot = {
        id: updated.id,
        time: timeStr,
        task_title: updated.title,
        project: "Google Sync",
        duration_minutes: duration,
        urgency: updated.color === "#f43f5e" ? "high" as const : updated.color === "#10b981" ? "low" as const : "medium" as const,
        status: "planned" as const,
        horizon: "day" as const,
        date: dateIso,
      };

      fetch("/api/calendar/sync", {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ slot }),
      }).catch((err) => console.error("Error updating Google Calendar event:", err));
    }
  };

  const deleteEvent = (id: string) => {
    setEvents((prev) => prev.filter((e) => e.id !== id));

    if (googleAuthenticated && id && !id.startsWith("e-") && !id.startsWith("git-")) {
      fetch(`/api/calendar/sync?id=${id}`, {
        method: "DELETE",
      }).catch((err) => console.error("Error deleting Google Calendar event:", err));
    }
  };

  // CRUD for Tasks
  const addTask = (payload: Omit<Task, "id" | "completed">) => {
    const newT: Task = {
      ...payload,
      id: "t-" + Date.now(),
      completed: false,
    };
    setTasks((prev) => {
      const updated = [...prev, newT];
      saveTasksBackup(updated);
      return updated;
    });

    // Background push to Supabase
    setTimeout(async () => {
      try {
        const planId = await getOrCreatePlanId(payload.horizon || "day");
        if (planId) {
          const { data, error } = await supabase
            .from("plan_items")
            .insert({
              plan_id: planId,
              title: payload.title,
              estimated_minutes: 30,
              priority: payload.priority === "high" ? 1 : payload.priority === "medium" ? 3 : 5,
              status: "planned",
              recurrence: {
                due_date: payload.dueDate.toISOString(),
                description: payload.description || "",
                horizon: payload.horizon
              }
            })
            .select("id")
            .single();

          if (!error && data) {
            setTasks((prev) => {
              const updated = prev.map((item) => (item.id === newT.id ? { ...item, id: data.id } : item));
              saveTasksBackup(updated);
              return updated;
            });
          }
        }
      } catch (err) {
        console.warn("Could not insert task in Supabase, keeping offline:", err);
      }
    }, 100);
  };

  const updateTask = (updated: Task) => {
    setTasks((prev) => {
      const next = prev.map((t) => (t.id === updated.id ? updated : t));
      saveTasksBackup(next);
      return next;
    });

    if (updated.id && !updated.id.startsWith("t-")) {
      setTimeout(async () => {
        try {
          await supabase
            .from("plan_items")
            .update({
              title: updated.title,
              priority: updated.priority === "high" ? 1 : updated.priority === "medium" ? 3 : 5,
              status: updated.completed ? "completed" : "planned",
              recurrence: {
                due_date: updated.dueDate.toISOString(),
                description: updated.description || "",
                horizon: updated.horizon
              }
            })
            .eq("id", updated.id);
        } catch (err) {
          console.warn("Could not update task in Supabase:", err);
        }
      }, 50);
    }
  };

  const deleteTask = (id: string) => {
    setTasks((prev) => {
      const next = prev.filter((t) => t.id !== id);
      saveTasksBackup(next);
      return next;
    });

    if (id && !id.startsWith("t-")) {
      setTimeout(async () => {
        try {
          await supabase
            .from("plan_items")
            .delete()
            .eq("id", id);
        } catch (err) {
          console.warn("Could not delete task from Supabase:", err);
        }
      }, 50);
    }
  };

  // CRUD for Projects
  const addProject = (payload: Omit<Project, "id" | "progress">) => {
    const newProj: Project = {
      ...payload,
      id: "p-" + Date.now(),
      progress: 0,
    };
    setProjects((prev) => [...prev, newProj]);
  };

  const updateProject = (updated: Project) => {
    setProjects((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
  };

  const deleteProject = (id: string) => {
    setProjects((prev) => prev.filter((p) => p.id !== id));
  };

  // Drag and Drop Drag Rescheduler
  const rescheduleItem = (id: string, type: "event" | "task" | "project", newDate: Date) => {
    if (type === "event") {
      const match = events.find((e) => e.id === id);
      if (match) {
        const diffMs = match.end.getTime() - match.start.getTime();
        const updatedStart = new Date(newDate);
        updatedStart.setHours(match.start.getHours(), match.start.getMinutes(), 0, 0);
        const updatedEnd = new Date(updatedStart.getTime() + diffMs);
        updateEvent({ ...match, start: updatedStart, end: updatedEnd });
      }
    } else if (type === "task") {
      const match = tasks.find((t) => t.id === id);
      if (match) {
        const updatedDue = new Date(newDate);
        updatedDue.setHours(match.dueDate.getHours(), match.dueDate.getMinutes(), 0, 0);
        updateTask({ ...match, dueDate: updatedDue });
      }
    } else if (type === "project") {
      const match = projects.find((p) => p.id === id);
      if (match) {
        const diffDays = Math.ceil((match.endDate.getTime() - match.startDate.getTime()) / (1000 * 60 * 60 * 24));
        const updatedStart = new Date(newDate);
        updatedStart.setHours(0, 0, 0, 0);
        const updatedEnd = new Date(updatedStart.getTime() + diffDays * 24 * 60 * 60 * 1000);
        updateProject({ ...match, startDate: updatedStart, endDate: updatedEnd });
      }
    }
  };

  // GitHub Simulators (Exposed Integration Endpoint demonstration)
  const simulateGitHubCommit = (repo: string, message: string) => {
    const gitEv: Event = {
      id: "git-" + Date.now(),
      title: `[GitHub] ${repo}: ${message}`,
      description: "Integrated GitHub Event sync demo.",
      start: new Date(),
      end: new Date(Date.now() + 30 * 60 * 1000), // 30 mins
      type: "personal",
      color: "#10b981",
    };
    setEvents((prev) => [...prev, gitEv]);
  };

  return (
    <CalendarContext.Provider
      value={{
        events,
        tasks,
        projects,
        currentDate,
        view,
        searchQuery,
        filters,
        draggedItem,
        
        addEvent,
        updateEvent,
        deleteEvent,
        
        addTask,
        updateTask,
        deleteTask,
        
        addProject,
        updateProject,
        deleteProject,
        
        setCurrentDate,
        setView,
        setSearchQuery,
        setFilters,
        setDraggedItem,
        rescheduleItem,
        simulateGitHubCommit,
        
        googleAuthenticated,
        isSyncingCalendar,
        linkGoogleCalendar,
        syncGoogleCalendar,
        unlinkGoogleCalendar,
      }}
    >
      {children}
    </CalendarContext.Provider>
  );
}

// ─── Reactive Context Hook ────────────────────────────────────────────────────
export function useCalendarStore() {
  const context = useContext(CalendarContext);
  if (!context) {
    throw new Error("useCalendarStore must be used inside a CalendarProvider");
  }
  return context;
}
