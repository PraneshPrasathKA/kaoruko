# ⚡ The 7-Day Hyper-Focused Sprint Plan (1-Week Implementation with Supabase)

To successfully build this personal digital assistant in exactly **1 week**, we use **Supabase** to bypass building a custom Express API server and WebSockets connection from scratch. This 7-day schedule guarantees a working operational portal by Day 7.

---

## 🚀 7-Day Sprint Schedule

```
  Day 1 ──> Day 2 ──> Day 3 ──> Day 4 ──> Day 5 ──> Day 6 ──> Day 7
  [Supabase] [Local]    [Project] [Browser] [Cal.com] [PowerBI] [React SPA]
  [DB Setup] [DevBridge][Watcher] [Tracker] [& Alerts] [Reports] [Deploy]
```

---

### 📅 Day 1: Supabase Database Setup & Client SDK
*Objective: Deploy the database schema to the cloud and connect your workspace using the Supabase client SDK.*

- [ ] **Task 1.1: Supabase Database Spin-Up**
  - Create a free account at [supabase.com](https://supabase.com) and spin up a new PostgreSQL project.
  - In the Supabase **SQL Editor**, paste and execute the unified schema DDLs (from [summary-plan.md](file:///c:/Project/personal%20agent/md_files/summary-plan.md)).
  - Enable **Realtime** on critical tables (`activity`, `alerts`, `bookings`, `chats`, `chat_messages`) in the Supabase Table Editor.
- [ ] **Task 1.2: Client SDK Configuration**
  - Initialize your React SPA directory: install `@supabase/supabase-js`.
  - Save your `SUPABASE_URL` and `SUPABASE_ANON_KEY` in your `.env` file.
  - Verify you can query and insert test rows directly from React without writing a backend server.
- [ ] **Task 1.3: Cryptography Helper Setup**
  - Build your client-side cryptography service (using Node's `crypto` or standard browser Web Crypto API) to encrypt/decrypt entries in the `vault_secrets` table locally.

---

### 🤖 Day 2: Local Dev Bridge & Ollama Setup
*Objective: Configure private offline AI capability and write the 100-line background Dev Bridge.*

- [ ] **Task 2.1: Ollama Model Deployment**
  - Install Ollama on your machine.
  - Run `ollama pull mistral` to download your offline conversational model.
  - Verify the server handles standard curl requests on `http://localhost:11434/api/generate`.
- [ ] **Task 2.2: Local Dev Bridge Background Worker**
  - Scaffold a lightweight TypeScript background script (`dev-bridge.ts`) running locally.
  - Use the Supabase JS client to listen to database inserts on the `chat_messages` table in real-time.
  - When a user inserts a message, the bridge intercepts it, prompts local Ollama, and inserts the assistant response back.
- [ ] **Task 2.3: Project File Synthesizer**
  - Program the bridge to run the extraction prompt against Mistral.
  - When `isIdea` is detected, save the parsed results to `extracted_ideas` in Supabase, and automatically generate `project.md`, `prd.md`, and `workflow.md` inside `C:\Project\<project_name>`.

---

### 📁 Day 3: C:\Project Watcher & Git MVP Automation
*Objective: Build automatic dev trackers and scheduling integrations.*

- [ ] **Task 3.1: Directory Watcher (Chokidar)**
  - Install `chokidar` in the server.
  - Write a background worker (`C:\Project` directory watcher) tracking saves on `.ts`, `.py`, `.rs`, `.css`, and `.html` files.
  - Log active durations and line updates as rows inside the `work_items` database table.
- [ ] **Task 3.2: Automated PowerShell Git Sync**
  - Save `scripts/daily-auto-commit.ps1` and `scripts/github-daily-summary.ps1` in your project folder.
  - Configure **Windows Task Scheduler** using `schtasks` commands to automate the daily commits (9:00 PM) and polling contribution summaries (every 45 minutes).

---

### 🌐 Day 4: Browser URL Tracker & YouTube Learner
*Objective: Build the Manifest v3 browser extension to capture active browsing time and study history.*

- [ ] **Task 4.1: Extension Foundation**
  - Create a custom browser extension directory containing `manifest.json`, `background.js` (tab listener), and `content.js`.
  - Listen for tab focus updates and active URL switches to measure browsing times.
- [ ] **Task 4.2: YouTube Video Tracker**
  - Program `content.js` to observe player elements on `youtube.com/watch` pages.
  - Listen for active video durations, video IDs, and progress percentages, forwarding updates to `/api/integrations/youtube/watch` upon tab closure.
- [ ] **Task 4.3: Telemetry Intake**
  - Create Express endpoints to receive incoming browsing telemetry and youtube watch stats, logging them directly to PostgreSQL.

---

### 📆 Day 5: Cal.com Webhooks & Project Alert Engine
*Objective: Integrate booking widgets and build a continuous health polling alert module.*

- [ ] **Task 5.1: Cal.com Webhook Processor**
  - Set up a Cal.com developer key and configure webhook triggers targeting `/api/webhooks/cal`.
  - Program the backend listener to insert confirmed `BOOKING_CREATED` payloads into the local `bookings` database table.
- [ ] **Task 5.2: Uptime & Repository Poller**
  - Build a simple Express poller checking your main web apps, servers, and target GitHub repositories for recent commit builds.
- [ ] **Task 5.3: Real-Time Alert Dispatch**
  - Implement alert grouping (grouping repeats within a 1-hour window).
  - Push warning messages dynamically to active client sessions using Socket.io.

---

### 📊 Day 6: Direct Power BI Analytics
*Objective: Configure direct local reporting metrics and visual dashboards in Power BI Desktop.*

- [ ] **Task 6.1: DirectQuery Database Connection**
  - Launch Power BI Desktop and configure the local PostgreSQL database connection.
  - Import core tables: `app_sessions`, `website_visits`, `youtube_watch_events`, `work_summary`.
- [ ] **Task 6.2: Custom DAX Analytics Measures**
  - Code visual measures:
    *   `Focused Hours = SUM(app_sessions[duration_minutes]) / 60`
    *   `Study Progress = AVERAGE(youtube_watch_events[percent_watched])`
- [ ] **Task 6.3: Visual Dashboard Pages**
  - **Focus Map Page:** Hourly matrix heatmap showing hours worked.
  - **Study Hub Page:** Watch histories, progress bars, and linked study logs.
  - **Git Health Page:** Project build trends charted alongside code output.

---

### 🎨 Day 7: Sleek Glassmorphic Frontend SPA
*Objective: Develop the beautiful dashboard console in React, embedding operational widgets and analytics.*

- [ ] **Task 7.1: CSS Design Tokens (HSL)**
  - Add responsive styling in `index.css` defining glassmorphic styles (`backdrop-filter: blur(12px)`), гармоничный dark mode palette, and Outfit/Inter typography.
- [ ] **Task 7.2: Interactive Feature Widgets**
  - Build the React SPA interface housing:
    *   **Registry Widget:** Displays live paired device sync indicators.
    *   **Ollama Chat Canvas:** Streams markdown conversations with side-by-side generated project file widgets.
    *   **Cal.com Embed Frame:** Houses the Cal.com iframe booking calendar.
    *   **Active Alerts Header:** Displays color-coded warning banners.
- [ ] **Task 7.3: Embedding Analytics**
  - Integrate a dedicated "Analytics View" tab inside the dashboard.
  - Embed the published Power BI report frame cleanly inside an `iframe`.
  - Validate all local real-time Socket.io pushes.

---

## 💡 Sprint Success Rules
1.  **Strict Local Testing:** Keep PostgreSQL, Ollama, and your server completely local to bypass slow cloud deployments.
2.  **No Extraneous Styling Libraries:** Write custom CSS utilities directly inside `index.css` instead of wasting time setting up Tailwind or external layout libraries.
3.  **Deploy Incremental Checkpoints:** Test database connectivity immediately on Day 1, Ollama connections on Day 2, and watchers on Day 3. Never postpone testing to the end of the week.
