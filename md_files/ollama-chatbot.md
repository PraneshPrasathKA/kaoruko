# Ollama Self-Hosted AI Chatbot Integration

## Overview
Build a self-hosted AI chatbot using **Ollama** that integrates directly into your Personal Assistant. This is your private, cost-free idea capture and chat-to-project generation engine.

---

## Why Ollama Instead of ChatGPT?

| Aspect | Ollama (Local) | ChatGPT API (Cloud) |
|--------|---|---|
| **Cost** | Free (pay for hardware) | $0.002/1K tokens (~$1-5/month) |
| **Privacy** | All data on your device | Data sent to OpenAI servers |
| **Speed** | 3-10 sec/response | 1-2 sec/response |
| **Control** | Full (can fine-tune models) | Limited (API only) |
| **Data Retention** | Forever locally | Deleted per policy |
| **Availability** | Offline capable | Requires internet |
| **Model Choice** | Pick from open-source options | GPT-4/3.5 only |

**Best for this project**: Ollama (because all your ideas stay private, and chat history integrates directly into the system)

---

## How Ollama Works

Ollama is a container runtime for large language models. Think of it like Docker for AI models.

1. **Install Ollama** on your machine
2. **Pull a model** (download weights): `ollama pull llama2`
3. **Run the model** locally: Ollama serves it on `http://localhost:11434`
4. **Your app sends HTTP requests** to Ollama with messages
5. **Ollama sends back responses** (streaming or full)

---

## Model Selection Guide

### Recommended for this project: **Mistral 7B**

| Model | Size | Speed | Quality | GPU | Best For |
|-------|------|-------|---------|:-:|---|
| **Mistral 7B** ⭐ | 4.1GB | ⚡⚡⚡ Fast | ⭐⭐⭐ Good | No | Default choice, balanced |
| Llama 2 7B | 3.8GB | ⚡⚡⚡ Fast | ⭐⭐⭐ Good | No | Alternative to Mistral |
| Neural Chat 7B | 4.1GB | ⚡⚡⚡ Fast | ⭐⭐⭐ Good | No | Optimized for chat |
| Orca 2 7B | 3.6GB | ⚡⚡⚡ Fast | ⭐⭐⭐ Good (reasoning) | No | Better logic/analysis |
| Llama 2 13B | 7.4GB | ⚡⚡ Medium | ⭐⭐⭐⭐ Great | Optional (8GB) | Better quality, slower |

**Decision tree:**
- "I just want something working quickly" → **Mistral 7B**
- "I want the best quality" → **Llama 2 13B** (if you have GPU)
- "I need reasoning for project analysis" → **Orca 2 7B**
- "I want chat optimized" → **Neural Chat 7B**

---

## Installation & Setup

### Step 1: Install Ollama
```bash
# macOS
brew install ollama

# Linux
curl https://ollama.ai/install.sh | sh

# Windows
Download from https://ollama.ai
```

### Step 2: Pull a Model
```bash
# Pull Mistral (recommended)
ollama pull mistral

# Or Llama 2
ollama pull llama2

# Or another model
ollama pull neural-chat
```

### Step 3: Run Ollama
```bash
ollama serve
# Ollama now runs on http://localhost:11434
```

### Step 4: Test It
```bash
curl http://localhost:11434/api/generate -d '{
  "model": "mistral",
  "prompt": "Why is the sky blue?",
  "stream": false
}'
```

---

## Integration with Personal Assistant

### Backend API Layer

Your backend (Node.js or Python) should:

1. **Accept chat messages** from the frontend
2. **Call Ollama API** for response generation
3. **Store conversation** in PostgreSQL
4. **Extract ideas** using a secondary LLM call
5. **Generate project files** from extracted intent

### Example: Node.js Backend

```typescript
// api/chat.ts
import fetch from 'node-fetch';

async function chatWithOllama(userMessage: string, model: string = 'mistral') {
  const response = await fetch('http://localhost:11434/api/generate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({
      model: model,
      prompt: userMessage,
      stream: false,
    }),
  });

  const data = await response.json();
  return data.response;
}

// Store conversation
async function storeChat(userId: string, userMessage: string, assistantResponse: string) {
  await db.query(
    'INSERT INTO chats (user_id, user_message, assistant_response, created_at) VALUES ($1, $2, $3, NOW())',
    [userId, userMessage, assistantResponse]
  );
}

// Extract ideas from chat
async function extractProjectIdea(conversationText: string) {
  const extractionPrompt = `
Analyze this conversation and extract a project idea.
Return JSON with: { title, type, goals, tasks, timeline, risks }

Conversation:
${conversationText}

Return only valid JSON.
`;

  const result = await chatWithOllama(extractionPrompt);
  return JSON.parse(result);
}
```

### Frontend Chat UI

```typescript
// components/Chat.tsx
import { useState } from 'react';

export default function Chat() {
  const [messages, setMessages] = useState<Array>([]);
  const [input, setInput] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSendMessage() {
    const userMessage = input;
    setInput('');
    setMessages([...messages, { role: 'user', content: userMessage }]);
    setLoading(true);

    const response = await fetch('/api/chat', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ message: userMessage }),
    });

    const { response: assistantMessage, projectIdea } = await response.json();

    setMessages(prev => [...prev, { role: 'assistant', content: assistantMessage }]);
    setLoading(false);

    if (projectIdea) {
      // Auto-create project file
      await createProject(projectIdea);
    }
  }

  return (
    <div className="chat-container">
      <div className="messages">
        {messages.map((msg, i) => (
          <div key={i} className={`message ${msg.role}`}>
            {msg.content}
          </div>
        ))}
      </div>
      <input value={input} onChange={e => setInput(e.target.value)} />
      <button onClick={handleSendMessage} disabled={loading}>Send</button>
    </div>
  );
}
```

---

## Chat-to-Project Workflow

### Example Conversation

```
User: "I want to build a personal habit tracker app"
Ollama: "That sounds interesting! What platforms would you like to target? Mobile, web, or both?"

User: "Mobile first, on iOS and Android"
Ollama: "Good choice. What habit categories do you want to track? Health, productivity, learning?"

User: "All three. Also need reminders and streak tracking"
Ollama: "Great features. That's a solid MVP. Timeline: 3 months?"

User: "Yeah, 3 months for MVP, then expansion"
[System analyzes conversation]

Auto-generated files:
✓ project.md (summary, goals)
✓ prd.md (features, requirements)
✓ workflow.md (phases, timeline)
✓ notes.md (brainstorming)
✓ chat_link (reference to conversation)
```

### Automatic Extraction

After each user message, run:

```typescript
async function autoExtractIdea(newMessage: string, conversationHistory: string) {
  const prompt = `
Based on this conversation, is the user describing a project idea?
If yes, extract: title, type (product/feature/research), goals (list), tasks (list), timeline, risks.
If no, return { isIdea: false }

Conversation:
${conversationHistory}
New message: ${newMessage}

Return JSON only.
`;

  const result = await chatWithOllama(prompt);
  const parsed = JSON.parse(result);

  if (parsed.isIdea) {
    // Create project file
    await createProjectFromExtraction(parsed);
    
    // Show to user: "I detected a project idea..."
    return parsed;
  }
  return null;
}
```

---

## Database Schema for Chats

Add these tables to your Postgres schema:

```sql
-- Store conversations
CREATE TABLE chats (
  id UUID PRIMARY KEY,
  user_id UUID REFERENCES user(id),
  title varchar,           -- Auto-generated title
  model varchar,           -- which Ollama model was used
  created_at timestamp,
  updated_at timestamp
);

-- Store individual messages
CREATE TABLE chat_messages (
  id UUID PRIMARY KEY,
  chat_id UUID REFERENCES chats(id),
  role varchar,            -- 'user' or 'assistant'
  content text,
  tokens_used int,
  created_at timestamp
);

-- Extract ideas detected from chats
CREATE TABLE extracted_ideas (
  id UUID PRIMARY KEY,
  chat_id UUID REFERENCES chats(id),
  project_id UUID REFERENCES projects(id),
  title varchar,
  type varchar,            -- project, feature, research, task
  goals text[],
  tasks text[],
  timeline varchar,
  risks text[],
  confidence numeric,      -- 0-1, how sure was the extraction
  created_at timestamp
);

-- Vector embeddings for semantic search (optional)
CREATE TABLE chat_embeddings (
  id UUID PRIMARY KEY,
  chat_id UUID REFERENCES chats(id),
  embedding vector(384),   -- 384-dim embedding (using sentence-transformers)
  created_at timestamp
);
```

---

## Challenges & Solutions

| Challenge | Solution |
|-----------|----------|
| **Slow responses (3-10 sec)** | Cache common queries; preload models; use smaller model (7B) |
| **GPU limited** | Use CPU (7B models run fine); accept latency; batch requests |
| **Model quality** | Start with Mistral/Llama 2; fine-tune for your use case later |
| **Context limit (2K-4K tokens)** | Summarize old messages; keep recent context only |
| **Extraction accuracy** | Test prompts; iterate based on failures; log extraction quality |
| **Offline model serving** | Ollama requires internet to download models initially; then fully offline |

---

## Implementation Timeline

| Task | Duration | Priority |
|------|----------|----------|
| Ollama setup + model selection | 1 day | P0 |
| Backend API integration | 2-3 days | P0 |
| Chat UI in dashboard | 2-3 days | P0 |
| Idea extraction logic | 3-4 days | P1 |
| Auto-project generation | 2-3 days | P1 |
| Multi-turn conversation context | 2-3 days | P1 |
| Testing + extraction tuning | 3-5 days | P2 |
| **Total for MVP** | **2-3 weeks** | |

---

## Recommended Next Steps

1. **Install Ollama** and test with Mistral 7B
2. **Test quality**: have a 5-message conversation, judge response quality
3. **Build backend** to call Ollama API
4. **Create chat UI** in dashboard
5. **Implement extraction** logic to detect ideas
6. **Auto-generate projects** from extracted ideas
7. **Iterate**: refine extraction prompts based on real conversations

---

## Cost Comparison: Ollama vs ChatGPT

**Ollama (Self-Hosted):**
- One-time: $500-2000 for decent laptop/GPU
- Monthly: $0 (electricity ~$5-10 if heavy usage)
- Per-request: Free
- **5-year cost: $500-2000 + electricity**

**ChatGPT API (Cloud):**
- One-time: $0
- Per-request: ~$0.002 per 1K tokens (200 tokens = $0.0004)
- 1000 chats/month = ~$5/month
- **5-year cost: ~$300**

**Recommendation:** Start with Ollama. If it's too slow or quality is poor, switch to ChatGPT API (easy one-line change in backend).

---

## Privacy & Data Ownership

With Ollama:
- ✅ All conversations stay on your device
- ✅ No third-party server access
- ✅ Encrypted storage in your database
- ✅ Full export/backup capability
- ✅ Can be used offline (after initial model download)

---

## Advanced: Fine-Tuning Custom Models

Later, if you want to improve extraction quality:
1. Log all extraction failures
2. Use Ollama's fine-tuning API
3. Train a custom model optimized for your use case (project extraction)
4. Deploy the fine-tuned model in Ollama

This is optional but powerful for scaling.
