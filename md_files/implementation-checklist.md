# Unified Personal Digital Assistant — Step-by-Step Implementation Todo

This checklist outlines the implementation plan, broken down by phases. Each phase contains actionable items to help you build the hybrid system systematically.

---

## 📅 Phase 1: Supabase & Core Infrastructure (Weeks 1-2)
*Goals: Deploy the relational database schema to Supabase, install client SDKs, and implement local key encryption.*

- [ ] **1.1 Supabase Schema Setup**
  - [ ] Spin up a new Supabase cloud PostgreSQL instance.
  - [ ] Go to the **Database -> Extensions** page and enable `pgvector` for semantic search.
  - [ ] Execute all unified schema DDL scripts (from [summary-plan.md](file:///c:/Project/personal%20agent/md_files/summary-plan.md)) directly in the Supabase **SQL Editor**.
  - [ ] **(1-Week Sprint Shortcut):** Go to the **Database -> Policies** page and disable **Row Level Security (RLS)** on all tables to bypass writing complex access policy SQL queries during development.
  - [ ] Go to the **Table Editor** and enable the **Realtime** switch on high-frequency tables:
    - [ ] `activity`, `alerts`, `bookings`, `chats`, `chat_messages`
  - [ ] Create composite indexes on high-frequency tables in the SQL Editor:
    - [ ] Index on `activity(device_id, occurred_at)`
    - [ ] Index on `website_visits(device_id, visited_at)`
    - [ ] Index on `work_items(user_id, timestamp)`

- [ ] **1.2 React Workspace SDK Configuration**
  - [ ] Initialize your frontend React directory and run: `npm install @supabase/supabase-js`.
  - [ ] Save your `SUPABASE_URL` and `SUPABASE_ANON_KEY` in your React project's `.env` config file.
  - [ ] Initialize the Supabase Client in a helper file: `export const supabase = createClient(url, key)`.
  - [ ] Write a simple query test inside React to verify the database returns empty arrays (health check).

- [ ] **1.3 Security & Encryption Layer**
  - [ ] Go to the **Authentication -> Providers** page in the Supabase Dashboard and enable **Anonymous Sign-Ins** to handle device-first logins without email.
  - [ ] In React, call `supabase.auth.signInAnonymously()` on first launch to bind the session locally.
  - [ ] Build a client-side Cryptography utility class in React using the browser's standard Web Crypto API.
  - [ ] Implement client-side encryption functions using **AES-256-GCM** to secure values locally before inserting them into `vault_secrets`.
  - [ ] Use **Argon2** (via a WASM package) or a standard client-side PBKDF2 function to derive the symmetric vault key from the user's master passcode.
  - [ ] Build the device authentication binding logic using Supabase Auth (assigning custom device metadata on user profiles).

---

## 🤖 Phase 2: Local AI & Real-time Dev Bridge (Weeks 2-3)
*Goals: Configure the local Ollama LLM runtime and write the 100-line background Dev Bridge listening to Supabase.*

- [ ] **2.1 Ollama Local Runtime Setup**
  - [ ] Download and install Ollama on your machine.
  - [ ] Pull the default balance model in your terminal: `ollama pull mistral`.
  - [ ] Start the local background service (`ollama serve`) and verify port `11434` health.

- [ ] **2.2 Local Dev Bridge Background Worker**
  - [ ] Create a local server directory: `npm init -y` with TypeScript and install `@supabase/supabase-js`, `node-fetch`, and `chokidar`.
  - [ ] Write the bridge daemon (`dev-bridge.ts`) running locally.
  - [ ] Configure the Supabase JS client inside the bridge and listen for database inserts on `chat_messages` in real-time.
  - [ ] When a user inserts a message in the React UI, the bridge intercepts the insert, forwards the prompt to local Ollama, and inserts the assistant's reply back to Supabase.

- [ ] **2.3 Idea Extraction & Automatic Scaffolding**
  - [ ] Craft the project extraction prompt (from [summary-plan.md](file:///c:/Project/personal%20agent/md_files/summary-plan.md)).
  - [ ] Parse Ollama JSON replies and save project structural outputs to the `extracted_ideas` table in Supabase.
  - [ ] Implement the filesystem scaffolding utility:
    - [ ] Create folder directories inside `C:\Project\<project_name>`.
    - [ ] Automatically generate `project.md`, `prd.md`, and `workflow.md`.
  - [ ] Implement the filesystem scaffolding worker:
    - [ ] Detects `isIdea === true` from user conversations.
    - [ ] Automatically generates target markdown files in the project folder: `project.md`, `prd.md`, `workflow.md`.

---

## 📡 Phase 3: Telemetry & Automatic Activity Trackers (Weeks 3-4)
*Goals: Deploy background tracking agents to automatically record development effort and learning logs.*

- [ ] **3.1 Antigravity Workspace File Watcher**
  - [ ] Install `chokidar` in your server directory.
  - [ ] Create the workspace watcher daemon (`watcher.ts`) targeting the root path `C:\Project`.
  - [ ] Filter file events using regex exclusions for `node_modules`, `dist`, `.git`, and lock files.
  - [ ] Implement the line count estimator and persist change sessions to the `work_items` and `work_sessions` tables.
  - [ ] Program the activity-effort weighting metrics (weighting `.ts`/`.py` files heavier than config formats).

- [ ] **3.2 Browser URL & YouTube Learning Extension**
  - [ ] Scaffold a custom browser extension directory (Manifest v3 format).
  - [ ] Implement browser tab listener scripts (`chrome.tabs.onUpdated` and `onActivated`) to measure website browsing times.
  - [ ] Create content scripts specifically targeting `youtube.com/watch` pages:
    - [ ] Bind events on play/pause, seek, and page unload.
    - [ ] Measure watch metrics (`videoId`, `durationSeconds`, and progress percentages) in real-time.
  - [ ] Write backend controllers for `/api/activities/browse` and `/api/integrations/youtube/watch` to persist incoming browser telemetry.

- [ ] **3.3 Desktop Application Focus Process Monitor**
  - [ ] Program a lightweight background loop checking window focus status every 30 seconds.
  - [ ] Query system APIs (e.g., using `tasklist` on Windows or native focus handlers) to log active process focus durations to `app_sessions`.

---

## 📅 Phase 4: Integrations & Scheduler (Weeks 4-5)
*Goals: Hook up scheduling widgets, automated project health monitors, and real-time alert systems.*

- [ ] **4.1 Cal.com Booking Integration**
  - [ ] Register your Cal.com developer keys and configure personal appointment templates.
  - [ ] Implement the backend webhook listener endpoint `/api/webhooks/cal` to handle incoming `BOOKING_CREATED` payloads.
  - [ ] Save client information, duration metrics, and schedules directly to the `bookings` table.

- [ ] **4.2 Project Monitor & Grouped Alert Engine**
  - [ ] Build a background scheduler that polls your connected GitHub repositories, CI/CD pipelines, and active web APIs at set intervals.
  - [ ] Write alert deduplication algorithms:
    - [ ] Group repeating error logs within a 1-hour window.
    - [ ] Create a consolidated record in the `alerts` table.
  - [ ] Integrate WebSocket push events via Socket.io to immediately push warning alerts to active dashboard connections.

- [ ] **4.3 Adaptive Planner Algorithm**
  - [ ] Code the availability model checker utilizing standard slots in the `availability` table.
  - [ ] Create the rescheduling proposal logic:
    - [ ] Triggered when calendar conflicts or new high-priority tasks emerge.
    - [ ] Calculates a schedule shift diff and stores proposals in `reschedule_events`.

---

## 📊 Phase 5: Power BI Analytical Dashboard (Weeks 5-6)
*Goals: Configure direct database connections, model variables in DAX, and construct high-performance visual dashboards.*

- [ ] **5.1 Database Connector Setup**
  - [ ] Install Power BI Desktop.
  - [ ] Add the PostgreSQL Npgsql database connector to enable database integration.
  - [ ] Input your Supabase PostgreSQL credentials (connection port `5432` and specify `sslmode=require` in advanced connection parameters to satisfy cloud security requirements).
  - [ ] Set up DirectQuery mode for high-frequency activity tables (`app_sessions`, `website_visits`).
  - [ ] Connect using Import Mode for consolidated tables (`work_summary`, `github_daily_summary`).

- [ ] **5.2 Analytical Data Modeling & DAX**
  - [ ] Establish relationships inside the Power BI Model View:
    - [ ] Link `users` to `activity` and `youtube_watch_events`.
    - [ ] Link `devices` to `website_visits` and `app_sessions`.
  - [ ] Write custom DAX measures for core metrics:
    - [ ] `Total Focused Coding Hours = SUM(app_sessions[duration_minutes]) / 60`
    - [ ] `Average Study Session Duration = AVERAGE(youtube_watch_events[watch_duration_seconds]) / 60`
    - [ ] `Weekly Productive Output Score = CALCULATE([Total Focused Coding Hours] * 1.5 + [Total Commits] * 2.0)`

- [ ] **5.3 Layout Design & Visual Components**
  - [ ] **Report Page 1: Developer Focus Dashboard**
    - [ ] Add a daily focus heatmap matrix (hours of active coding by day of week and hour of day).
    - [ ] Add application breakdown visualizers (time spent in VS Code vs. browsing vs. chat tools).
  - [ ] **Report Page 2: YouTube & Video Learning Center**
    - [ ] Add a video course progress grid showing cumulative study hours by channel or topic tag.
    - [ ] Include detailed tables showing watch progress percentages and user-saved study notes.
  - [ ] **Report Page 3: Git & Project Health Metrics**
    - [ ] Chart commit rates over time compared against project build status histories.

---

## 🎨 Phase 6: Frontend SPA Workspace & Integration (Weeks 6+)
*Goals: Design the dark-mode React interface, connect WebSocket triggers, and embed analytical widgets.*

- [ ] **6.1 UI Design System (CSS)**
  - [ ] Create `index.css` defining an HSL-based modern dark mode palette.
  - [ ] Implement modern visual guidelines:
    - [ ] Glassmorphic widget cards (`backdrop-filter: blur(12px)`).
    - [ ] Consistent layout typography (Inter, Outfit, or Roboto).
    - [ ] Smooth micro-animations on interactive components.

- [ ] **6.2 Core Interactive Components**
  - [ ] **Device Registry Panel:** Shows online pairing indicators, paired devices, and active sync metrics.
  - [ ] **Password Vault Widget:** Real-time search engine with AES-256 secure copy/reveal triggers.
  - [ ] **Ollama LLM Chat Canvas:** Multi-turn conversational interface with streaming markdown responses and auto-scaffold notifications.
  - [ ] **Adaptive Scheduler Board:** Timeline calendar showing time blocks, drag-to-reschedule grids, and popup scheduling diff alerts.
  - [ ] **Alerts Console Banner:** Pinned dashboard headers with one-click snooze, dismiss, or resolve buttons.
  - [ ] **Cal.com Embed Frame:** Clean embedding wrapper running the interactive scheduling calendar.

- [ ] **6.3 Analytical Embed Integration**
  - [ ] Create a dedicated "Deep Analytics" tab inside the dashboard.
  - [ ] Embed the published Power BI dashboard report cleanly inside an `iframe`.
  - [ ] Set up secure authentication parameters for direct embedded reporting models.
