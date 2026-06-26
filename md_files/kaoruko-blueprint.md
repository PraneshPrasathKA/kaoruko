# 🌸 Kaoruko Core — AI-Powered Personal Operating System

This document serves as the master blueprint, system architecture documentation, and single source of truth for **Kaoruko Core**.

---

## 🎯 Vision

Kaoruko is not a productivity app.

Kaoruko is an AI-powered Personal Operating System designed to become the central intelligence layer of a user's digital life.

The system combines:
* AI Assistant
* Productivity Management
* Developer Analytics
* Device Intelligence
* Learning Tracking
* Communication Management
* Knowledge & Secret Storage
* Voice Control
* Personal Finance

into a single adaptive ecosystem.

The long-term objective is to create a personal AI executive capable of understanding goals, monitoring activities, coordinating systems, and assisting in decision-making.

---

## 🧠 Core Philosophy

Traditional Software:
```text
Calendar
Tasks
Emails
GitHub
Learning
Passwords

All Separate
```

Kaoruko:
```text
Everything Connected
            ↓
      Kaoruko Brain
            ↓
      Intelligent Actions
```

The AI becomes the user's digital chief of staff.

---

## 📊 High Level Architecture

```text
                    KAORUKO CORE
                           │
                           │
                    AI BRAIN LAYER
                           │
 ┌──────────┬──────────┬──────────┬──────────┬──────────┐
 │          │          │          │          │          │
DevHub Productivity Device Learning Communication Vault
 │          │          │          │          │          │
 └──────────┴──────────┴──────────┴──────────┴──────────┘
                           │
                    Shared Memory
                           │
                      Supabase
```

---

## 📋 Core Components & System Modules

### 1. AI Brain Layer
The AI Brain is the central orchestrator.
*   **Responsibilities:** Natural conversations, voice command processing, context awareness, memory retrieval, system orchestration, recommendations, task delegation.
*   **Workflow Example:** User asks: *"Kaoruko, what should I work on today?"* The AI Brain reads projects, deadlines, calendar slots, and learning goals, then produces an optimized timeline schedule.

### 2. Productivity System
Manages goals, projects, tasks, schedules, and planning.
*   **Goals:** high-level life directions (e.g. Become AI Engineer, Become Game Developer, Launch SaaS Products).
*   **Projects:** explicit start/end boundary plans (e.g. Evo Tribe, Kaoruko, Portfolio Website, Unity Game) displaying completion %, active tasks, and upcoming deadlines.
*   **Tasks:** discrete execution units with duration, priority levels (1 = Low, 2 = Medium, 3 = High, 4 = Urgent, 5 = Critical), and status ("backlog", "scheduled", "in_progress", "completed", "pending").
*   **AI Scheduler:** automatic generation of work sessions based on priorities, deadlines, duration, and calendar availability.
*   **Timeline:** daily (24-hour visual grid), weekly (workload balancing), and monthly (milestone trackers) interfaces.
*   **Calendar Sync:** bi-directional, fail-safe sync queue mirroring to Google Calendar (with Supabase as the source of truth).

### 3. DevHub
Developer intelligence platform that monitors software development progress automatically.
*   **Tracks:** GitHub (commits, PRs, branches, issues) and local development (file changes via Chokidar, active coding time).
*   **Metrics:** coding hours, daily commits, project velocity, feature completion rates.
*   **AI Insights:** e.g. *"You spent 8 hours debugging this week and only 2 hours building new features."*

### 4. Device Intelligence Hub
Understands digital behavior across all user devices.
*   **Laptop Tracking:** monitor active applications, browser usage, screen times, focus sessions (e.g. VS Code, Chrome, Figma, Discord).
*   **Mobile Tracking:** Samsung Phone companion tracks app usage, screen times, battery statuses, incoming calls, and notifications.
*   **Analytics:** visual application and device allocation graphs.

### 5. Communication Hub
Centralized communication management.
*   **Sources:** Gmail, Outlook, phone call intercepts, portfolio contact forms, Slack/Discord webhooks.
*   **AI Features:** draft email replies, meeting summaries, follow-up recommendations, priority inbox classification.

### 6. Learning Intelligence System
Tracks learning behavior and growth.
*   **Sources:** YouTube developer watch events, documentation pages, online course portals.
*   **Metrics:** watch time, study time, learning streaks, topic distribution matrices.
*   **AI Suggestions:** e.g. *"You have not practiced backend development for 5 days."*

### 7. Skill Pool
A living map of tech capabilities.
*   **Categories:** Known Skills, Learning Skills, Planned Skills, and Mastered Skills.
*   **AI Recommendations:** generates personalized learning paths (e.g. React → Node.js → PostgreSQL → Docker → Kubernetes).

### 8. Vault
Secure, local-first storage for credentials.
*   **Storage Types:** passwords, API keys, SSH keys, tokens, certificates, private notes.
*   **Security:** AES-256 local-first cryptography, device authentication, and strict AI access rules (AI cannot directly expose secrets without user consent).

### 9. Voice Command System
Speech-based command processing pipeline.
*   **Pipeline:** Voice Input → Speech-to-Text (STT) → AI Brain Layer → Tool Execution → Text-to-Speech (TTS) response.
*   **Examples:** *"Kaoruko, show my GitHub progress."*, *"Kaoruko, schedule 3 hours for Evo Tribe tomorrow."*

### 10. Shared Memory System
Creates long-term memory across all modules.
*   **Memory Sources:** projects, tasks, learning activity, communication history, development logs.
*   **Benefit:** Kaoruko remembers ongoing projects, current goals, learning progress, work habits, and personal preferences.

---

## 🔮 Future Systems

### 1. Reply Automation Engine
Automatically generates responses to Gmail, Slack, and portfolio messages, requiring final human approval before dispatch.

### 2. AI Personality Modules
Multiple behavioral profiles tailored to active session states:
*   **Developer Mode:** technical, direct, and architecture-focused.
*   **Mentor Mode:** learning-focused guidance.
*   **Productivity Coach:** accountability, planning, and focus metrics.
*   **Executive Assistant:** professional communications and scheduling.

### 3. Personal Finance Hub
Tracks software subscriptions, domain renewals, hosting expenses, AI usage costs, and client project payouts.

---

## 🛠️ Technology Stack

*   **Frontend:** Next.js (Pages/App router), React, TypeScript, TailwindCSS, ShadCN UI, Framer Motion
*   **Backend:** Next.js API Routes, Node.js
*   **Database:** Supabase PostgreSQL
*   **Authentication:** Supabase Auth
*   **Realtime:** Supabase Realtime
*   **AI Layer:** OpenAI, Anthropic, Ollama (Qwen 2.5:3b)
*   **Storage:** Supabase Storage
*   **Voice:** Local Speech-to-Text (STT), Text-to-Speech (TTS)
*   **State Management:** Zustand

---

## 🎨 Theme & UI Style: Kaoruko Obsidian
*   **Style:** Dark glassmorphism, futuristic productivity cockpit, subtle glowing HSL filters (emerald, indigo, amber profile overrides), smooth Framer Motion animations, premium SaaS finish.
