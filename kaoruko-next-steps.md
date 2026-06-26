# Kaoruko Project — Completed Milestones & Next Conversation Blueprint

This document acts as our handoff blueprint and single source of truth for the **next conversation**. It summarizes everything we successfully designed and compiled in this session, lists the outstanding "missing" features, and outlines the step-by-step roadmap to start work on the background daemon next.

---

## 🎯 The Kaoruko Core Product Vision
**Kaoruko** is your private, unified digital personal assistant (PA) designed to operate with a five-fold automated workflow:
1. **Work Monitoring**: Tracks local code saves (`C:\Project`) and daily Git commits without manual inputs.
2. **Phone & Mobile Sync**: Integrates with your Samsung phone to track application usage, active durations, and system notifications—updating you instantly on incoming client calls.
3. **Gmail Watcher**: Polls your inbox to raise real-time dashboard notifications about urgent client messages.
4. **Adaptive Timetable & Planner**: Maps an availability schedule with automated slot-matching. When urgent work arises, pipeline builds fail, or tasks are unfulfilled, **Kaoruko automatically rearranges and reschedules your timetable**, displaying adaptive proposals.
5. **Chat Structurer & Scaffolder**: Listens to conversations, automatically extracts innovative structures, and outputs separate files (`project.md`, `prd.md`, `workflow.md`) into your folder workspace.

---

## 🌸 1. Current State of the Dashboard (Built & Verified)

We successfully bootstrapped, designed, and optimized the **Kaoruko Next.js Operational Console** under `c:\Project\personal agent\frontend\`.

### Key Features Active Today:
*   **Database Cloud Sync**: Fully connected to your live Supabase cloud PostgreSQL project (`jayyuckacqjrlzmtiluh`), supporting real-time data syncing.
*   **Local-First / Offline-Proof Build**: Google Fonts network downloads have been fully localized to standard, premium system fallbacks. The app compiles offline in Turbopack in **under a second**.
*   **Responsive Alerts Console**: Collapsible banners to manage active builds and service warnings.
*   **Secure Credentials Vault**: Searchable API key/token store with toggle revealing (`••••••` to text) and clipboard copies.
*   **Ollama Chat Canvas**: Multi-turn conversation layout optimized for local **Qwen 2.5 (3B)** offline brainstorming.
*   **Dynamic Project Tracker Widget**: Visualizes active repositories (`personal agent`, `umanwrite-app`, `todo_app`) with completed tasks progress bars and Git commit counters.
*   **Telemetry Simulators**: Interactive `+ Edit` and `+ Commit` buttons that let you simulate directory watchers and daily Git schedulers right on your screen, dynamically advancing progress bars and appending real-time logs to the **Work Telemetry** feed.
*   **Premium Built-In SVG Analytics**: (Power BI fully replaced) housing:
    *   Curved, glowing SVG Area chart mapping focus hours.
    *   Interactive Matrix Heatmap showing weekly coding density.
    *   SVG Ring Donut chart representing active software allocation.
    *   YouTube course progression tables.

---

## 🛠️ 2. Missing Features ( Handoff for Next Conversation )

To convert the dashboard from a simulated console into a fully automated, hands-free personal cockpit, we need to implement the **Local Agent Background Daemon** (`local-agent/` directory) and the browser extension.

Here are the specific missing features to build next:

### Feature 2.1: The Chokidar Workspace File Watcher
*   **Goal**: Automatically record files saved and lines edited in your IDE under `C:\Project`.
*   **Requirement**: A background script running `chokidar` to capture save events, score development effort (weighting source code heavier than configs), and write telemetry directly to Supabase `work_items`.

### Feature 2.2: Process Focus Tracker
*   **Goal**: Log focus session runtimes automatically.
*   **Requirement**: A 30-second checking loop executing `tasklist` on Windows to detect when `Antigravity.exe` or `Code.exe` opens and closes, writing session logs to `work_sessions`.

### Feature 2.3: Express Telemetry Intake Server
*   **Goal**: Act as a local receiver for browser URL logs and webhooks.
*   **Requirement**: An Express server listening on a local port (e.g., `3001`) with:
    *   An endpoint `/api/webhooks/cal` to catch confirmed Cal.com booking payloads.
    *   An endpoint `/api/activities/browse` to receive active web URLs and YouTube player events (videoId, play durations) from a Manifest v3 Chrome extension.

### Feature 2.4: Supabase-to-Ollama Chat & Scaffolding Bridge
*   **Goal**: Wire local Qwen 2.5:3b directly to your chat window and automate folder creation.
*   **Requirement**: A WebSocket listener in the local agent that intercepts message inserts in Supabase:
    1.  Passes user message to local **Ollama** (`http://localhost:11434`).
    2.  Inserts assistant reply back to Supabase (instantly appearing in the chat).
    3.  Runs an Idea Extraction prompt. If a new project concept is discovered, it creates a database row and **automatically generates files** (`project.md`, `prd.md`, `workflow.md`) under `C:\Project\<new-project-name>`.

### Feature 2.5: Skill Map & AI Learning Advisor
*   **Goal**: Maintain a dynamic spectrum of tech capability and leverage AI to suggest emerging learning targets.
*   **Requirement**: The local agent will process your active work and study logs (e.g. YouTube watch duration percentages) to calculate:
    *   **Expertise (What I know & can do)**: Increments proficiency scores based on lines written and commits pushed per framework.
    *   **Learning Now**: Logs active tech topics you are currently watching videos on.
    *   **Emerging Advisor**: Integrates local LLM prompts to analyze gaps in your active project blueprints and recommend new technologies (e.g. *FastAPI, Web Crypto APIs*), supporting one-click "Add to Plans" scheduling.

---

## 📅 3. Playbook for Restarting the Next Session

When you open the next conversation, simply tell the AI:
> *"Let's build the Kaoruko Local Agent based on the blueprint in [kaoruko-next-steps.md](file:///c:/Project/personal%20agent/kaoruko-next-steps.md). We will start by scaffolding the local-agent TypeScript directory."*

---

## 🚀 4. Long-Term Future Roadmap Upgrades

As **Kaoruko** matures, we have planned these high-value future upgrades to further scale its assistance:

### ✉️ 4.1. Reply Automation
*   **Concept**: Integrates with Gmail, Outlook, or Slack to automatically draft context-aware email replies and messages based on your previous responses, ready for your one-click approval.

### 🎙️ 4.2. Voice Chat Companion
*   **Concept**: Adding local **Speech-to-Text (STT)** and **Text-to-Speech (TTS)** modules so you can converse naturally and brainstorm hands-free with **Kaoruko** in real-time.

### 🎭 4.3. Custom AI Personalities
*   **Concept**: Configurable personality profiles (e.g., *Direct Coordinator*, *Creative Strategist*, or *Empathetic Companion*) to customize the tone and coaching style of **Kaoruko** to fit your daily focus state.

### 💰 4.4. Personal Finance Management
*   **Concept**: A local financial dashboard tracing active project payouts, developer invoices, daily/monthly software subscriptions, and budget forecasts linked directly to your database logs.
