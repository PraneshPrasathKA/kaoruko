"use client";

import React, { useState, useEffect } from "react";
import { Sparkles, Trash2, Plus, CheckSquare, Square, Edit3, Save, X, Calendar, Database, Clock, AlertCircle, RefreshCw } from "lucide-react";
import { supabase } from "../../lib/supabase";
import { SelectedColor } from "../types";

interface SupabaseTasksPanelProps {
  selectedColor: SelectedColor;
  supabaseConnected: boolean;
}

interface SupabaseTask {
  id: string;
  plan_id: string;
  title: string;
  estimated_minutes: number;
  priority: number; // 1 = High, 2 = Medium, 3 = Low
  status: "planned" | "completed";
}

export default function SupabaseTasksPanel({
  selectedColor,
  supabaseConnected,
}: SupabaseTasksPanelProps) {
  const [activeTab, setActiveTab] = useState<"day" | "week" | "month" | "core">("day");
  const [tasks, setTasks] = useState<SupabaseTask[]>([]);
  const [loading, setLoading] = useState(false);
  const [showAddForm, setShowAddForm] = useState(false);
  const [showClearConfirm, setShowClearConfirm] = useState(false);

  // Add task form state
  const [newTitle, setNewTitle] = useState("");
  const [newPriority, setNewPriority] = useState<1 | 2 | 3>(2); // 1 = High, 2 = Medium, 3 = Low
  const [newDuration, setNewDuration] = useState(1);

  // Edit task state
  const [editingTaskId, setEditingTaskId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editPriority, setEditPriority] = useState<1 | 2 | 3>(2);
  const [editDuration, setEditDuration] = useState(1);

  // Offline local fallback cache if Supabase is offline/mock
  const [offlineTasks, setOfflineTasks] = useState<Record<string, SupabaseTask[]>>({
    day: [],
    week: [],
    month: [],
    core: [],
  });

  // Load offline cache on mount
  useEffect(() => {
    try {
      const cached = localStorage.getItem("kaoruko_supabase_tasks");
      if (cached) {
        setOfflineTasks(JSON.parse(cached));
      }
    } catch (err) {
      console.warn("Could not read offline tasks cache:", err);
    }
  }, []);

  // Save offline cache
  const saveOfflineCache = (updated: Record<string, SupabaseTask[]>) => {
    setOfflineTasks(updated);
    try {
      localStorage.setItem("kaoruko_supabase_tasks", JSON.stringify(updated));
    } catch (err) {
      console.warn("Could not save offline tasks cache:", err);
    }
  };

  // Helper: Get days in current month dynamically
  const getDaysInCurrentMonth = () => {
    const d = new Date();
    return new Date(d.getFullYear(), d.getMonth() + 1, 0).getDate();
  };

  // Helper: Get max duration limit for the active tab
  const getMaxDuration = (horizon: "day" | "week" | "month" | "core") => {
    if (horizon === "day") return 24;
    if (horizon === "week") return 7;
    if (horizon === "month") return getDaysInCurrentMonth();
    return 0; // core has no limit
  };

  // Converts custom duration units (hours/days) to minutes when saving
  const convertToMinutes = (val: number, horizon: "day" | "week" | "month" | "core") => {
    if (horizon === "day") return val * 60; // hours -> minutes
    if (horizon === "week" || horizon === "month") return val * 1440; // days -> minutes
    return 0; // core horizon has no time limit
  };

  // Converts minutes from DB to user-friendly duration units for display/editing
  const convertFromMinutes = (mins: number, horizon: "day" | "week" | "month" | "core") => {
    if (horizon === "day") return Math.round(mins / 60) || 1; // minutes -> hours
    if (horizon === "week" || horizon === "month") return Math.round(mins / 1440) || 1; // minutes -> days
    return 0;
  };

  // Helper: Retrieve plan_id matching horizon, or create it if missing
  const getOrCreatePlanId = async (horizon: "day" | "week" | "month" | "core"): Promise<string | null> => {
    if (!supabaseConnected) return "offline-plan-id";
    try {
      const { data: existing, error: existErr } = await supabase
        .from("plans")
        .select("id")
        .eq("horizon", horizon)
        .limit(1);

      if (existErr) {
        console.warn("Error checking existing plan:", existErr);
      }

      if (existing && existing.length > 0) {
        return existing[0].id;
      }

      // Auto-create plan horizon in Supabase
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

  // Load tasks for active tab
  const fetchTasks = async () => {
    setLoading(true);
    if (!supabaseConnected) {
      // Offline mode
      setTasks(offlineTasks[activeTab] || []);
      setLoading(false);
      return;
    }

    try {
      const planId = await getOrCreatePlanId(activeTab);
      if (!planId) {
        setTasks(offlineTasks[activeTab] || []);
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("plan_items")
        .select("id, plan_id, title, estimated_minutes, priority, status")
        .eq("plan_id", planId);

      if (error) {
        throw error;
      }

      const formatted: SupabaseTask[] = (data || []).map((item) => ({
        id: item.id,
        plan_id: item.plan_id,
        title: item.title,
        estimated_minutes: item.estimated_minutes || 0,
        priority: item.priority || 3,
        status: (item.status === "completed" ? "completed" : "planned") as any,
      }));

      // Sort by priority (1 = High, 2 = Medium, 3 = Low)
      formatted.sort((a, b) => a.priority - b.priority);

      setTasks(formatted);
      
      // Update local storage backup
      const updatedCache = { ...offlineTasks, [activeTab]: formatted };
      saveOfflineCache(updatedCache);

    } catch (err) {
      console.error("Failed to fetch Supabase tasks:", err);
      // Fallback
      setTasks(offlineTasks[activeTab] || []);
    } finally {
      setLoading(false);
    }
  };

  // Trigger fetch on tab change or connection change
  useEffect(() => {
    fetchTasks();
  }, [activeTab, supabaseConnected]);

  // Create task (C)
  const handleAddTask = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTitle.trim()) return;

    let finalDuration = newDuration;
    if (activeTab !== "core") {
      const maxVal = getMaxDuration(activeTab);
      if (finalDuration < 1) finalDuration = 1;
      if (finalDuration > maxVal) finalDuration = maxVal;
    }
    const estimatedMins = convertToMinutes(finalDuration, activeTab);

    const newLocalTask: SupabaseTask = {
      id: "local-" + Date.now(),
      plan_id: "pending-plan-id",
      title: newTitle.trim(),
      estimated_minutes: estimatedMins,
      priority: newPriority,
      status: "planned",
    };

    if (!supabaseConnected) {
      // Offline mode insertion
      const updatedList = [newLocalTask, ...tasks].sort((a, b) => a.priority - b.priority);
      setTasks(updatedList);
      saveOfflineCache({ ...offlineTasks, [activeTab]: updatedList });

      // Reset form
      setNewTitle("");
      setNewDuration(1);
      setNewPriority(2);
      setShowAddForm(false);
      return;
    }

    try {
      const planId = await getOrCreatePlanId(activeTab);
      if (!planId) throw new Error("No plan ID available");

      const { data, error } = await supabase
        .from("plan_items")
        .insert({
          plan_id: planId,
          title: newTitle.trim(),
          estimated_minutes: estimatedMins,
          priority: newPriority,
          status: "planned",
        })
        .select()
        .single();

      if (error) throw error;

      const created: SupabaseTask = {
        id: data.id,
        plan_id: data.plan_id,
        title: data.title,
        estimated_minutes: data.estimated_minutes || 0,
        priority: data.priority || 3,
        status: data.status === "completed" ? "completed" : "planned",
      };

      const updatedList = [created, ...tasks].sort((a, b) => a.priority - b.priority);
      setTasks(updatedList);
      saveOfflineCache({ ...offlineTasks, [activeTab]: updatedList });

      // Reset form
      setNewTitle("");
      setNewDuration(1);
      setNewPriority(2);
      setShowAddForm(false);

    } catch (err) {
      console.error("Failed to add task to Supabase:", err);
      // fallback to offline insertion
      const updatedList = [newLocalTask, ...tasks].sort((a, b) => a.priority - b.priority);
      setTasks(updatedList);
      saveOfflineCache({ ...offlineTasks, [activeTab]: updatedList });
      setNewTitle("");
      setShowAddForm(false);
    }
  };

  // Toggle Task Completion Status (U)
  const handleToggleStatus = async (task: SupabaseTask) => {
    const nextStatus: "planned" | "completed" = task.status === "completed" ? "planned" : "completed";
    const updatedTasks = tasks.map((t) =>
      t.id === task.id ? { ...t, status: nextStatus } : t
    );
    setTasks(updatedTasks);
    saveOfflineCache({ ...offlineTasks, [activeTab]: updatedTasks });

    if (!supabaseConnected || task.id.startsWith("local-")) return;

    try {
      const { error } = await supabase
        .from("plan_items")
        .update({ status: nextStatus })
        .eq("id", task.id);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to toggle task status in Supabase:", err);
    }
  };

  // Delete Task (D)
  const handleDeleteTask = async (id: string) => {
    const updatedTasks = tasks.filter((t) => t.id !== id);
    setTasks(updatedTasks);
    saveOfflineCache({ ...offlineTasks, [activeTab]: updatedTasks });

    if (!supabaseConnected || id.startsWith("local-")) return;

    try {
      const { error } = await supabase
        .from("plan_items")
        .delete()
        .eq("id", id);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to delete task from Supabase:", err);
    }
  };

  // Clear all tasks for active horizon (D)
  const handleClearAllTasks = async () => {
    setTasks([]);
    const updatedCache = { ...offlineTasks, [activeTab]: [] };
    saveOfflineCache(updatedCache);

    if (!supabaseConnected) return;

    try {
      const planId = await getOrCreatePlanId(activeTab);
      if (!planId) return;

      const { error } = await supabase
        .from("plan_items")
        .delete()
        .eq("plan_id", planId);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to clear all tasks from Supabase:", err);
    }
  };

  // Edit Task - Begin form
  const startEdit = (task: SupabaseTask) => {
    setEditingTaskId(task.id);
    setEditTitle(task.title);
    setEditPriority(task.priority as any);
    setEditDuration(convertFromMinutes(task.estimated_minutes, activeTab));
  };

  // Save Task Edits (U)
  const handleSaveEdit = async (e: React.FormEvent, taskId: string) => {
    e.preventDefault();
    if (!editTitle.trim()) return;

    let finalDuration = editDuration;
    if (activeTab !== "core") {
      const maxVal = getMaxDuration(activeTab);
      if (finalDuration < 1) finalDuration = 1;
      if (finalDuration > maxVal) finalDuration = maxVal;
    }
    const estimatedMins = convertToMinutes(finalDuration, activeTab);

    const updatedTasks = tasks.map((t) =>
      t.id === taskId
        ? {
            ...t,
            title: editTitle.trim(),
            priority: editPriority,
            estimated_minutes: estimatedMins,
          }
        : t
    ).sort((a, b) => a.priority - b.priority);

    setTasks(updatedTasks);
    saveOfflineCache({ ...offlineTasks, [activeTab]: updatedTasks });
    setEditingTaskId(null);

    if (!supabaseConnected || taskId.startsWith("local-")) return;

    try {
      const { error } = await supabase
        .from("plan_items")
        .update({
          title: editTitle.trim(),
          priority: editPriority,
          estimated_minutes: estimatedMins,
        })
        .eq("id", taskId);

      if (error) throw error;
    } catch (err) {
      console.error("Failed to save task edits in Supabase:", err);
    }
  };

  // Helper for priority display
  const getPriorityMeta = (p: number) => {
    if (p === 1) return { label: "High", color: "#f87171", bg: "rgba(239, 68, 68, 0.15)", border: "rgba(239, 68, 68, 0.3)" };
    if (p === 2) return { label: "Medium", color: "#fbbf24", bg: "rgba(245, 158, 11, 0.10)", border: "rgba(245, 158, 11, 0.25)" };
    return { label: "Low", color: "#34d399", bg: "rgba(16, 185, 129, 0.08)", border: "rgba(16, 185, 129, 0.25)" };
  };

  // Duration label formatter for list cards
  const formatDurationDisplay = (mins: number) => {
    if (activeTab === "day") {
      const hrs = mins / 60;
      return `${hrs} hr${hrs !== 1 ? "s" : ""}`;
    }
    if (activeTab === "week" || activeTab === "month") {
      const days = mins / 1440;
      return `${days} day${days !== 1 ? "s" : ""}`;
    }
    return "";
  };

  return (
    <div className="obsidian-card relative flex flex-col min-h-[420px] transition-all" style={{ borderColor: `${selectedColor.border}40` }}>
      <div className="obsidian-card-accent" />

      {/* Header */}
      <div className="p-4 border-b border-[#1f1f23] flex items-center justify-between gap-3 bg-[#08080a]/80 backdrop-blur-md rounded-t-lg">
        <div className="flex flex-col gap-0.5">
          <div className="flex items-center gap-2">
            <Database className="h-4 w-4" style={{ color: selectedColor.accent }} />
            <h3 className="text-xs font-bold uppercase tracking-wider text-white">Task Planner</h3>
          </div>
          <span className="text-[8px] font-mono text-neutral-500 uppercase tracking-widest leading-none mt-0.5">
            Cloud Stored • Decoupled from Google Cal
          </span>
        </div>

        <div className="flex items-center gap-2">
          {/* Connection Status Badge */}
          <span
            className={`text-[7px] font-mono px-1.5 py-0.5 rounded border uppercase font-bold flex items-center gap-1 ${supabaseConnected
                ? "bg-emerald-950/20 border-emerald-900/50 text-emerald-400"
                : "bg-amber-950/20 border-amber-900/50 text-amber-400 animate-pulse"
              }`}
          >
            <span className={`h-1 w-1 rounded-full ${supabaseConnected ? "bg-emerald-400" : "bg-amber-400"}`} />
            {supabaseConnected ? "Synced" : "Offline Cache"}
          </span>

          {tasks.length > 0 && (
            <button
              onClick={() => setShowClearConfirm(true)}
              className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono font-bold cursor-pointer transition-all border border-red-900/40 bg-red-950/10 text-red-400 hover:bg-red-950/25 hover:border-red-900"
              title="Clear all tasks for this plan"
            >
              <Trash2 className="h-3 w-3" />
              <span>Clear All</span>
            </button>
          )}

          <button
            onClick={() => setShowAddForm((prev) => !prev)}
            className="flex items-center gap-1 px-2 py-1 rounded text-[9px] font-mono font-bold cursor-pointer hover:brightness-110 border transition-all"
            style={{
              background: showAddForm ? selectedColor.glow : "rgba(255, 255, 255, 0.02)",
              borderColor: showAddForm ? selectedColor.accent : "#27272a",
              color: showAddForm ? selectedColor.accent : "#a1a1aa",
            }}
          >
            <Plus className="h-3 w-3" />
            <span>{showAddForm ? "Cancel" : "Add Task"}</span>
          </button>
        </div>
      </div>

      {/* Content Body Padded Wrapper */}
      <div className="p-4 flex flex-col flex-1 gap-3 overflow-hidden">
        {/* Tabs (Day, Week, Month, Core) */}
        <div className="flex items-center gap-1 p-1 rounded-lg bg-[#0a0a0d] border border-[#1f1f23] mb-1">
          {(["day", "week", "month", "core"] as const).map((tab) => {
            const active = activeTab === tab;
            return (
              <button
                key={tab}
                onClick={() => {
                  setActiveTab(tab);
                  setShowAddForm(false);
                  setEditingTaskId(null);
                  setNewDuration(1); // Reset duration default
                }}
                className="flex-1 py-1 rounded-md text-[9px] font-mono uppercase tracking-wider cursor-pointer transition-all text-center"
                style={{
                  background: active
                    ? `linear-gradient(135deg, ${selectedColor.accent}30, ${selectedColor.accent}15)`
                    : "transparent",
                  color: active ? selectedColor.accent : "#52525b",
                  border: active ? `1px solid ${selectedColor.accent}40` : "1px solid transparent",
                  boxShadow: active ? `0 0 10px ${selectedColor.glow}` : "none",
                }}
              >
                {tab.charAt(0).toUpperCase() + tab.slice(1)} Plan
              </button>
            );
          })}
        </div>

        {/* Quick Add Form */}
        {showAddForm && (
          <form onSubmit={handleAddTask} className="mb-2 p-3 rounded-xl border border-[#1f1f23] bg-[#0a0a0d] flex flex-col gap-3 font-mono text-[10px] animate-fadeIn">
            <div className="flex items-center gap-1 text-[10px] font-bold text-white uppercase tracking-wider">
              <Sparkles className="h-3 w-3" style={{ color: selectedColor.accent }} />
              <span>Add {activeTab.toUpperCase()} Objective</span>
            </div>

            <div className="flex flex-col gap-1">
              <label className="text-[8px] text-neutral-500 uppercase">Task Title</label>
              <input
                type="text"
                value={newTitle}
                onChange={(e) => setNewTitle(e.target.value)}
                placeholder="e.g. Back up database cluster"
                className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded text-[10px] focus:outline-none"
                required
              />
            </div>

            <div className="grid grid-cols-2 gap-2">
              <div className={activeTab === "core" ? "col-span-2" : "col-span-1"}>
                <div className="flex flex-col gap-1">
                  <label className="text-[8px] text-neutral-500 uppercase">Priority</label>
                  <select
                    value={newPriority}
                    onChange={(e) => setNewPriority(parseInt(e.target.value) as any)}
                    className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded text-[10px] focus:outline-none"
                  >
                    <option value="1">🔴 High</option>
                    <option value="2">🟡 Medium</option>
                    <option value="3">🟢 Low</option>
                  </select>
                </div>
              </div>

              {activeTab !== "core" && (
                <div className="col-span-1">
                  <div className="flex flex-col gap-1">
                    <label className="text-[8px] text-neutral-500 uppercase">
                      {activeTab === "day" ? "Est. Hours" : "Est. Days"}
                    </label>
                    <input
                      type="number"
                      min="1"
                      max={getMaxDuration(activeTab)}
                      value={newDuration === 0 ? "" : newDuration}
                      onChange={(e) => {
                        const val = parseInt(e.target.value);
                        setNewDuration(isNaN(val) ? 0 : val);
                      }}
                      onBlur={() => {
                        const maxVal = getMaxDuration(activeTab);
                        if (newDuration < 1) setNewDuration(1);
                        else if (newDuration > maxVal) setNewDuration(maxVal);
                      }}
                      className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded text-[10px] focus:outline-none"
                      required
                    />
                  </div>
                </div>
              )}
            </div>

            <button
              type="submit"
              className="w-full py-2 rounded font-semibold text-[10px] cursor-pointer hover:brightness-110 transition-all text-white"
              style={{
                background: `linear-gradient(135deg, ${selectedColor.accent}35, ${selectedColor.accent}20)`,
                border: `1px solid ${selectedColor.accent}50`,
              }}
            >
              Create Supabase Task
            </button>
          </form>
        )}

        {/* Task List container */}
        <div className="flex-1 flex flex-col gap-2 overflow-y-auto pr-1" style={{ maxHeight: showAddForm ? "180px" : "320px" }}>
          {loading ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 gap-2 opacity-65">
              <RefreshCw className="h-5 w-5 text-neutral-500 animate-spin" />
              <span className="text-[9px] font-mono text-neutral-500 uppercase tracking-widest">Querying Cloud DB...</span>
            </div>
          ) : tasks.length === 0 ? (
            <div className="flex-1 flex flex-col items-center justify-center py-12 gap-2 opacity-50">
              <Calendar className="h-6 w-6 text-neutral-600 animate-pulse" />
              <span className="text-[9px] font-mono text-neutral-500 text-center uppercase tracking-wider">
                No standalone {activeTab} tasks planned.
              </span>
            </div>
          ) : (
            tasks.map((task) => {
              const isCompleted = task.status === "completed";
              const priority = getPriorityMeta(task.priority);
              const isEditing = editingTaskId === task.id;

              if (isEditing) {
                return (
                  <form
                    key={task.id}
                    onSubmit={(e) => handleSaveEdit(e, task.id)}
                    className="p-3 rounded-lg border border-[#27272a] bg-[#0c0c0f] flex flex-col gap-2.5 font-mono text-[10px] animate-fadeIn"
                  >
                    <div className="flex justify-between items-center">
                      <span className="text-[8px] text-[#7c77a6] font-bold uppercase">Editing Task Details</span>
                      <button type="button" onClick={() => setEditingTaskId(null)} className="p-0.5 text-neutral-600 hover:text-white">
                        <X className="h-3.5 w-3.5" />
                      </button>
                    </div>

                    <input
                      type="text"
                      value={editTitle}
                      onChange={(e) => setEditTitle(e.target.value)}
                      className="bg-[#08080a] border border-[#1f1f23] text-white p-2 rounded text-[10px] focus:outline-none"
                      required
                    />

                    <div className="grid grid-cols-2 gap-2">
                      <div className={activeTab === "core" ? "col-span-2" : "col-span-1"}>
                        <div className="flex flex-col gap-0.5">
                          <label className="text-[7px] text-neutral-500 uppercase">Priority</label>
                          <select
                            value={editPriority}
                            onChange={(e) => setEditPriority(parseInt(e.target.value) as any)}
                            className="bg-[#08080a] border border-[#1f1f23] text-white p-1.5 rounded text-[9px] focus:outline-none"
                          >
                            <option value="1">🔴 High</option>
                            <option value="2">🟡 Medium</option>
                            <option value="3">🟢 Low</option>
                          </select>
                        </div>
                      </div>

                      {activeTab !== "core" && (
                        <div className="col-span-1">
                          <div className="flex flex-col gap-0.5">
                            <label className="text-[7px] text-neutral-500 uppercase">
                              {activeTab === "day" ? "Hours" : "Days"}
                            </label>
                            <input
                              type="number"
                              min="1"
                              max={getMaxDuration(activeTab)}
                              value={editDuration === 0 ? "" : editDuration}
                              onChange={(e) => {
                                const val = parseInt(e.target.value);
                                setEditDuration(isNaN(val) ? 0 : val);
                              }}
                              onBlur={() => {
                                const maxVal = getMaxDuration(activeTab);
                                if (editDuration < 1) setEditDuration(1);
                                else if (editDuration > maxVal) setEditDuration(maxVal);
                              }}
                              className="bg-[#08080a] border border-[#1f1f23] text-white p-1.5 rounded text-[9px] focus:outline-none"
                              required
                            />
                          </div>
                        </div>
                      )}
                    </div>

                    <button
                      type="submit"
                      className="w-full py-1.5 rounded font-bold text-[9px] text-white flex items-center justify-center gap-1"
                      style={{
                        background: `linear-gradient(135deg, ${selectedColor.accent}40, ${selectedColor.accent}20)`,
                        border: `1px solid ${selectedColor.accent}50`,
                      }}
                    >
                      <Save className="h-3 w-3" />
                      <span>Save Changes</span>
                    </button>
                  </form>
                );
              }

              return (
                <div
                  key={task.id}
                  className={`flex items-center gap-3 p-2.5 rounded-lg border transition-all group ${isCompleted
                      ? "bg-emerald-950/5 border-emerald-950/20 opacity-70"
                      : "bg-[#0c0c0f] border-[#1f1f23] hover:bg-[#121215] hover:border-[#27272a]"
                    }`}
                >
                  {/* Complete checkbox indicator */}
                  <button
                    type="button"
                    onClick={() => handleToggleStatus(task)}
                    className="p-0.5 rounded cursor-pointer transition-colors"
                    style={{ color: isCompleted ? "#34d399" : "#52525b" }}
                  >
                    {isCompleted ? (
                      <CheckSquare className="h-4.5 w-4.5" />
                    ) : (
                      <Square className="h-4.5 w-4.5 hover:text-white" />
                    )}
                  </button>

                  <div className="flex-1 min-w-0" onClick={() => handleToggleStatus(task)}>
                    <h4
                      className={`text-[10px] font-bold uppercase tracking-wide truncate transition-all cursor-pointer ${isCompleted ? "line-through text-emerald-500/80" : "text-white"
                        }`}
                    >
                      {task.title}
                    </h4>
                    <div className="flex items-center gap-2 mt-0.5 text-[8px] font-mono text-neutral-500 select-none">
                      <span
                        className="px-1 py-0.2 rounded border font-bold"
                        style={{
                          backgroundColor: priority.bg,
                          borderColor: priority.border,
                          color: priority.color,
                        }}
                      >
                        {priority.label}
                      </span>
                      {activeTab !== "core" && task.estimated_minutes > 0 && (
                        <>
                          <span>•</span>
                          <span className="flex items-center gap-0.5 font-semibold">
                            <Clock className="h-2.5 w-2.5" />
                            {formatDurationDisplay(task.estimated_minutes)}
                          </span>
                        </>
                      )}
                    </div>
                  </div>

                  {/* Edit & Delete actions on hover */}
                  <div className="flex items-center gap-1.5 shrink-0 opacity-0 group-hover:opacity-100 transition-opacity">
                    <button
                      onClick={() => startEdit(task)}
                      title="Edit task details"
                      className="p-1 rounded bg-neutral-900 border border-[#1f1f23] text-neutral-400 hover:text-white transition-all cursor-pointer"
                    >
                      <Edit3 className="h-3 w-3" />
                    </button>
                    <button
                      onClick={() => handleDeleteTask(task.id)}
                      title="Delete task permanently"
                      className="p-1 rounded bg-neutral-900 border border-neutral-800 text-neutral-400 hover:border-red-900/50 hover:text-red-400 transition-all cursor-pointer"
                    >
                      <Trash2 className="h-3 w-3" />
                    </button>
                  </div>
                </div>
              );
            })
          )}
        </div>

        {/* Footer statistics */}
        <div className="mt-2 pt-3 border-t border-[#1f1f23] flex items-center justify-between text-[8.5px] font-mono text-neutral-500">
          <span>Active Horizon: {activeTab.toUpperCase()} PLAN</span>
          <span>
            {tasks.filter((t) => t.status === "completed").length}/{tasks.length} Completed
          </span>
        </div>
      </div>

      {/* Clear All Confirmation Modal */}
      {showClearConfirm && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-sm animate-fadeIn font-mono text-[11px]">
          <div className="w-full max-w-xs bg-[#0c0c0e] border border-red-900/40 rounded-xl p-4 shadow-2xl relative" style={{ boxShadow: `0 8px 32px rgba(0, 0, 0, 0.9), 0 0 15px rgba(239, 68, 68, 0.1)` }}>
            <div className="absolute top-0 left-0 right-0 h-[2px] bg-gradient-to-r from-transparent via-red-500 to-transparent" />
            <div className="flex items-center gap-1.5 text-red-400 font-bold mb-2">
              <AlertCircle className="h-4 w-4 animate-pulse" />
              <span>Confirm Permanent Purge</span>
            </div>
            <p className="text-[10px] text-neutral-300 leading-relaxed mb-4">
              Are you sure you want to permanently delete all tasks inside your <strong className="text-white uppercase">{activeTab} plan</strong>? This action is irreversible.
            </p>
            <div className="flex gap-2">
              <button
                type="button"
                onClick={() => setShowClearConfirm(false)}
                className="flex-1 py-1.5 rounded bg-neutral-900 border border-neutral-800 text-neutral-400 hover:text-white cursor-pointer transition-all"
              >
                Cancel
              </button>
              <button
                type="button"
                onClick={() => {
                  handleClearAllTasks();
                  setShowClearConfirm(false);
                }}
                className="flex-1 py-1.5 rounded bg-red-950/20 border border-red-900 text-red-400 font-bold hover:bg-red-950/45 transition-all cursor-pointer"
              >
                Clear All
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
