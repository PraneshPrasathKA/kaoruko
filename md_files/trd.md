# Technical Requirements Document (TRD)

## Overview
Technical blueprint for the Unified Project & Learning Dashboard. This architecture utilizes a **hybrid operational/analytical approach powered by Supabase**:
*   **Database & API (Supabase):** Managed PostgreSQL, pgvector extensions, instant auto-generated REST/Websocket APIs, and built-in user/device session syncing.
*   **Analytics (Power BI):** Direct cloud-database connection (via PostgreSQL ports) for offline telemetry reporting.
*   **Local Services (Ollama & Watchers):** A lightweight local Node.js script that watches workspace files and bridges prompts to local Ollama on `:11434`, updating Supabase directly via the Supabase JS client.

## System Components
- **Device Registry & Binding**: device-first identity mapped to Supabase Authentication.
- **Supabase Auto-Generated API Layer**: instant REST and real-time WebSocket subscriptions, bypassing the need to code a custom Express.js backend.
- **Integration Webhooks**: endpoints configured via Supabase Edge Functions or simple local endpoints.
- **Activity Collectors**: browser extension (web URL telemetry) and a local node watcher directly invoking the Supabase client.
- **Password Vault**: AES-256 encrypted fields within the `vault_secrets` Supabase table.
- **Project Monitor & Alert Engine**: small polling agent that updates the `monitored_projects` and `alerts` tables in Supabase.
- **Ollama LLM Service**: local AI chatbot running on `:11434` for secure brainstorming and auto-project synthesis.
- **Local Dev Bridge**: a lightweight local TypeScript script that runs Chokidar directory watching, triggers Ollama generation, and communicates with Supabase.
- **Power BI Analytical Dashboard**: specialized analytical client connecting directly to the Supabase PostgreSQL database to model time heatmaps, video learning statistics, and historical developer metrics.

## Data Flow
1. **Telemetry flow**: Browser extensions and the local watch agent send telemetry directly to Supabase tables.
2. **Real-time Sync flow**: Supabase real-time channels instantly stream updates to active React SPA sessions across all user devices.
3. **Power BI flow**: Power BI Desktop queries the Supabase cloud PostgreSQL instance to render historical dashboards in real-time.
4. **Planning flow**: Frontend planner reads tasks from Supabase `plan_items` and proposes schedules; on conflicts, updates are written back to trigger sync.

## Non-functional Requirements
- **Security**: secrets encrypted in Supabase vault tables; SSL-enforced database connections.
- **Performance**: dashboard loads in <1.5s utilizing Supabase indexing.
- **Latency**: Ollama local response generation (3-10s) with streamed responses pushed to Supabase messages.

## Password Vault
- AES-256 encryption for all stored credentials within `vault_secrets`.
- Vault synced securely across all devices using Supabase Realtime subscriptions.

## Project Monitoring & Alerting
- Connected projects polled for build errors, Exceptions, and uptime failures.
- Alerts grouped and persisted inside the `alerts` table.
- Real-time notification routed via Supabase database webhooks / realtime listeners.

## Multi-Device Architecture
- Device identity registered in Supabase.
- Bidirectional real-time state synchronization managed out-of-the-box by Supabase Realtime client connections.

## Observability
- Database transaction logs monitored via the Supabase dashboard.

## Privacy & Data
- All chat databases stored inside Supabase database instances.
- Zero cross-account sharing.
- User maintains full data ownership.

## Ollama LLM Service & Local dev bridge
- **Local LLM runtime**: Ollama server runs on `:11434` on the user's host machine.
- **Model choice**: Mistral 7B for speed/quality balance.
- **Chat storage**: All conversation history stored in Supabase `chats` and `chat_messages` tables.
- **Local Dev Bridge**: A 100-line background Node.js process that:
  - Watches `C:\Project` for file changes.
  - Queries local Ollama for chat completions and project extractions.
  - Syncs work items and project folders directly to Supabase.

## Chat-to-Project Workflow
- User chats in the React UI (connected directly to Supabase).
- Message is inserted into `chat_messages` table.
- Local Dev Bridge hears the insert via a Supabase Realtime listener, prompts Ollama for idea extraction, and updates `extracted_ideas`.
- The bridge automatically creates `project.md`, `prd.md`, and `workflow.md` in the local workspace.
