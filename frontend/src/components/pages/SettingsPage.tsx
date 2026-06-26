"use client";

import React, { useState } from "react";
import { AccentColor, AiPersonality } from "../types";
import { Database, Code, Sparkles, ChevronDown, ChevronUp, Calendar, RefreshCw, Plus, FileText } from "lucide-react";

interface SettingsPageProps {
  accentColor: AccentColor;
  setAccentColor: (color: AccentColor) => void;
  aiPersonality: AiPersonality;
  setAiPersonality: (personality: AiPersonality) => void;
  supabaseConnected: boolean;
  isSeeding: boolean;
  tempUrl: string;
  tempAnonKey: string;
  setTempUrl: (value: string) => void;
  setTempAnonKey: (value: string) => void;
  onOpenConfig: () => void;
  onSeedDatabase: () => void;
  googleAuthenticated: boolean;
  isSyncingCalendar: boolean;
  onLinkCalendar: () => void;
  onSyncCalendar: () => void;
}

export default function SettingsPage({
  accentColor,
  setAccentColor,
  aiPersonality,
  setAiPersonality,
  supabaseConnected,
  isSeeding,
  tempUrl,
  tempAnonKey,
  setTempUrl,
  setTempAnonKey,
  onOpenConfig,
  onSeedDatabase,
  googleAuthenticated,
  isSyncingCalendar,
  onLinkCalendar,
  onSyncCalendar,
}: SettingsPageProps) {
  const [showSqlReference, setShowSqlReference] = useState(false);
  const [selectedTemplateFile, setSelectedTemplateFile] = useState<"project.json" | "project.md" | "roadmap.md" | "tasks.md" | "notes.md" | "context.md">("project.json");

  const TEMPLATE_FILES = {
    "project.json": `{
  "id": "example-project",
  "title": "Example Project",
  "description": "Decoupled operational tracking configurations for Example Project.",
  "local_edits": 0,
  "git_commits": 0,
  "build_percentage": 100,
  "progress_percentage": 10,
  "status": "Active",
  "priority": "Medium",
  "tags": ["Scaffolded", "TypeScript"],
  "current_focus": "Configure .kaoruko context scopes and outline core sprints.",
  "deadline": "2026-09-30",
  "start_date": "2026-06-02",
  "goals": [
    "Initialize project modules",
    "Define target sprint deliverables",
    "Benchmark build latencies"
  ],
  "milestones": [
    { "title": "Initialize .kaoruko Core Tracker", "deadline": "2026-06-02", "completed": true },
    { "title": "Complete Layout Foundations", "deadline": "2026-07-25", "completed": false }
  ]
}`,
    "project.md": `# Example Project
AI operational telemetry and architectural intelligence config.

## Sprints Core
- [x] Create .kaoruko tracker framework configuration
- [ ] Connect repository local index buffers
- [ ] Review performance pipeline constraints`,
    "roadmap.md": `# Roadmap - Example Project
Detailed milestones and timeline boundaries.

## Phase 1: Core Framework Setup
- [x] Design layout specifications
- [x] Configure compiler environments

## Phase 2: Implementation & Tests
- [ ] Code functional core triggers
- [ ] Run test scripts suite`,
    "tasks.md": `# Active Tasks Log
- [x] Initialize project files
- [/] Build main logic structures
- [ ] Document internal interfaces`,
    "notes.md": `# Engineering Notes
Store developer guides, visual reference lists, or vector schemas here.`,
    "context.md": `# 🏛️ Kaoruko Workspace Specification & AI Editing Guardrails

Local repository path: \`C:\\Project\\Example Project\`
Telemetry status: OPERATIONAL

## 1. Directory Blueprint & Purposes
* **\`.kaoruko/project.json\`** (Structured Telemetry Configuration)
  * **Use:** The primary state engine file for the project's dashboard attributes. Parsed directly by the API.
  * **System Requirement:** Must be valid JSON matching the exact \`ProjectProgress\` schema.
* **\`.kaoruko/project.md\`** (AI Roadmap Strategy)
  * **Use:** High-level strategic roadmap goals, warnings, and architectural specs parsed by the LLM.
* **\`.kaoruko/roadmap.md\`** (Milestone Checklist Log)
  * **Use:** Core milestones timeline and deadlines checked in the interactive tracker grid.
* **\`.kaoruko/tasks.md\`** (Sprint Checklists)
  * **Use:** Task cards grouped into columns (*Completed*, *In Progress*, *Pending*) on the active sprint board.
* **\`.kaoruko/notes.md\`** (Engineering Watcher Saves Activity Feed)
  * **Use:** Terminal log appending real-time file saves and git VCS actions, newest first.
* **\`.kaoruko/context.md\`** (Local OS Boundaries & AI Guardrails)
  * **Use:** The rulebook governing safety limits, path sandbox boundaries, and AI editing rules.

---

## 2. Strict Parameters Specs (Schemas)
* **\`project.json\` Parameters:**
  * \`id\` (\`string\`, required): Unique lowercase identifier.
  * \`title\` (\`string\`, required): Display title of the project workspace.
  * \`description\` (\`string\`, optional): Structural description.
  * \`local_edits\` (\`number\`, default 0): Integer counter of watcher file saves.
  * \`git_commits\` (\`number\`, default 0): Integer counter of VCS commits.
  * \`progress_percentage\` (\`number\` [0-100]): Progress tracking level.
  * \`status\` (\`"Planning" | "Active" | "Paused" | "Completed" | "Archived"\`): Current development status.
  * \`priority\` (\`"Low" | "Medium" | "High" | "Critical"\`): Priority rank.
  * \`tags\` (\`string[]\`): Tag descriptors list.
  * \`current_focus\` (\`string\`): Description of active task.
  * \`deadline\` (\`string\` "YYYY-MM-DD"): Project completion deadline.
  * \`start_date\` (\`string\` "YYYY-MM-DD"): Scaffolding start date.
  * \`goals\` (\`string[]\`): List of high-level sprint goals.
  * \`milestones\` (\`Array<{title: string, deadline: string, completed: boolean}>\`): Ordered checklist of sprint deadlines.

---

## 3. AI Safety Bounds & Guardrail Rules (MANDATORY FOR EDITING AI)
To prevent agentic AI loops from corrupting workspace structures or writing unsafe commands:
1. **No Out-of-Sandbox Operations**: The editing AI must **NEVER** edit files, compile targets, or execute commands outside the project directory root (\`C:\\Project\\Example Project\`).
2. **Never Edit node_modules or .git**: Paths containing \`node_modules\`, \`.next\`, \`dist\`, \`.git\`, or compiled binaries are strictly restricted.
3. **Persist Comments & Formatting**: When editing typescript files, preserve all existing docstrings, parameters, comments, and styles unless explicitly requested.
4. **Interactive Checkout Gates**: Telemetry modifications to \`project.json\` or checklist statuses on physical disk must go through the **Security Authorization Gate Overlay** to obtain explicit user signature approvals prior to execution.
5. **No Auto-Destruct Commands**: Never run recursive deletes (\`rm -rf\`) or clean commands on workspace dependencies unless manually performed by the developer.`
  };

  const DDL_CODE = `-- 1. Core Planning & Timetables DDL
CREATE TABLE IF NOT EXISTS plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  horizon varchar NOT NULL, -- day, week, month, year
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE IF NOT EXISTS plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  project_id UUID NULL,
  title varchar NOT NULL,
  estimated_minutes int DEFAULT 30,
  priority int DEFAULT 3, -- 1 (High) to 5 (Low)
  deadline timestamp,
  recurrence jsonb,
  status varchar DEFAULT 'planned' -- planned, scheduled, completed, cancelled
);

CREATE TABLE IF NOT EXISTS time_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_item_id UUID REFERENCES plan_items(id) ON DELETE CASCADE,
  start_at timestamp NOT NULL,
  end_at timestamp NOT NULL,
  source varchar DEFAULT 'manual',
  created_by varchar DEFAULT 'user'
);

CREATE TABLE IF NOT EXISTS calendar_tokens (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  provider varchar DEFAULT 'google',
  access_token text NOT NULL,
  refresh_token text,
  expires_at timestamp,
  created_at timestamp DEFAULT now()
);

-- 2. Disable Row Level Security (RLS) on all scheduler tables
ALTER TABLE plans DISABLE ROW LEVEL SECURITY;
ALTER TABLE plan_items DISABLE ROW LEVEL SECURITY;
ALTER TABLE time_blocks DISABLE ROW LEVEL SECURITY;
ALTER TABLE calendar_tokens DISABLE ROW LEVEL SECURITY;

-- 3. Grant full read/write permissions to anon and authenticated roles
GRANT ALL ON plans TO anon, authenticated, service_role;
GRANT ALL ON plan_items TO anon, authenticated, service_role;
GRANT ALL ON time_blocks TO anon, authenticated, service_role;
GRANT ALL ON calendar_tokens TO anon, authenticated, service_role;`;

  return (
    <div className="grid grid-cols-1 xl:grid-cols-2 gap-6 items-start">
      
      {/* LEFT COLUMN: Appearance & AI Profile */}
      <div className="flex flex-col gap-6">
        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-3">Appearance</h3>
          <p className="text-[10px] text-mute mb-2 uppercase font-mono">Accent Color</p>
          <div className="flex items-center gap-2">
            {(["emerald", "amber", "indigo"] as AccentColor[]).map((color) => (
              <button
                key={color}
                onClick={() => setAccentColor(color)}
                className={`h-8 w-8 rounded-full border cursor-pointer transition-all ${accentColor === color ? "border-white scale-110" : "border-transparent opacity-65 hover:opacity-100"}`}
                style={{ backgroundColor: color === "emerald" ? "#10b981" : color === "amber" ? "#f59e0b" : "#6366f1" }}
              />
            ))}
          </div>

          <p className="text-[10px] text-mute mt-5 mb-2 uppercase font-mono">AI Personality</p>
          <div className="flex flex-wrap gap-2">
            {(["coordinator", "strategist", "empath"] as AiPersonality[]).map((p) => (
              <button
                key={p}
                onClick={() => setAiPersonality(p)}
                className={`px-3 py-1.5 rounded-lg text-[10px] uppercase font-bold tracking-wider cursor-pointer ${aiPersonality === p ? "btn-modern-active" : "btn-modern"}`}
              >
                {p}
              </button>
            ))}
          </div>
        </div>

        {/* Dynamic developer database seeding and SQL code catalog card */}
        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Database className="h-3.5 w-3.5 text-glow accent-text animate-pulse" />
              Developer SQL & Seeding Reference
            </span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase font-bold ${
                supabaseConnected
                  ? "bg-emerald-950/20 border-emerald-900 text-emerald-400"
                  : "bg-amber-950/20 border-amber-900 text-amber-400"
              }`}
            >
              {supabaseConnected ? "DB Synced" : "Sandbox"}
            </span>
          </h3>

          <p className="text-[10px] text-mute leading-relaxed font-sans mb-4">
            If you ever need to set up a new Supabase project or re-seed your planning schedules, use the developer DDL configuration script and database controls below:
          </p>

          <div className="flex flex-col gap-3 font-mono text-[10px]">
            <button
              type="button"
              onClick={() => setShowSqlReference(!showSqlReference)}
              className="w-full btn-modern p-2.5 rounded text-left flex justify-between items-center cursor-pointer transition-all hover:border-neutral-700"
            >
              <span className="flex items-center gap-1.5">
                <Code className="h-3.5 w-3.5 text-neutral-400" />
                {showSqlReference ? "Hide PostgreSQL Schema DDL" : "Show PostgreSQL Schema DDL"}
              </span>
              {showSqlReference ? <ChevronUp className="h-3.5 w-3.5" /> : <ChevronDown className="h-3.5 w-3.5" />}
            </button>

            {showSqlReference && (
              <div className="relative animate-fadeIn">
                <pre className="p-3 bg-[#08080a] border border-[#1f1f23] rounded-md text-[9.5px] text-[#86869a] select-all overflow-x-auto whitespace-pre leading-relaxed max-h-[220px]">
                  {DDL_CODE}
                </pre>
                <div className="mt-1 text-[8px] text-mute italic text-right">
                  Double-click or drag to select all SQL code.
                </div>
              </div>
            )}

            <button
              onClick={onSeedDatabase}
              disabled={isSeeding}
              className={`w-full p-2.5 rounded font-semibold text-center flex items-center justify-center gap-1.5 transition-all ${
                isSeeding
                  ? "bg-neutral-900/50 border border-neutral-800 text-neutral-500 cursor-not-allowed"
                  : "btn-modern-active cursor-pointer"
              }`}
            >
              {isSeeding ? (
                <>
                  <Database className="h-3.5 w-3.5 animate-spin" />
                  Seeding Cloud DB...
                </>
              ) : (
                <>
                  <Sparkles className="h-3.5 w-3.5" />
                  Populate Initial Cloud Data
                </>
              )}
            </button>
          </div>
        </div>
      </div>

      {/* RIGHT COLUMN: Supabase configuration credentials vault */}
      <div className="flex flex-col gap-6">
        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-3">Supabase Config</h3>
          <div className="flex flex-col gap-2">
            <input
              value={tempUrl}
              onChange={(e) => setTempUrl(e.target.value)}
              placeholder="https://your-project.supabase.co"
              className="bg-[#08080a] border border-[#1f1f23] rounded px-3 py-2 text-xs text-white"
            />
            <input
              value={tempAnonKey}
              onChange={(e) => setTempAnonKey(e.target.value)}
              placeholder="anon key"
              className="bg-[#08080a] border border-[#1f1f23] rounded px-3 py-2 text-xs text-white"
            />
            <div className="flex items-center justify-between mt-2 text-[10px] text-mute">
              <span>Status: {supabaseConnected ? "Connected" : "Offline/Mock"}</span>
              <button onClick={onOpenConfig} className="btn-modern px-2.5 py-1 rounded cursor-pointer">Open Advanced</button>
            </div>
          </div>
        </div>

        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-3 flex items-center justify-between">
            <span className="flex items-center gap-1.5">
              <Calendar className="h-3.5 w-3.5 text-glow accent-text" />
              Google Calendar Sync
            </span>
            <span
              className={`text-[9px] font-mono px-1.5 py-0.2 rounded border uppercase font-bold ${
                googleAuthenticated
                  ? "bg-emerald-950/20 border-emerald-900 text-emerald-400"
                  : "bg-neutral-900 border-neutral-800 text-neutral-400"
              }`}
            >
              {googleAuthenticated ? "Linked" : "Disconnected"}
            </span>
          </h3>
          <p className="text-[10px] text-mute leading-relaxed font-sans mb-4">
            Pair Kaoruko directly to your Google Calendar to synchronize scheduled tasks with your Android or iOS devices in real-time.
          </p>
          <div className="flex flex-col gap-2">
            {!googleAuthenticated ? (
              <button
                onClick={onLinkCalendar}
                className="w-full btn-modern-active p-2 rounded text-xs font-semibold cursor-pointer text-center text-glow"
              >
                Link Google Calendar
              </button>
            ) : (
              <div className="flex flex-col gap-2">
                <div className="text-[10px] text-emerald-400 font-mono bg-emerald-950/10 border border-emerald-900/30 p-2 rounded flex items-center gap-1.5">
                  <span className="h-1.5 w-1.5 rounded-full bg-emerald-400 animate-pulse" />
                  Auto-sync active. Background sync enabled.
                </div>
                <button
                  onClick={onSyncCalendar}
                  disabled={isSyncingCalendar}
                  className="w-full btn-modern p-2 rounded text-xs font-semibold flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  {isSyncingCalendar ? (
                    <>
                      <RefreshCw className="h-3.5 w-3.5 animate-spin" />
                      Syncing...
                    </>
                  ) : (
                    <>
                      <RefreshCw className="h-3.5 w-3.5" />
                      Sync Calendar Now
                    </>
                  )}
                </button>
              </div>
            )}
          </div>
        </div>

        <div className="obsidian-card p-5">
          <div className="obsidian-card-accent" />
          <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-3">Version</h3>
          <p className="text-sm font-semibold text-white">Kaoruko System v2.1</p>
          <p className="text-[10px] text-mute mt-1 font-sans">Single-page cockpit shell with fixed sidebar navigation.</p>
        </div>
      </div>

      {/* FULL WIDTH CARD: .kaoruko Scaffolding Template Viewer */}
      <div className="xl:col-span-2 obsidian-card p-5 flex flex-col gap-4 mt-6">
        <div className="obsidian-card-accent" />
        <h3 className="text-xs font-bold uppercase tracking-wider text-white border-b border-[#1f1f23] pb-3 mb-1 flex items-center justify-between">
          <span className="flex items-center gap-1.5">
            <Code className="h-3.5 w-3.5 text-indigo-400" />
            .kaoruko Scaffold Template Reference
          </span>
          <span className="text-[8px] font-mono px-2 py-0.5 rounded border border-[#f59e0b]/30 text-[#f59e0b] bg-[#f59e0b]/5 font-bold uppercase">
            Active Directory Template
          </span>
        </h3>

        <p className="text-[10.5px] text-neutral-400 leading-relaxed font-sans max-w-4xl">
          When you click <strong className="text-amber-400">Initialize Tracker</strong> on any project, the system initializes a secure sandboxed <code className="px-1 py-0.5 bg-[#121214] border border-[#27272a] rounded text-cyan-300 font-mono text-[9.5px]">.kaoruko/</code> subdirectory inside that repository and scaffolds 6 core context & telemetry files. Below is the precise file layout and default content seeded:
        </p>

        <div className="grid grid-cols-1 md:grid-cols-12 gap-5 min-h-[300px] mt-2">
          {/* Tree-like file explorer tab selectors */}
          <div className="md:col-span-3 flex flex-col gap-1.5 border-r border-[#1f1f23] pr-4 bg-transparent font-mono text-[10px]">
            <span className="text-[8px] font-black uppercase text-neutral-500 tracking-wider pl-1 mb-1 block">Scaffold Files</span>
            <div className="pl-1 mb-2 font-bold text-white flex items-center gap-1.5">
              <span>📂</span>
              <span>.kaoruko /</span>
            </div>
            
            {([
              { key: "project.json", label: "project.json", type: "JSON Telemetry" },
              { key: "project.md", label: "project.md", type: "AI Roadmap" },
              { key: "roadmap.md", label: "roadmap.md", type: "Milestones Log" },
              { key: "tasks.md", label: "tasks.md", type: "Sprint Tasks" },
              { key: "notes.md", label: "notes.md", type: "Engineering Notes" },
              { key: "context.md", label: "context.md", type: "OS Guidelines" }
            ] as const).map((file) => {
              const isActive = selectedTemplateFile === file.key;
              return (
                <button
                  key={file.key}
                  onClick={() => setSelectedTemplateFile(file.key)}
                  className={`w-full flex flex-col gap-0.5 px-3 py-2 rounded-lg text-left border transition-all cursor-pointer ${isActive
                    ? "bg-[#141418] border-[#383842] text-cyan-300 font-bold shadow-inner"
                    : "border-transparent text-neutral-400 hover:bg-[#0c0c0f] hover:text-white"
                  }`}
                >
                  <span className="flex items-center gap-2">
                    <span className={isActive ? "text-cyan-400" : "text-neutral-500"}>📄</span>
                    <span className="font-semibold text-[10.5px] truncate">{file.label}</span>
                  </span>
                  <span className="text-[7.5px] text-neutral-500 pl-5 uppercase font-bold tracking-widest">{file.type}</span>
                </button>
              );
            })}
          </div>

          {/* Template File Previewer box */}
          <div className="md:col-span-9 bg-[#08080a] border border-[#1f1f23] rounded-xl overflow-hidden flex flex-col min-h-[300px]">
            <div className="flex items-center justify-between px-4 py-2 border-b border-[#1f1f23] bg-[#0c0c0e]/60 font-mono text-[9px] text-neutral-500">
              <span className="flex items-center gap-1.5">
                <span className="h-2 w-2 rounded-full bg-cyan-400" />
                <span>scaffold-template: <strong className="text-neutral-300">.kaoruko/{selectedTemplateFile}</strong></span>
              </span>
              <span className="uppercase font-bold tracking-wider text-[7.5px] bg-[#121214] border border-[#27272a] px-1.5 py-0.5 rounded text-neutral-400">Seeded Fallback</span>
            </div>
            
            <pre className="flex-1 p-4 text-[10px] text-[#e4e4e7] overflow-y-auto max-h-[320px] font-mono leading-relaxed whitespace-pre select-all bg-black/20">
              <code>{TEMPLATE_FILES[selectedTemplateFile]}</code>
            </pre>
          </div>
        </div>
      </div>
    </div>
  );
}
