# Project Profile: personal agent

AI operational telemetry, cognitive pipelines, and architectural intelligence orchestrator for **Kaoruko**.

---

## 🎯 Project Overview & Core Vision
Kaoruko is a private, unified, zero-dependency digital personal assistant designed to run locally and synchronize with secure cloud servers. It aggregates, monitors, and optimizes developer workflows across multiple vector tracks:

1. **Work Monitoring**: Automated telemetry that observes local file updates in `C:\Project` (using Chokidar) and records daily Git commits.
2. **Gmail Watcher**: Monitored inbox pooling to dispatch instantaneous alerts for high-priority client messages.
3. **Phone & Mobile Sync**: Deeply integrated Samsung Android device notifications and call alerts logged in real-time.
4. **Adaptive Timetable & Planner**: An availability scheduler powered by a local constraint solver that dynamically rearranges hours, shifts slots, and proposes adjustments when tests fail, task blockers arise, or urgent calls arrive.
5. **Chat Structurer & Scaffolder**: Interactive Ollama chat integration that captures conversations, isolates structures, and generates workspace documents (`project.md`, `prd.md`, `workflow.md`) automatically.

---

## 🏗️ Architectural Architecture

```
                    ┌───────────────────────────────┐
                    │       SUPABASE POSTGRES       │
                    │   (jayyuckacqjrlzmtiluh)      │
                    └───────────────▲───────────────┘
                                    │
           ┌────────────────────────┴────────────────────────┐
           │ Real-Time Sync                                  │ WebSocket Sync
┌──────────▼────────────────────┐                 ┌──────────▼────────────────────┐
│      NEXT.JS DASHBOARD        │                 │  LOCAL AGENT DAEMON (Node)    │
│  (Port 3000 / frontend)       │                 │  (Port 3001 / local-agent)    │
├───────────────────────────────┤                 ├───────────────────────────────┤
│ • 11-Section Console UI       │                 │ • Chokidar File Watcher       │
│ • Secure Credentials Vault    │                 │ • Process Monitor (tasklist)  │
│ • Premium SVG Analytics       │                 │ • Express intake REST server  │
│ • Google Calendar API Sync    │                 │ • Ollama WebSocket Bridge     │
└───────────────▲───────────────┘                 └───────────────▲───────────────┘
                │                                                 │ Local Host
                ▼                                                 ▼
┌───────────────────────────────┐                 ┌───────────────────────────────┐
│     GOOGLE CALENDAR API       │                 │    OLLAMA LOCAL (Qwen 2.5)    │
│ (OAuth / Bi-directional Sync) │                 │     (Port 11434 Offline)      │
└───────────────────────────────┘                 └───────────────────────────────┘
                                                                  ▲
                                                                  │ Local Endpoints
                                                  ┌───────────────┴───────────────┐
                                                  │ CHROME MV3 TELEMETRY EXTENSION│
                                                  │ • Browser URL Activity Logs   │
                                                  │ • YouTube Course Watch stats  │
                                                  └───────────────────────────────┘
```

---

## 🏃 Sprints Plan

### 🚀 Sprint 1: Core Dashboard & DB Config (100% Completed)
- [x] **Initialize .kaoruko Tracker Framework**: Scaffold configuration containers and track offline parameters.
- [x] **Bootsrap Next.js Operational Console**: Develop the gorgeous, premium, highly interactive dashboard with responsive styling.
- [x] **Supabase Database Cloud Sync**: Wire live PostgreSQL schemas to Next.js hooks for instant real-time synchronization.
- [x] **Offline-Safe Fast Compilation**: Download and localize all required styling and fonts to support instant startup under one second.
- [x] **Interactive Telemetry Simulators**: Develop simulated file edit and git commit action triggers that push to the SUPABASE real-time database.
- [x] **Secure Credentials Vault**: Create encrypted keys drawer featuring searchable filters, clipboard copies, and text toggles.

### 📅 Sprint 2: Google Calendar Integration & Background Daemon (Active Sprint)
- [x] **Bi-directional Google Calendar Syncing API**: Implement GET, POST, PATCH, and DELETE endpoints inside `frontend/src/app/api/calendar/sync/route.ts` communicating through `getValidAccessToken()`.
- [x] **Event Slot Mapper**: Configure timetable slots to map naturally to Google Calendar event descriptions, parsing horizon parameters (`day`, `week`, `month`, `year`) and projects.
- [/] **Scaffold Local Agent Daemon Core**: Create TypeScript-enabled local daemon directory skeleton in `local-agent/` with package manager files.
- [ ] **Chokidar Workspace File Watcher**: Program file activity listeners scanning `C:\Project` to log developer commits, saves, and additions.
- [ ] **Windows Process Tracker Loop**: Deploy a background loop mapping active foreground runtimes (`Antigravity.exe` or `Code.exe`) through `tasklist` polling.

### 🔌 Sprint 3: Intake Webhooks & Ollama Bridge (Upcoming Sprint)
- [ ] **Express Telemetry Intake Server**: Bind Express services to local port `3001` handling incoming webhooks.
- [ ] **Cal.com Intake Handler**: Add `/api/webhooks/cal` listening for bookings payloads to sync schedules instantly.
- [ ] **Ollama Chat & Scaffolding Bridge**: Establish local websocket trackers on the Supabase chat database to pipe requests through offline Ollama `Qwen 2.5 (3B)`.
- [ ] **Idea Scaffolder Node**: Tune prompt structures to capture project blueprints from developer-assistant interactions and auto-scaffold new directories with `project.md`, `prd.md`, and `workflow.md`.

### 📊 Sprint 4: Telemetry Extension & Emerging Advisor (Upcoming Sprint)
- [ ] **Chrome Telemetry Extension**: Assemble a Manifest v3 Chrome extension reporting web navigation events to `/api/activities/browse`.
- [ ] **YouTube Progress Logger**: Read play durations and videoIds from tech course videos to gauge active study.
- [ ] **Skill Map Progression Engine**: Formulaic scoring module summing lines written, commits, and watch percentages into quantitative expertise profiles.
- [ ] **Emerging Tech AI Advisor**: Generate structured prompts comparing local workspace specs to current learning trajectories and outline emerging research recommendations.

### 🤖 Sprint 5: Adaptive Scheduler & Priority Integration (Upcoming Sprint)
- [ ] **Timetable Adaptive Rescheduling Solver**: Write constraint satisfaction algorithms adjusting planned events in response to service alerts, pipeline crashes, or urgent milestones.
- [ ] **Samsung Android Sync Receiver**: Set up endpoints capturing Android notification streams.
- [ ] **Gmail High-Priority Inbox Watcher**: Write secure inbox pollers checking for urgent client messages and launching real-time collapsible alerts in the Next.js header banner.

---

## 🔒 Telemetry Sandboxing & Path Constraints
- **Isolation Scope**: File system reads and writes must strictly occur inside the specified directory tree under `C:\Project\personal agent\.kaoruko\` or the respective subfolders.
- **Read-Only Observation Rules**: Development scripts only monitor user workflows. Automatic source refactoring can only be run under direct, explicit developer triggers.