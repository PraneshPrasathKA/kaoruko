# 🌸 Technical Specification: Unified Adaptive Productivity Suite

This document acts as our single source of truth and implementation guide for the **Unified Adaptive Productivity Suite** in Kaoruko Core. It addresses the user requirements for a complete, bi-directional, full-CRUD 24-hour daily timeline and monthly schedule integrated with Google Calendar, primary project scheduling, phone telemetry sync, and automatic pending-pool deferral.

---

## 🎯 System Architecture & Flow

```mermaid
graph TD
    A[Google Calendar API] <-->|Bi-directional Sync & CRUD| B[Next.js API Routes]
    C[Samsung Phone / Companion] -->|REST Telemetry Sync| B
    B <-->|Supabase PostgreSQL| D[(Cloud Database)]
    E[Cockpit Frontend Console] <-->|React State & Local Storage| B
    E -->|1. Overlap Conflict| F[Greedy Scheduling Engine]
    F -->|2. Shift Success| G[Update Timeline 24h]
    F -->|3. No Free Space| H[Move to Pending Work Pool]
```

---

## 📋 Core Specifications

### 1. 24-Hour Timeline & Month Scheduler (Day/Month View)
*   **Daily Timeline:** A continuous, vertical 24-hour visual grid (scrollable, standard hourly increments) displaying active and planned slots.
*   **Monthly Schedule:** A calendar grid showing days $1$ through $30/31$ representing all monthly milestones and horizontal goals.
*   **Aesthetics:** High-contrast Obsidian-inspired dark glassmorphism, with dynamic HSL glow rings corresponding to the chosen active profile (Emerald, Amber, or Indigo).

### 2. Full CRUD System (Create, Read, Update, Delete)
To replace the simple "Add & Delete" MVP, the suite must support complete CRUD operations:
*   **Create:** Quick-add form inline or in modal supporting task title, project association, start time, duration, and urgency level.
*   **Read:** Real-time data loading from Supabase with instant client-side memoized filtering.
*   **Update:** An elegant "Edit Task" modal to update any slot parameter (time, duration, priority, project). Updates immediately trigger conflict check, recalculate overlaps, and save to Supabase/Google Calendar.
*   **Delete:** Delete button with database cascade (removes from Supabase `plan_items` and deletes from Google Calendar via API).

### 3. Primary Project Boundaries (Timeline Blocks)
*   Projects will have explicit `start_date` and `end_date` boundary configurations.
*   Project tasks are designated as **Primary** (highest priority rank, equivalent to `status: "current"` or priority rank 5).
*   **Override Rule:** Primary project tasks are strictly **unmovable** blocks on the timeline. If any normal task overlaps a primary project task, the normal task *must* yield, automatically shifting earlier/later or moving to the pending pool.

### 4. Advanced Shift & Deferral Engine
When a conflict or overlap is detected:
1.  **Chronological Greedy Shift:** Attempt to push conflicting lower-priority tasks forward to the next available free slot in the 24-hour work hours window ($06:00\text{ AM} - 22:00\text{ PM}$).
2.  **Pending Pool Deferral:** If the daily timeline is fully booked and there is no available slot with sufficient duration to fit the task, **automatically move the slot to the Pending Work Pool** (backlog), setting its status to `pending` and removing it from the calendar timeline.

### 5. Multi-Device Google Calendar & Phone Sync
*   **Google Calendar Bi-directional Sync:** 
    *   `GET` retrieves calendar events, creating corresponding `plan_items` rows in Supabase if not already present.
    *   `POST`/`PATCH` pushes new/edited items directly to Google Calendar.
    *   `DELETE` makes the corresponding API call to remove the event from Google Calendar.
*   **Samsung Phone Sync:** Updates received from the mobile app (such as call logs, battery reports, and manual schedule items) automatically synchronize back into the central Supabase database.

---

## 🗄️ Supabase Schema Adjustments

To support projects and full bi-directional tracking, we extend the Postgres schema as follows:

```sql
-- Extend plans table to store start/end boundaries if it is a project plan
ALTER TABLE plans ADD COLUMN IF NOT EXISTS start_date DATE;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS end_date DATE;
ALTER TABLE plans ADD COLUMN IF NOT EXISTS is_primary BOOLEAN DEFAULT FALSE;

-- Ensure plan_items has recurrence metadata column for storing Google event IDs & detail parameters
-- (recurrence: { time, project, date, google_event_id, phone_origin })
```

### 6. AI-Ready Operational Cockpit API
*   **Centralized Command Architecture:** All state-modifying actions (add, delete, update, conflict resolution, sync triggers) are gathered into a unified handler pool in [page.tsx](file:///c:/Project/personal%20agent/frontend/src/app/page.tsx).
*   **Decoupled Invocation:** Any future AI system (such as the local Ollama chatbot or a background websocket agent bridge) can freely invoke these operations programmatically.
*   **State-Consistency Loop:** When the AI modifies a task or triggers a rescheduling plan, the scheduling engine automatically performs collision checks, pushes database transactions to Supabase, and broadcasts bi-directional updates to Google Calendar—ensuring the dashboard, database, and calendar are always unified.

---

## 🚀 Step-by-Step Implementation Roadmap

- [ ] **Phase 1: Database & API CRUD Operations**
  - Add start/end dates and primary toggle to the plan/project schemas.
  - Implement `PATCH` and `DELETE` endpoints inside `api/calendar/sync/route.ts` to support updating/deleting events in Google Calendar.
- [ ] **Phase 2: Edit Task Dialog UI Modal**
  - Build an elegant, glowing CRUD editing modal in React to update active timetable slots.
  - Wire up edit handlers to persist changes to Supabase and Google Calendar.
- [ ] **Phase 3: Greedy Overlap & Pending Pool Deferral Engine**
  - Update `resolveConflicts` inside `scheduler.ts` to respect **Primary** project blocks.
  - Implement auto-deferral: if `findOpenSlots` returns empty, splice the slot from the active list and insert it into the `pendingTasks` pool with status `pending`.
- [ ] **Phase 4: Phone Integration Simulator & Verification**
  - Enhance the device telemetry system to simulate phone insertions that populate the active timetable.
  - Run build checks and verify flawless multi-device synchronization.
