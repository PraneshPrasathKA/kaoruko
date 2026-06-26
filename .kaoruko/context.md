# Project Context: personal agent

The core cognitive orchestrator for **Kaoruko**, serving as the local intelligence pipeline, telemetry classifier, and context indexing engine.

---

## 🎯 Core Role & Operations
- **Privacy First**: Engineered for secure, zero-dependency, offline-first execution, keeping developer workflow analytics strictly confidential.
- **Intent Router**: Low-latency telemetry classification using lightweight local models mapping system processes to structured action categories.
- **Context Synthesis**: Integrates semantic vector memory buffers via Supabase `pgvector` to inject high-relevancy local file context into active LLM prompt templates.

---

## 🔒 Telemetry & Security Boundary
- **Read-Only AI Principle**: Kaoruko only observes the workspace telemetry streams. Automatic code modification is restricted and must strictly occur under direct, explicit developer authorizations.
- **Path Isolation Container**: AI file operations must strictly remain isolated within the designated `C:\Project\personal agent\.kaoruko\` sandbox container.

---

## 💻 Local Workspace Configuration
- **Local Host Root**: `C:\Project\personal agent`
- **Telemetry Tracker status**: **Operational**
- **Developer GitHub Profile**: [PraneshPrasathKA](https://github.com/PraneshPrasathKA)

---

## 🛠️ Environmental Tech Stack
*   **Frontend**: Next.js 15+ Operational Dashboard (compiles offline with localized system fallbacks).
*   **Database**: Supabase PostgreSQL with `pgvector` enabled for indexing local context files.
*   **Local AI Brain**: Ollama instance executing local Qwen 2.5 (3B) models offline.
*   **File Activity Engine**: Node.js background daemon utilizing `chokidar` to capture developer files operations.
*   **Process Tracker**: Windows CLI `tasklist` scanning logic mapping active VS Code sessions.