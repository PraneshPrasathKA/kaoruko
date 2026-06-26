# Engineering Notes - personal agent

Quick reference logs, visual schema definitions, model specs, and local-agent configuration ports.

---

## 🔌 Port Allocation Grid
Ensure the following ports remain unblocked on local development environments:
*   **Port 3000**: Next.js Operational Console (`frontend/`)
*   **Port 3001**: Local Agent Background Daemon (`local-agent/`)
*   **Port 11434**: Local Offline Ollama Instance (Local AI Brain)
*   **Port 5432**: Supabase PostgreSQL Cloud instance (Local Sync connection pool)

---

## 🧠 Local AI Model Target Specifications
*   **Target LLM**: `Qwen 2.5 (3B)`
*   **Reasoning Style**: Optimized for low-latency coding suggestions, structured JSON output extraction, and folder scaffolding tasks.
*   **Host URL**: `http://localhost:11434/api/generate` and WebSocket streams.

---

## 💾 supbase Data Schema Overview

### Table: `work_items`
Tracks granular file-level activity.
```sql
CREATE TABLE work_items (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    project_id TEXT NOT NULL,
    file_path TEXT NOT NULL,
    lines_added INT DEFAULT 0,
    lines_removed INT DEFAULT 0,
    weight_score INT DEFAULT 1, -- Weighted code vs config edits
    saved_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
```

### Table: `work_sessions`
Logs active application runtimes.
```sql
CREATE TABLE work_sessions (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    app_name TEXT NOT NULL, -- e.g., 'Code.exe', 'Antigravity.exe'
    duration_seconds INT NOT NULL,
    started_at TIMESTAMP WITH TIME ZONE NOT NULL,
    ended_at TIMESTAMP WITH TIME ZONE NOT NULL
);
```

### Table: `chat_messages`
Real-time messaging channels syncing client console.
```sql
CREATE TABLE chat_messages (
    id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
    sender TEXT NOT NULL, -- 'user' or 'assistant'
    message_text TEXT NOT NULL,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT timezone('utc'::text, now())
);
```

---

## 🛠️ Telemetry Logic Rules
1.  **Chokidar File Weighting**:
    *   Source Code edits (e.g., `.ts`, `.tsx`, `.rs`, `.py`): **Weight = 1.0**
    *   Markdown / Doc edits (e.g., `.md`): **Weight = 0.5**
    *   Configuration / Spec edits (e.g., `.json`, `.yml`, `.lock`): **Weight = 0.1**
2.  **Windows Polling frequency**:
    *   Check `tasklist` every **30 seconds**.
    *   Merge adjacent focus periods of identical apps if gap duration is `< 2 minutes`.

---

## 📝 Activity & Watcher Feed Log
- **Setup Event** (2026-06-01 10:00:00): Bootstrapped Next.js `frontend/` app using localized styling templates.
- **VCS Hook Sync** (2026-06-01 21:52:00): Successfully connectedSupabase active database. Registered offline telemetry simulation routines.
- **Calendar API Event** (2026-06-02 14:10:00): Programmed GET/POST/PATCH/DELETE calendar routes mapped to Google Calendar OAuth servers.
- **Telemetry Audit Log** (2026-06-02 15:20:00): Completed `.kaoruko` workspace telemetry files rewrite to detail milestones, roadmap schedules, and the upcoming Sprint 2 local-agent core tasks.
