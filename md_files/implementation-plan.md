# Implementation Plan

## Phases

### Phase 0 — Discovery (1 week)
- Finalize integration priority and data model
- Prepare API keys for third-party integrations (GitHub, Google, Notion, etc.)
- Design single-user auth and device binding

### Phase 1 — MVP (4 weeks)
- Auth and user model (email-based, multi-device account)
- Device registration and management
- Integration adapters: GitHub + Google Calendar (API-based)
- Basic sync engine and cloud reconciliation
- Browser extension (Chrome): track website visits, time spent
- Desktop system tracker (macOS/Windows): track app focus time
- Activity aggregation and real-time sync
- Planner & scheduler core: availability model, time-blocks, scheduling algorithm, reschedule prompts
- Dashboard with 4 widgets (projects, calendar, today’s activity, recent focus)
- Activity log page: searchable, filterable by device/type/date
- Project and learning item CRUD
- Unit tests and basic E2E for critical paths

### Phase 2 — Extensions (4 weeks)
- Add Notion and Slack integrations
- **Advanced idea extraction**: multi-turn conversation analysis, improved extraction accuracy
- **Auto-project generation**: automatically create full project files from chat ideas
- **Chat search & semantic**: full-text search + vector embeddings for chats
- Learning platform import improvements
- Notifications and digest generation
- UX polish and responsive improvements

### Phase 3 — Hardening & Scale (ongoing)
- Observability, monitoring, analytics
- Optimize sync throughput and DB scaling
- Add SSO and enterprise controls (if needed)

## Tech Stack (suggested)
- Frontend: React + Vite or Next.js (SPA)
- Backend: Node.js + TypeScript (Express or Fastify) or Python (FastAPI)
- DB: PostgreSQL (cloud-hosted) or Firebase Realtime
- Real-time sync: Socket.io or Firebase Realtime
- Encryption: crypto (Node.js) or libsodium for AES-256 vault
- Browser extension: Chrome extensions API (Manifest v3)
- Desktop tracker: Electron or native agents (Swift for macOS, C# for Windows)
- Mobile tracker: React Native or native apps (Swift/Kotlin)
- Auth: Device-id based (QR code pairing), no email required
- Monitoring SDKs: GitHub API, CI/CD webhooks (GitHub Actions, GitLab CI, Jenkins, etc.)
- **Ollama**: local LLM runtime on `:11434`
- **LLM Integration**: node-fetch or axios to call Ollama API
- **Optional**: Langchain.js for advanced prompting, vector DB (Pinecone/Milvus) for semantic search

## Tasks & Estimates (rough)
- Device registry & multi-device sync: 4-5 days
- Password Vault (encryption, sync): 3-4 days
- Browser extension + auto-fill: 3-4 days
- Desktop tracker (macOS/Windows): 4-5 days
- Activity aggregation & sync: 3-4 days
- GitHub + Google Calendar integration: 3-4 days
- **Project Monitoring & Alert Engine: 4-6 days**
- **Ollama chatbot integration: 2-3 days**
- **Basic idea extraction logic: 3-4 days**
- **Auto-project file generation: 2-3 days**
- Planner & scheduler: 4-6 days
- Dashboard & UI: 5-7 days
- Alert Console & Monitoring UI: 3-4 days
- Chat UI & real-time sync: 2-3 days
- Tests & CI: 3-5 days

### Phase 2 Tasks
- Advanced extraction + multi-turn analysis: 4-5 days
- Auto-project generation refining: 2-3 days
- Chat vector embeddings + search: 3-4 days

## Testing & QA
- Unit tests for adapters and core logic
- Integration tests (mocked API responses)
- E2E on critical user flows

## Deployment & CI/CD
- Set up GitHub Actions for CI
- Staging environment mirrors production
- Monitor via Prometheus / Grafana and Sentry

## Next Steps (immediately actionable)
1. Choose backend stack: Node/TS + Firebase or Node/TS + AWS or Python/FastAPI + Postgres
2. Decide on cloud hosting: Firebase, Heroku, AWS, or self-hosted
3. Design device registration QR code flow
4. Design AES-256 vault encryption strategy (per-device keys)
5. Plan alert monitoring integrations (GitHub API, CI/CD webhooks, etc.)
6. Scaffold repo with:
   - Device registration and pairing (QR code generation)
   - Vault schema and encryption layer
   - Alert monitoring API
   - Cloud DB setup
   - Real-time sync layer
7. Start with browser extension scaffold (Chrome Manifest v3)
8. Build desktop tracker for macOS
9. Integrate first API (GitHub) + set up monitoring
