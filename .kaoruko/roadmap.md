# Roadmap: personal agent

Detailed milestones, phase breakdowns, and engineering timeline boundaries.

---

## 🗺️ High-Level Development Phases

```
   2026-06-01           2026-06-15          2026-07-15          2026-08-15          2026-09-15          2026-09-30
┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐ ┌───────────────────┐
│     PHASE 1       │ │     PHASE 2       │ │     PHASE 3       │ │     PHASE 4       │ │     PHASE 5       │ │     PHASE 6       │
│  Console & DB     │ │  Calendar Sync    │ │ Webhook Intake &  │ │ Chrome Telemetry  │ │ Reschedule Solver │ │ Email & Voice     │
│   (COMPLETED)     │ │   & Daemon Base   │ │  Ollama Bridge   │ │  & Skill Engine   │ │   & Phone Sync    │ │    Upgrades       │
└───────────────────┘ └───────────────────┘ └───────────────────┘ └───────────────────┘ └───────────────────┘ └───────────────────┘
```

---

## 📅 Detailed Milestones & Timeline Boundaries

### 🟢 Phase 1: Core Framework & Interactive Console
*   **Target Horizon**: June 1, 2026
*   **Status**: **100% Completed**
*   **Deliverables**:
    *   [x] **Scaffold Next.js Console Workspace**: Initialize React hooks and localized typography files in `frontend/`.
    *   [x] **Real-time Supabase Database Sync**: Connect Next.js states directly toSupabase cloud database project `jayyuckacqjrlzmtiluh`.
    *   [x] **Premium SVG Visualization Cards**: Design curving area charts for focus metrics, active software allocations, and week-over-week density heatmaps.
    *   [x] **Secure Credentials drawer**: Create API storage modal supporting searches, toggle masks (`••••••`), and copies.
    *   [x] **Interactive Simulators**: Add interactive "+ Edit" and "+ Commit" triggers on-screen to mock and verify telemetry updates.

### 🟡 Phase 2: Calendar Integration & Local Daemon Base
*   **Target Horizon**: June 15, 2026
*   **Status**: **In Progress**
*   **Deliverables**:
    *   [x] **Google Calendar Syncer API**: Construct GET, POST, PATCH, and DELETE syncing endpoints in `frontend/src/app/api/calendar/sync/route.ts` powered by Google OAuth managers.
    *   [x] **Calendar Event Slot Mapper**: Build filters mapping custom Cal events to timetable slots, tracking `horizon` (day/week/month/year) and `project` tags.
    *   [/] **Scaffold Local Agent Daemon**: Build the directory skeleton for `local-agent/` with TypeScript compiler setups.
    *   [ ] **Chokidar Workspace File Watcher**: Program files activity tracking to capture save and modification events in `C:\Project`.
    *   [ ] **Windows Process Tracker**: Implement foreground process watcher executing `tasklist` checks for `Antigravity.exe` or `Code.exe`.

### ⚪ Phase 3: Webhook Intake & Ollama Chat Bridge
*   **Target Horizon**: July 15, 2026
*   **Status**: **Upcoming**
*   **Deliverables**:
    *   [ ] **Express Intake Server**: Bind Express services to local port `3001` with endpoint routing schemas.
    *   [ ] **Cal.com Event Webhook**: Connect `/api/webhooks/cal` to catch external booking notifications and auto-reschedule active calendar timelines.
    *   [ ] **Supabase-to-Ollama Chat Gateway**: Hook background websockets to Supabase to run local model `Qwen 2.5 (3B)` offline.
    *   [ ] **Directory Scaffolding Module**: Setup LLM extraction nodes to automatically scaffold workspace folders (`project.md`, `prd.md`, `workflow.md`) on new project detections.

### ⚪ Phase 4: Chrome Telemetry & Skill Analytics Engine
*   **Target Horizon**: August 15, 2026
*   **Status**: **Upcoming**
*   **Deliverables**:
    *   [ ] **Chrome Manifest v3 Extension**: Create URL tracker extension reporting active tab domains and YouTube video play statuses to the intake server.
    *   [ ] **Skill Map Progression Engine**: Formulate algorithm mapping developer achievements (lines saved, commits made, tutorials completed) to tech skill matrices.
    *   [ ] **AI Tech Gap Advisor**: Add Ollama recommendation blocks checking workspace blueprints and proposing courses of study for new tech gaps.

### ⚪ Phase 5: Rescheduling Solver & Phone Sync
*   **Target Horizon**: September 15, 2026
*   **Status**: **Upcoming**
*   **Deliverables**:
    *   [ ] **Timetable Availability Solver**: Develop a constraint satisfaction algorithm that detects blocked schedules and failed build states to dynamically adjust planning schedules.
    *   [ ] **Samsung Android Sync Engine**: Secure local network connections to receive real-time call and app tracking notifications from Android.
    *   [ ] **Gmail Urgent Message Watcher**: Setup low-latency inbox pollers to pop high-priority banner notifications for immediate developer review.

### ⚪ Phase 6: Long-term Autopilot Extensions
*   **Target Horizon**: September 30, 2026 & Beyond
*   **Status**: **Long-Term Backlog**
*   **Deliverables**:
    *   [ ] **AI Reply Automation**: Auto-draft custom email or messaging replies inside target apps based on history logs.
    *   [ ] **Voice Companion Core**: Implement local STT (Speech-to-Text) and TTS (Text-to-Speech) modules for hands-free workflow brainstorming.
    *   [ ] **Personality Cores**: Support direct coordinator or creative coach chat mode matrices.