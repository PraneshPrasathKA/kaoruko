// Shared types for Kaoruko System components

export interface Device {
  id: string;
  device_name: string;
  device_id: string;
  os: string;
  tracker_version: string;
  last_seen: string;
  is_active: boolean;
}

export interface VaultSecret {
  id: string;
  type: string;
  name: string;
  encrypted_value: string;
  metadata: {
    url?: string;
    username?: string;
  };
  created_at: string;
}

export interface Alert {
  id: string;
  monitored_project_name: string;
  alert_type: string;
  severity: "critical" | "high" | "medium" | "low";
  title: string;
  description: string;
  affected_service: string;
  status: "new" | "acknowledged" | "resolved" | "dismissed";
  created_at: string;
}

export interface ChatMessage {
  id: string;
  role: "user" | "assistant";
  content: string;
  created_at: string;
}

export interface ProjectProgress {
  id: string;
  title: string;
  local_edits: number;
  git_commits: number;
  build_percentage: number;
  progress_percentage: number;
  status: "Planning" | "Active" | "Paused" | "Completed" | "Archived" | "active" | "completed" | "paused";
  priority: "Low" | "Medium" | "High" | "Critical";
  description?: string;
  tags?: string[];
  milestones?: { title: string; deadline: string; completed: boolean }[];
  current_focus?: string;
  deadline?: string;
  start_date?: string;
  goals?: string[];
  folderName?: string;
  hasKaorukoFolder?: boolean;
  virtualFiles?: Record<string, string>;
  category?: string;
  owner?: string;
  lastUpdated?: string;
  createdDate?: string;
  hasValidationIssues?: boolean;
  validationErrors?: string[];
}

export interface TimetableSlot {
  id: string;
  time: string;
  task_title: string;
  project: string;
  duration_minutes: number;
  urgency: "high" | "medium" | "low";
  status: "planned" | "current" | "conflict" | "rearranged" | "pending";
  horizon?: "day" | "week" | "month" | "year";
  date?: string; // ISO date string, e.g., "2026-05-30"
  start_date?: string; // HTML date string, e.g., "2026-06-01"
  end_date?: string; // HTML date string, e.g., "2026-06-05"
}

export interface RescheduleProposal {
  conflictReason: string;
  affectedSlots: {
    slotId: string;
    taskTitle: string;
    originalTime: string;
    proposedTime: string;
    shiftMinutes: number;
  }[];
}


export interface FeatureItem {
  id: string;
  name: string;
  category: "core" | "roadmap";
  status: "active" | "connected" | "ready" | "roadmap" | "disabled" | "syncing";
  description: string;
}

export interface SelectedColor {
  accent: string;
  glow: string;
  border: string;
}

export type AccentColor = "emerald" | "amber" | "indigo";
export type AiPersonality = "coordinator" | "strategist" | "empath";
export type ActivePage =
  | "dashboard"
  | "assistant"
  | "projects"
  | "device-hub"
  | "communications"
  | "productivity"
  | "learning"
  | "analytics"
  | "vault"
  | "settings";
export type LogFilter = "ALL" | "PLANNER" | "AI" | "PHONE" | "SYSTEM";
