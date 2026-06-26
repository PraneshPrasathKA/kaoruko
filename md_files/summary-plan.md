# Unified Personal Digital Assistant — Comprehensive Master Plan & Architecture

This document is the absolute single source of truth for the **Personal Digital Assistant** system. It consolidates all product requirements, technical blueprints, design briefs, database schemas, integration strategies, AI workflows, difficulty analyses, and implementation roadmaps from across the workspace.

---

## 1. Product Requirements Document (PRD)

### 1.1 Purpose & Problem Statement
Users work across multiple devices (laptops, desktops, phones, tablets) and applications. Consequently, sensitive passwords and API keys are scattered, time spent on different activities is untracked, context is lost across projects, and important alerts or build failures are easily missed. 

This system centralizes a single user's digital identity, secure credentials, real-time activity tracking, device management, and continuous project monitoring with proactive, intelligent alerts into a private, unified dashboard.

### 1.2 Target Users & Principles
*   **Single-User Focused:** Designed specifically for one owner managing multiple personal and work devices. There is no multi-user or enterprise overhead.
*   **Privacy-First:** Strict data ownership. All sensitive browser history, chat conversations, and credential vaults are kept local or securely encrypted.
*   **Device-First Identity (Supabase Anonymous Auth):** No email registration or standard credentials are required to set up the system. The dashboard utilizes **Supabase Anonymous Sign-Ins** on launch to bind the session locally. Secondary personal devices pair to the same account using a pairing code.
*   **Rapid Development Configuration (Disable RLS):** Because this is a private, single-user dashboard where only your paired devices hold active keys, **Row Level Security (RLS)** is disabled on the Supabase tables to keep development speed exceptionally fast.

### 1.3 Core Goals
1.  **Device Registry:** Manage, pair, and view the live status of all your personal devices.
2.  **Encrypted Vault:** Securely store and auto-fill passwords, API keys, and configuration secrets using AES-256 encryption.
3.  **Comprehensive Auto-Tracking:** Record active websites, desktop apps, focus states, and study sessions without manual entry.
4.  **Local AI Companion (Ollama):** Chat privately with a local LLM to brainstorm, capture tasks, and automatically generate project structures.
5.  **Project Monitoring & Alerts:** Continually poll repositories, servers, APIs, and pipelines to raise real-time, grouped notifications on the dashboard when builds or services fail.
6.  **Adaptive Planner:** Schedule day/week/month/year horizons with assisted slot matching and proactive rescheduling logic during conflicts.

### 1.4 Out of Scope
*   Multi-user collaboration, team permissions, or shared workspaces.
*   Advanced enterprise analytics or complex mobile native apps (mobile companion remains simple).
*   SaaS cloud sign-ups or enterprise SSO.

---

## 2. Technical Requirements Document (TRD)

### 2.1 System Architecture Overview

```mermaid
graph TD
    subgraph "User Devices & Analytics"
        D1["Laptop (Win/macOS)"]
        D2["Samsung Phone (Android)"]
        D3["Chrome/Firefox Extensions"]
        PBI["Power BI Desktop (Analytics)"]
    end

    subgraph "Local Services"
        O["Ollama (Port 11434)"]
    end

    subgraph "External Cloud"
        G["GitHub API / Webhooks"]
        C["Cal.com (Bookings)"]
        S["External APIs / CI-CD"]
    end

    subgraph "Backend System"
        B["Node.js Backend (Express/TS)"]
        DB[(PostgreSQL Database)]
        SE["Sync Engine (Socket.io)"]
        AE["Alert & Monitoring Engine"]
    end

    D1 & D2 & D3 -->|Sync Activity & Vault| SE
    SE <--> B
    O <-->|Local Inference| B
    B <--> DB
    G & C & S -->|Poll/Webhook Data| AE
    AE --> B
    PBI -->|Direct DB Query| DB
```

### 2.2 System Components
1.  **Device Registry & Binding:** Device-first authentication. Devices generate a unique local key and link using pairing codes or QR scans.
2.  **API Layer:** REST and WebSockets (Socket.io) endpoints handling frontend actions, real-time metrics, and cross-device syncing.
3.  **Integration Adapters:** Modular connectors that normalize incoming data from GitHub, Notion, Slack, Google Calendar, and Cal.com.
4.  **Activity Collectors:** Multi-tiered agents including browser extensions (for URLs), a desktop process watcher (active app focus and execution runtimes), and a mobile companion.
5.  **Password Vault:** Client-side and server-side encryption module using AES-256 for all stored secrets and key derivation.
6.  **Project Monitor:** Polling daemon that watches connected repositories, APIs, and server health.
7.  **Alert Engine:** Processes monitor events, deduplicates errors, and routes real-time push and dashboard notifications.
8.  **Sync Engine:** Bidirectional database replication with an offline-first queue and conflict reconciliation rules.
9.  **Ollama LLM Service:** A local chatbot backend running on port `11434` for secure brainstorming, semantic search, and project synthesis.
10. **Power BI Analytical Dashboard:** An offline analytics client connecting directly to the PostgreSQL database, providing focus maps, YouTube learning statistics, and historical developer metrics.

---

## 3. Unified Database Schema (PostgreSQL)

Below is the complete database design for the system, combining all tracking, credentials, planning, alerts, and AI chat components.

```sql
-- 1. Core Identity & Devices
CREATE TABLE users (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  email varchar UNIQUE, -- User-provided principal email
  name varchar,
  created_at timestamp DEFAULT now(),
  settings jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE devices (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_name varchar NOT NULL, -- e.g., "Laptop", "Samsung S24"
  device_id varchar UNIQUE NOT NULL, -- Hardware-derived unique ID
  os varchar NOT NULL, -- Windows, macOS, Android, iOS
  tracker_version varchar,
  last_seen timestamp DEFAULT now(),
  is_active boolean DEFAULT true
);

CREATE TABLE integrations (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id),
  provider varchar NOT NULL, -- e.g., 'github', 'google', 'notion', 'calcom'
  external_account_id varchar,
  display_name varchar,
  scopes jsonb DEFAULT '[]'::jsonb,
  connected_at timestamp DEFAULT now(),
  state varchar DEFAULT 'active' -- active, disconnected, expired
);

-- 2. Projects & Learning
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  description text,
  source varchar, -- e.g., 'github', 'notion', 'ollama_extracted'
  source_id varchar,
  status varchar DEFAULT 'active', -- active, paused, completed
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE TABLE learning_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  provider varchar, -- 'youtube', 'coursera', 'manual'
  external_id varchar,
  progress numeric DEFAULT 0.0, -- 0.0 to 1.0
  time_spent_minutes int DEFAULT 0,
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp DEFAULT now()
);

-- 3. Security Vault
CREATE TABLE vault_secrets (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  type varchar NOT NULL, -- password, api_key, ssh_key, token, secret
  name varchar NOT NULL,
  encrypted_value bytea NOT NULL, -- AES-256 encrypted payload
  encrypted_key bytea NOT NULL, -- Encrypted symmetric key per device
  metadata jsonb DEFAULT '{}'::jsonb,
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE TABLE credentials (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID REFERENCES integrations(id) ON DELETE CASCADE,
  encrypted_token bytea NOT NULL,
  refresh_token bytea,
  expires_at timestamp
);

-- 4. Activity Logs & Telemetry
CREATE TABLE activity (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
  type varchar NOT NULL, -- website_visit, app_focus, calendar_event, task, note, commit
  source varchar NOT NULL, -- browser, system_tracker, mobile_app, integration
  title varchar NOT NULL,
  description text,
  url varchar,
  duration_minutes int DEFAULT 0,
  metadata jsonb DEFAULT '{}'::jsonb,
  occurred_at timestamp NOT NULL,
  created_at timestamp DEFAULT now()
);

CREATE TABLE website_visits (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  domain varchar NOT NULL,
  title varchar,
  duration_minutes int DEFAULT 0,
  visited_at timestamp NOT NULL
);

CREATE TABLE youtube_watch_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id) ON DELETE SET NULL,
  video_id varchar NOT NULL,
  title varchar,
  channel_title varchar,
  url varchar NOT NULL,
  watched_at timestamp NOT NULL,
  watch_duration_seconds int DEFAULT 0,
  video_duration_seconds int,
  percent_watched numeric,
  source varchar DEFAULT 'youtube',
  notes text,
  created_at timestamp DEFAULT now()
);

CREATE TABLE app_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  app_name varchar NOT NULL,
  window_title varchar,
  duration_minutes int DEFAULT 0,
  started_at timestamp NOT NULL
);

-- 5. Synchronization Telemetry
CREATE TABLE sync_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  sync_type varchar NOT NULL, -- full, incremental, activity
  status varchar DEFAULT 'pending', -- pending, running, complete, failed
  rows_synced int DEFAULT 0,
  synced_at timestamp DEFAULT now()
);

CREATE TABLE sync_jobs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID REFERENCES integrations(id) ON DELETE CASCADE,
  status varchar DEFAULT 'pending',
  last_run timestamp,
  error text,
  metrics jsonb DEFAULT '{}'::jsonb
);

-- 6. Planner, Scheduler & Availability
CREATE TABLE plans (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title varchar NOT NULL,
  horizon varchar NOT NULL, -- day, week, month, year
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now(),
  metadata jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE plan_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_id UUID REFERENCES plans(id) ON DELETE CASCADE,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  title varchar NOT NULL,
  estimated_minutes int DEFAULT 30,
  priority int DEFAULT 3, -- 1 (High) to 5 (Low)
  deadline timestamp,
  recurrence jsonb, -- e.g., {"freq": "daily", "interval": 1}
  status varchar DEFAULT 'planned' -- planned, scheduled, completed, cancelled
);

CREATE TABLE time_blocks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_item_id UUID REFERENCES plan_items(id) ON DELETE CASCADE,
  start_at timestamp NOT NULL,
  end_at timestamp NOT NULL,
  source varchar DEFAULT 'manual', -- calendar, manual
  created_by varchar DEFAULT 'user' -- user, system
);

CREATE TABLE reschedule_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  plan_item_id UUID REFERENCES plan_items(id) ON DELETE CASCADE,
  trigger varchar NOT NULL, -- user, calendar_conflict, urgent_item
  previous_block jsonb,
  proposed_block jsonb,
  created_at timestamp DEFAULT now(),
  accepted boolean DEFAULT NULL
);

CREATE TABLE availability (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  day_of_week smallint, -- 0 (Sunday) to 6 (Saturday)
  start_time time,
  end_time time,
  timezone varchar DEFAULT 'UTC'
);

-- 7. Real-Time Project Monitoring & Alerts
CREATE TABLE monitored_projects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  integration_id UUID REFERENCES integrations(id) ON DELETE CASCADE,
  project_name varchar NOT NULL,
  project_url varchar,
  monitor_status varchar DEFAULT 'active', -- active, paused, failed
  check_interval_minutes int DEFAULT 5,
  last_checked timestamp,
  created_at timestamp DEFAULT now()
);

CREATE TABLE alerts (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  monitored_project_id UUID REFERENCES monitored_projects(id) ON DELETE CASCADE,
  alert_type varchar NOT NULL, -- build_failure, deployment_error, crash, uptime, custom
  severity varchar DEFAULT 'high', -- critical, high, medium, low
  title varchar NOT NULL,
  description text NOT NULL,
  error_logs text,
  stack_trace text,
  affected_service varchar,
  resolution_suggestions text,
  status varchar DEFAULT 'new', -- new, acknowledged, resolved, dismissed
  created_at timestamp DEFAULT now(),
  resolved_at timestamp,
  metadata jsonb DEFAULT '{}'::jsonb
);

CREATE TABLE alert_notifications (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  alert_id UUID REFERENCES alerts(id) ON DELETE CASCADE,
  device_id UUID REFERENCES devices(id) ON DELETE CASCADE,
  notification_type varchar NOT NULL, -- push, dashboard, email, slack
  sent_at timestamp DEFAULT now(),
  delivered_at timestamp,
  read_at timestamp
);

-- 8. Client Bookings
CREATE TABLE bookings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  external_id varchar NOT NULL UNIQUE, -- Cal.com / Calendly booking UID
  provider varchar DEFAULT 'calcom', -- 'calcom', 'calendly'
  client_name varchar NOT NULL,
  client_email varchar NOT NULL,
  meeting_type varchar,
  start_time timestamp NOT NULL,
  end_time timestamp NOT NULL,
  duration_minutes int DEFAULT 30,
  status varchar DEFAULT 'confirmed', -- pending, confirmed, completed, cancelled
  notes text,
  payment_status varchar, -- pending, paid, refunded
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

-- 9. Local Ollama Chat & Ideas
CREATE TABLE chats (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  title varchar NOT NULL, -- Auto-generated summarization
  model varchar DEFAULT 'mistral',
  created_at timestamp DEFAULT now(),
  updated_at timestamp DEFAULT now()
);

CREATE TABLE chat_messages (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
  role varchar NOT NULL, -- 'user' or 'assistant'
  content text NOT NULL,
  tokens_used int,
  created_at timestamp DEFAULT now()
);

CREATE TABLE extracted_ideas (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID REFERENCES chats(id) ON DELETE SET NULL,
  project_id UUID REFERENCES projects(id) ON DELETE SET NULL,
  title varchar NOT NULL,
  type varchar DEFAULT 'project', -- project, feature, research, task
  goals text[] DEFAULT '{}'::text[],
  tasks text[] DEFAULT '{}'::text[],
  timeline varchar,
  risks text[] DEFAULT '{}'::text[],
  confidence numeric, -- 0.0 to 1.0
  created_at timestamp DEFAULT now()
);

CREATE TABLE chat_embeddings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  chat_id UUID REFERENCES chats(id) ON DELETE CASCADE,
  embedding vector(384), -- PGVector 384-dimension (e.g., all-MiniLM-L6-v2)
  created_at timestamp DEFAULT now()
);

-- 10. Automated Work Tracker (Consolidated)
CREATE TABLE work_items (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  type varchar NOT NULL, -- 'commit', 'file_saved', 'chat', 'antigravity_edit', 'test_passed'
  title varchar NOT NULL,
  description text,
  project varchar, -- Auto-detected from directory / repository folder
  source varchar NOT NULL, -- 'github', 'vscode', 'ollama', 'antigravity-ide', 'system'
  external_id varchar, -- e.g., GitHub commit SHA
  external_url varchar,
  duration_minutes int DEFAULT 0,
  status varchar DEFAULT 'completed', -- in_progress, completed, failed
  timestamp timestamp NOT NULL,
  created_at timestamp DEFAULT now()
);

CREATE TABLE work_sessions (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  start_time timestamp NOT NULL,
  end_time timestamp NOT NULL,
  project varchar,
  activity_type varchar DEFAULT 'coding', -- coding, reviewing, learning, planning
  duration_minutes int DEFAULT 0,
  items_count int DEFAULT 0,
  total_lines_changed int DEFAULT 0,
  commits_made int DEFAULT 0,
  files_modified int DEFAULT 0,
  auto_detected boolean DEFAULT true
);

CREATE TABLE work_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  date date NOT NULL,
  total_hours decimal(5,2) DEFAULT 0.00,
  commits int DEFAULT 0,
  prs_created int DEFAULT 0,
  prs_reviewed int DEFAULT 0,
  chats int DEFAULT 0,
  ideas_captured int DEFAULT 0,
  antigravity_files_modified int DEFAULT 0,
  most_active_project varchar,
  UNIQUE(user_id, date)
);

CREATE TABLE github_work_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  repo_name varchar NOT NULL,
  commit_sha varchar UNIQUE NOT NULL,
  commit_message text,
  commit_url text,
  committed_at timestamp NOT NULL,
  created_at timestamp DEFAULT now()
);

CREATE TABLE github_daily_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID REFERENCES users(id) ON DELETE CASCADE,
  day date NOT NULL,
  total_commits int DEFAULT 0,
  repos_count int DEFAULT 0,
  commit_list jsonb DEFAULT '[]'::jsonb,
  first_commit_at timestamp,
  last_commit_at timestamp,
  created_at timestamp DEFAULT now(),
  UNIQUE(user_id, day)
);
```

---

## 4. Integration Methods & Data Collection Strategies

Here are the precise data collection tactics for the 6 primary target integrations:

| Platform | Extraction Method | Real-time Ability | Complexity | Data Points Gathered |
| :--- | :--- | :--- | :--- | :--- |
| **Gmail** | Google Gmail API (OAuth 2.0) | High (~5 min lag) | Medium | Senders, subject lines, timestamps, attachments, read/reply time gaps |
| **YouTube** | Browser extension player event hooks + YouTube API v3 | Immediate (via extension) | Low-Med | Videos watched, channel, percent watched, total learning time |
| **Instagram** | Browser extension (scrape instagram.com) + phone Usage Access | Session-based | High | Visits to instagram.com, app focus duration on Samsung mobile |
| **WhatsApp** | Background Process Watcher (WhatsApp.exe) + Chrome Extension | Session-based | Very High | WhatsApp Web runtime, desktop app runtime (duration only, no text content) |
| **Chrome / Firefox** | Custom browser extension (Manifest v3) | Immediate | Low | Visited URLs, tab focus events, page titles, active browsing time |
| **Steam & Games** | Steam Web API + Windows task process listener | Real-time | Very High | Steam game playtime, Epic Games launch status, active .exe detection |

### 4.1 Samsung Mobile Integration
1.  **Android Companion App:** A background companion app handles Android telemetry.
2.  **Android Usage Access API:** Grants permission to poll active foreground application sessions.
3.  **Notification Listener Service:** Inspects system notification triggers to forward crucial client communication updates.
4.  **Health Tracking:** Integrates with Samsung Health or Google Fit (via Google Fit API) to display active physical steps or sleep blocks.

### 4.2 ChatGPT / Notion Chat Import
Direct ChatGPT history fetching is limited. We use a **Manual Share / Paste** workflow:
*   A pasting canvas accepts transcript chunks.
*   The system parses formatting, detects distinct project ideas, and links the source conversation.
*   Once saved, it automatically populates the `extracted_ideas` table and outputs structure files to the project folder.

---

## 5. Ollama Local LLM & Idea-to-Project Flow

The system runs completely offline for AI features, keeping your business ideas private.

### 5.1 Model Recommendations
*   **Mistral 7B (Recommended):** The ideal speed/quality balance. Run `ollama pull mistral`.
*   **Llama 2 / 3 (8B):** High conversational quality; ideal if you have a discrete GPU.
*   **Orca 2 (7B):** Superior logical parsing for deep project structured mapping.

### 5.2 Ollama Local Dev Bridge (Supabase Enabled)

Since we are using Supabase, we do not need to build a custom Express chat server. Instead, a lightweight **Local Dev Bridge** runs as a background process on your machine, listening to Supabase Chat database inserts in real-time, prompting local Ollama, and saving the results back to Supabase:

```typescript
import { createClient } from '@supabase/supabase-js';
import fetch from 'node-fetch';
import * as fs from 'fs';
import * as path from 'path';

const supabase = createClient(process.env.SUPABASE_URL!, process.env.SUPABASE_ANON_KEY!);

// Listen for new messages inserted by the React frontend
supabase
  .channel('chat-channel')
  .on('postgres_changes', { event: 'INSERT', schema: 'public', table: 'chat_messages', filter: 'role=eq.user' }, async (payload) => {
    const newMessage = payload.new;
    console.log('New user message heard in real-time:', newMessage.content);

    // 1. Fetch conversation history
    const { data: history } = await supabase
      .from('chat_messages')
      .select('role, content')
      .eq('chat_id', newMessage.chat_id)
      .order('created_at', { ascending: true });

    const formattedHistory = history?.map(m => `${m.role}: ${m.content}`).join('\n') || '';

    // 2. Prompt local Ollama
    const assistantResponse = await promptOllama(newMessage.content);

    // 3. Write assistant reply back to Supabase
    await supabase.from('chat_messages').insert({
      chat_id: newMessage.chat_id,
      role: 'assistant',
      content: assistantResponse
    });

    // 4. Run auto project idea extraction
    await runIdeaExtraction(formattedHistory + `\nuser: ${newMessage.content}\nassistant: ${assistantResponse}`);
  })
  .subscribe();

async function promptOllama(promptText: string): Promise<string> {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ model: 'mistral', prompt: promptText, stream: false }),
  });
  const data = await response.json();
  return data.response;
}

async function runIdeaExtraction(fullChatText: string) {
  const prompt = `
    Analyze this conversation history and extract a project idea if present.
    Return JSON only: { "isIdea": true, "title": "...", "goals": [], "tasks": [], "timeline": "..." }
    If not an idea, return { "isIdea": false }.
    
    Conversation:
    ${fullChatText}
  `;
  const extractText = await promptOllama(prompt);
  try {
    const parsed = JSON.parse(extractText);
    if (parsed.isIdea) {
      // Create project in Supabase
      const { data: project } = await supabase.from('projects').insert({
        title: parsed.title,
        description: parsed.goals.join(', '),
        source: 'ollama_extracted'
      }).select().single();

      await supabase.from('extracted_ideas').insert({
        title: parsed.title,
        project_id: project.id,
        goals: parsed.goals,
        tasks: parsed.tasks,
        timeline: parsed.timeline
      });

      // Scaffold local workspace files
      scaffoldWorkspaceFiles(parsed);
    }
  } catch (e) {
    console.error('Error parsing extraction:', e);
  }
}

function scaffoldWorkspaceFiles(parsed: any) {
  const projPath = path.join('C:\\Project', parsed.title.replace(/\s+/g, '-').toLowerCase());
  if (!fs.existsSync(projPath)) fs.mkdirSync(projPath, { recursive: true });

  fs.writeFileSync(path.join(projPath, 'project.md'), `# ${parsed.title}\n\n## Goals\n- ${parsed.goals.join('\n- ')}`);
  fs.writeFileSync(path.join(projPath, 'workflow.md'), `# Tasks\n- ${parsed.tasks.join('\n- ')}`);
  console.log(`Scaffolded workspace folder for project: ${parsed.title}`);
}
```

---

## 6. Automatic Work Tracking System

We capture work telemetry directly from your environment:

### 6.1 IDE & Project Folder Watcher (C:\Project)
A lightweight Node.js background worker watches the root directory `C:\Project` using `chokidar` to record active development changes:

```typescript
import { watch } from 'chokidar';
import * as path from 'path';
import * as fs from 'fs';

const WATCH_PATH = 'C:\\Project';

watch(WATCH_PATH, {
  ignored: /(^|[\/\\])\.|node_modules|\.git|dist|build/,
  persistent: true,
  awaitWriteFinish: { stabilityThreshold: 150, pollInterval: 100 }
}).on('change', (filePath) => {
  const file = path.basename(filePath);
  const ext = path.extname(filePath);
  const project = filePath.split(path.sep)[2] || 'general';

  // Estimate line updates
  let lines = 0;
  try {
    lines = fs.readFileSync(filePath, 'utf-8').split('\n').length;
  } catch (e) {}

  // Log as work_item
  logWorkItem({
    type: 'antigravity_edit',
    title: `Edited ${file}`,
    description: `File containing ${lines} lines saved.`,
    project: project,
    source: 'antigravity-ide',
    duration_minutes: 2,
    timestamp: new Date()
  });
});

async function logWorkItem(item: any) {
  // Database INSERT into work_items
  console.log('Logging tracked work:', item);
}
```

### 6.2 Work Item Scoring Logic
Not all activities indicate equal effort. The scoring logic balances logging statistics:

```typescript
function scoreActivityEffort(item: any): number {
  let multiplier = 1.0;
  
  if (item.lines_changed > 150) multiplier *= 1.4;
  if (item.lines_changed > 600) multiplier *= 2.0;

  // Reduce weight for standard configuration metadata
  if (item.title.includes('package.json') || item.title.includes('yarn.lock') || item.title.includes('.env')) {
    multiplier *= 0.4;
  }
  // Standard development source codes receive high priorities
  if (item.title.endsWith('.ts') || item.title.endsWith('.py') || item.title.endsWith('.rs')) {
    multiplier *= 1.3;
  }

  return multiplier;
}
```

---

## 7. Meeting/Booking Calendar Integration Guide (Cal.com)

We use **Cal.com** to track scheduling. Below is the integration blueprint.

### 7.1 Embed UI Widget
Add the interactive embed widget directly into the dashboard interface:

```javascript
import { useEffect } from 'react';

export function CalComWidget() {
  useEffect(() => {
    (function (C, A, L) {
      let p = function (ar, c) { ar.q.push(c); };
      let d = C.document; C.Cal = C.Cal || function () {
        let cal = C.Cal; let ar = arguments;
        if (!cal.loaded) { cal.q = []; cal.loaded = true; }
        if (ar[0] === "init") { cal.o = ar[1]; } else { p(cal, ar); }
      };
    })(window, host, "init");
    
    window.Cal("init", { origin: "https://cal.com" });
    window.Cal("ui", { styles: { branding: { brandColor: "#000000" } } });
  }, []);

  return (
    <iframe
      src="https://cal.com/your-username"
      style={{ width: "100%", height: "550px", border: "none", borderRadius: "12px" }}
      title="Cal.com Booking Scheduler"
    />
  );
}
```

### 7.2 Cal.com Webhook Processor (Express Backend)

```typescript
import { Request, Response } from 'express';

export async function handleCalComWebhook(req: Request, res: Response) {
  const event = req.body;

  if (event.triggerEvent === 'BOOKING_CREATED') {
    const data = event.payload;

    // Insert into bookings table
    await db.query(
      `INSERT INTO bookings (external_id, client_name, client_email, meeting_type, start_time, end_time, duration_minutes, notes)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8)
       ON CONFLICT (external_id) DO NOTHING`,
      [
        data.uid,
        data.attendees[0].name,
        data.attendees[0].email,
        data.title,
        data.startTime,
        data.endTime,
        data.length,
        data.description
      ]
    );

    // Dispatch system alert
    createAlertNotification({
      title: `Booking Confirmed: ${data.attendees[0].name}`,
      description: `Scheduled for ${new Date(data.startTime).toLocaleString()}`
    });
  }

  res.status(200).json({ received: true });
}
```

---

## 8. Core Workflows

### 8.1 Onboarding & Setup Workflow
1.  **Initial Boot:** System launches and displays a device pairing token.
2.  **Agent Deploy:** User installs the Chrome browser extension and runs the system telemetry service.
3.  **Account Bindings:** User configures credential vault secrets (GitHub API, Cal.com API, Google tokens).
4.  **Local Ollama Server Startup:** Installs Ollama locally, downloads the Mistral model, and verifies the localhost port mapping.

### 8.2 Project Alert Lifecycle
```
[Pipeline Error / Commit Failure] ──> [Monitor Poller Logs Event] 
                                                    │
                                                    ▼
                                      [Alert Engine Groups & Deduplicates]
                                                    │
                                                    ▼
                                    [Saves to 'alerts' & Dispatches Webhooks]
                                                    │
                                                    ▼
                                      [Live WebSocket Banner on UI]
                                        + App Push Notification
```

---

## 9. Technical Difficulties, Risks & Mitigations

### 9.1 Sync Engine & Database Scaling
*   **Risk:** High write volumes from system telemetry and Chrome trackers (1,000+ entries daily) can cause query lag.
*   **Mitigation:** 
    *   Pre-aggregate raw activity metrics in memory before batch-writing to PostgreSQL.
    *   Establish composite database indexes on key fields: `(device_id, occurred_at)`.
    *   Implement date-based partitioning to keep recent data responsive.

### 9.2 Rate Limits & Outages
*   **Risk:** Rapid polling can trigger Gmail/Google API rate-limiting blocks.
*   **Mitigation:** Implement exponential backoff parameters. When API quotas decrease, automatically reduce polling frequencies (e.g., from every 5 minutes to once every 25 minutes).

### 9.3 System Security
*   **Risk:** Credential exposure if the device is compromised.
*   **Mitigation:** Derive AES-256 vault symmetric keys using **Argon2** password hashing. The database holds only salted and encrypted structures.

---

## 10. MVP Implementation Roadmap (Supabase-Centric)

### Phase 1 — Core Infrastructure (Weeks 1-2)
*   Create a Supabase project and execute the PostgreSQL DDL schema scripts directly in the Supabase SQL editor.
*   Enable Realtime on high-priority tables (`activity`, `alerts`, `bookings`, `chats`).
*   Deploy client-side AES-256 encryption helper libraries inside the React SPA workspace.
*   Set up Supabase authentication and device binding structures.

### Phase 2 — Telemetry & AI Local Bridge (Weeks 3-4)
*   Scaffold the browser tracking extension (Chrome Manifest v3).
*   Create the lightweight local TS watcher script using `chokidar` to capture file saves under `C:\Project` and push them directly to Supabase.
*   Develop the local Ollama chat bridge listening to Supabase message inserts and writing back extracted ideas.

### Phase 3 — Dashboards & Polishing (Weeks 5-6)
*   Embed the interactive Cal.com booking client in the React dashboard.
*   Hook up the background Git alert poller.
*   Connect Power BI Desktop to the Supabase cloud instance.
*   Apply the glassmorphic dark-mode visual system across the React SPA workspace console.

---

## 11. Minimal Safe Path: GitHub-Only Work Tracker

If you prefer to start with a lightweight setup that bypasses complex desktop background processes, you can run the system using **GitHub as the single source of truth**. This captures work from any editor (VS Code, Vim, Antigravity IDE) since all changes are eventually committed to Git.

### 11.1 Directory Strategy
1.  Organize and maintain all active repositories under the root path `C:\Project`.
2.  Enable the automated commit and polling scripts via your system's scheduler.

### 11.2 The Auto-Commit Script (`scripts/daily-auto-commit.ps1`)
This script recursively scans directories under `C:\Project`, staging and pushing all local updates automatically at the end of the day:

```powershell
param(
    [string]$RootPath = "C:\Project",
    [string]$CommitPrefix = "daily",
    [switch]$Recurse
)

$ErrorActionPreference = "Stop"

function Get-RepoFolders {
    param([string]$BasePath, [switch]$ScanRecursively)
    if (-not (Test-Path $BasePath)) { throw "Root path not found: $BasePath" }

    $dirs = $ScanRecursively ? (Get-ChildItem -Path $BasePath -Directory -Recurse -Force) : (Get-ChildItem -Path $BasePath -Directory -Force)
    $repos = @()
    foreach ($d in $dirs) {
        if (Test-Path (Join-Path $d.FullName ".git")) { $repos += $d.FullName }
    }
    return $repos | Sort-Object -Unique
}

$today = Get-Date -Format "yyyy-MM-dd"
$repos = Get-RepoFolders -BasePath $RootPath -ScanRecursively:$Recurse

foreach ($repo in $repos) {
    try {
        $status = git -C $repo status --porcelain
        if (-not $status) { continue }

        git -C $repo add -A
        git -C $repo commit -m "$CommitPrefix: $today" | Out-Null
        $branch = (git -C $repo rev-parse --abbrev-ref HEAD).Trim()
        git -C $repo push origin $branch | Out-Null
        Write-Host "Auto-committed: $repo -> $branch"
    } catch {
        Write-Warning "Failed syncing repository: $repo. Error: $_"
    }
}
```

### 11.3 Polling & Summary Script (`scripts/github-daily-summary.ps1`)
Fetches all recent Git updates via the GitHub API to generate your daily activity summary:

```powershell
param(
    [Parameter(Mandatory = $true)]
    [string]$GitHubUsername,
    [string]$Date = (Get-Date -Format "yyyy-MM-dd"),
    [string]$Token = $env:GITHUB_TOKEN
)

$ErrorActionPreference = "Stop"
if (-not $Token) { throw "GITHUB_TOKEN environment variable not set." }

$headers = @{
    Authorization = "Bearer $Token"
    Accept = "application/vnd.github+json"
    "X-GitHub-Api-Version" = "2022-11-28"
}

$query = "author:$GitHubUsername committer-date:>=$Date"
$encodedQuery = [System.Uri]::EscapeDataString($query)
$url = "https://api.github.com/search/commits?q=$encodedQuery&per_page=100"

$response = Invoke-RestMethod -Method Get -Uri $url -Headers $headers

if (-not $response.items) {
    Write-Host "No commits found on or after $Date"
    exit 0
}

$rows = foreach ($item in $response.items) {
    [PSCustomObject]@{
        Repo = $item.repository.full_name
        Sha = $item.sha.Substring(0, 7)
        Message = ($item.commit.message -split "`n")[0]
        Time = $item.commit.author.date
    }
}

Write-Host "=== Daily Git Contributions ==="
$rows | Sort-Object Time | Format-Table -AutoSize
```

### 11.4 Setup Task Scheduler

Run the following commands in an elevated PowerShell prompt to automate the commit and summary workflows:

```powershell
# Create task: Auto-commit all repos under C:\Project daily at 21:00 (9:00 PM)
schtasks /Create /SC DAILY /TN "DailyGitCommit" /TR "powershell.exe -ExecutionPolicy Bypass -File \"C:\Project\personal agent\scripts\daily-auto-commit.ps1\" -RootPath \"C:\Project\" -CommitPrefix \"daily\"" /ST 21:00 /F

# Create task: Poll GitHub activity summary every 45 minutes from 06:15 AM to 11:15 PM daily
schtasks /Create /SC MINUTE /MO 45 /TN "GitHubSummaryPoll" /TR "powershell.exe -ExecutionPolicy Bypass -File \"C:\Project\personal agent\scripts\github-daily-summary.ps1\" -GitHubUsername \"YOUR_USERNAME\"" /ST 06:15 /F
```
