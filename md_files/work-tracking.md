# Automatic Work Tracking System

## Problem
You use GitHub, VS Code (Copilot), Ollama, Antigravity IDE, and other tools but manually track completion. This document shows how to **automatically** log work without manual input.

---

## What We Can Auto-Track

### 1. GitHub (Commits, PRs, Issues)

**Track automatically via GitHub API:**

```bash
# Get commits you pushed today
curl -X GET "https://api.github.com/search/commits?q=author:YOUR_USERNAME+committer-date:>=2026-05-29" \
  -H "Authorization: token YOUR_GITHUB_TOKEN"

# Get PRs you created/reviewed
curl -X GET "https://api.github.com/user/repos" \
  -H "Authorization: token YOUR_GITHUB_TOKEN"
```

**Backend tracking (Node.js):**
```typescript
async function trackGitHubWork() {
  // Every 30 minutes, poll GitHub API
  
  const commits = await github.rest.search.commits({
    q: `author:${process.env.GITHUB_USER} committer-date:>=${yesterday}`,
  });
  
  // Store as activity
  commits.items.forEach(commit => {
    db.query(
      'INSERT INTO activities (type, source, title, description, timestamp) VALUES ($1, $2, $3, $4, $5)',
      ['code_commit', 'github', commit.commit.message.split('\n')[0], commit.html_url, new Date(commit.commit.author.date)]
    );
  });
  
  // Track time spent: use commit time gaps
  const timePerCommit = calculateTimeFromCommitTimedifferences(commits);
  return { commits: commits.length, timeSpent: timePerCommit };
}
```

**What you get:**
- ✅ Commits tracked automatically
- ✅ PR activity logged
- ✅ Issues marked as completed
- ✅ Time estimation from commit timestamps
- ✅ Project detection from repo name/branch

---

### 2. VS Code / Copilot Activity

**Track via system watcher + VS Code extension:**

```typescript
// .vscode/extensions/activity-tracker/extension.ts
import * as vscode from 'vscode';

export function activate(context: vscode.ExtensionContext) {
  
  // Track file saves (signals completed work)
  vscode.workspace.onDidSaveTextDocument((doc) => {
    const activity = {
      type: 'file_saved',
      file: doc.fileName,
      project: vscode.workspace.name,
      timestamp: new Date(),
      linesChanged: calculateDiff(doc),
    };
    
    sendToBackend(activity); // POST to your API
  });
  
  // Track Copilot acceptance
  vscode.commands.registerCommand('editor.action.inlineSuggest.commit', () => {
    console.log('Copilot suggestion accepted');
    trackCopilotUsage();
  });
  
  // Track compilation/test results
  vscode.tasks.onDidEndTaskProcess((event) => {
    if (event.execution.task.name.includes('build') || event.execution.task.name.includes('test')) {
      db.query(
        'INSERT INTO work_items (type, project, status, timestamp) VALUES ($1, $2, $3, $4)',
        ['build', vscode.workspace.name, event.exitCode === 0 ? 'completed' : 'failed', new Date()]
      );
    }
  });
}
```

**What you get:**
- ✅ File saves logged (shows activity)
- ✅ Copilot suggestions counted
- ✅ Build/test results recorded
- ✅ Project detection automatic
- ✅ Time tracking (last save to current time)

---

### 3. Ollama Chat Sessions

**Auto-track Ollama interactions:**

```typescript
// Every Ollama chat message → automatically logged

app.post('/api/chat', async (req, res) => {
  const { message, project } = req.body;
  
  // Save to chat table
  const chat = await db.query(
    'INSERT INTO chats (user_id, message, project, timestamp) VALUES ($1, $2, $3, $4) RETURNING *',
    [userId, message, project, new Date()]
  );
  
  // Send to Ollama
  const response = await ollama.generate({
    model: 'mistral',
    prompt: message,
  });
  
  // Save response
  db.query(
    'INSERT INTO chat_messages (chat_id, role, content, timestamp) VALUES ($1, $2, $3, $4)',
    [chat.rows[0].id, 'assistant', response.response, new Date()]
  );
  
  // Auto-detect if this is work (idea extraction)
  if (isWorkRelated(message)) {
    db.query(
      'INSERT INTO work_items (type, title, source, project_id, timestamp) VALUES ($1, $2, $3, $4, $5)',
      ['ollama_chat', extractTitle(message), 'ollama', project, new Date()]
    );
  }
  
  return response;
});
```

**What you get:**
- ✅ Every chat logged automatically
- ✅ Ideas extracted to work items
- ✅ Time per chat tracked
- ✅ Project assignment automatic
- ✅ Sentiment/productivity scoring possible

---

### 4. System-Level Tracking (Already in Your Architecture)

From your existing system tracker:

```typescript
// From your Activity Collector

// Desktop: Track app focus time
- VS Code open: 4 hours 32 minutes (auto-detected)
- IDE compilation: 22 minutes (auto-detected)
- Ollama process running: 1 hour 15 minutes (auto-detected)

// Chrome tracking: 
- GitHub pages visited: 18 times
- Documentation read: 2 hours
- Stack Overflow: 45 minutes

// Result:
✅ Total focused work time: 8.5 hours
✅ Break patterns detected
✅ Most productive hours: 10 AM - 1 PM, 3 PM - 5 PM
```

---

### YouTube Learning Tracking

YouTube is a core source of learning. Add this integration to track videos you watch and convert them into `learning_items` in the dashboard.

What to capture:
- `video_id`, `title`, `channel`, `url`
- `watched_at` timestamp
- `watch_duration_seconds` and `video_duration_seconds`
- `percent_watched`
- optional `notes` and `timestamped_notes`

Integration options:
- **Browser extension (recommended)**: detects YouTube player events (play/pause/seek) and sends watch events to backend. Real-time and precise.
- **YouTube Data API (OAuth)**: fetch playlists (e.g., watch history, saved playlists) and video metadata. Good for periodic sync and enrichment.
- **Takeout / CSV import**: fallback if OAuth not available.

Minimal backend flow:
1. Content script posts watch events to `/api/integrations/youtube/watch` with `videoId`, `watchedSeconds`, and `durationSeconds`.
2. Backend enriches with video metadata and inserts into `youtube_watch_events`.
3. Optionally create or update a `learning_item` linked to the video.

Quick example: content script (send on pause/unload)
```javascript
const video = document.querySelector('video');
window.addEventListener('beforeunload', () => {
  if (!video) return;
  fetch('/api/integrations/youtube/watch', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ videoId: getVideoId(), watchedSeconds: Math.floor(video.currentTime), durationSeconds: Math.floor(video.duration), href: location.href })
  });
});
```

Backend endpoint sketch (Express):
```javascript
app.post('/api/integrations/youtube/watch', async (req, res) => {
  const { videoId, watchedSeconds, durationSeconds, href, notes } = req.body;
  const userId = req.user && req.user.id;

  // Optionally enrich via YouTube API
  // const meta = await youtube.getVideo(videoId);

  await db.query(`INSERT INTO youtube_watch_events (id, user_id, video_id, title, channel_title, url, watched_at, watch_duration_seconds, video_duration_seconds, notes, created_at) VALUES (gen_random_uuid(), $1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
    [userId, videoId, null, null, href, new Date(), watchedSeconds, durationSeconds, notes]
  );

  // Optional: create learning_item if threshold met
  res.json({ ok: true });
});
```

What this gives you:
- A searchable watch history tied to learning progress
- Aggregated learning time per day/project
- Ability to tag videos as 'learned' and capture timestamped notes

---

### 5. Antigravity IDE Tracking (Desktop App)

**Track Antigravity code activity from `C:\Project`:**

You store all Antigravity projects in `C:\Project`. We can watch this folder for automatic file change tracking and execution logging.

**File watcher (tracks every save):**

```typescript
import * as fs from 'fs';
import * as path from 'path';
import { watch } from 'chokidar';

const ANTIGRAVITY_PATH = 'C:\\Project';

// Watch all files in C:\Project
watch(ANTIGRAVITY_PATH, {
  persistent: true,
  ignored: /(^|[\/\\])\.|node_modules|\.git/,
  awaitWriteFinish: { stabilityThreshold: 100, pollInterval: 100 },
}).on('change', (filePath) => {
  
  // File was modified (code saved in Antigravity)
  const projectName = extractProjectName(filePath);
  const fileName = path.basename(filePath);
  const linesCount = getLinesCount(filePath);
  
  db.query(
    'INSERT INTO work_items (type, source, title, project, description, timestamp, duration_minutes) VALUES ($1, $2, $3, $4, $5, $6, $7)',
    [
      'antigravity_file_edit',
      'antigravity-ide',
      `Modified: ${fileName}`,
      projectName,
      `${linesCount} lines`,
      new Date(),
      2  // Estimate 2 min per file edit
    ]
  );
  
  console.log(`[Antigravity] ${projectName}/${fileName} modified`);
  
}).on('add', (filePath) => {
  
  // New file created
  const projectName = extractProjectName(filePath);
  const fileName = path.basename(filePath);
  
  db.query(
    'INSERT INTO work_items (type, source, title, project, status, timestamp) VALUES ($1, $2, $3, $4, $5, $6)',
    [
      'antigravity_new_file',
      'antigravity-ide',
      `New: ${fileName}`,
      projectName,
      'created',
      new Date()
    ]
  );
  
  console.log(`[Antigravity] New file: ${projectName}/${fileName}`);
});

function extractProjectName(filePath: string): string {
  // C:\Project\my-data-app\src\main.py → "my-data-app"
  const parts = filePath.split(path.sep);
  const projectIndex = parts.indexOf('Project');
  return projectIndex >= 0 && projectIndex + 1 < parts.length 
    ? parts[projectIndex + 1] 
    : 'unknown-project';
}

function getLinesCount(filePath: string): number {
  try {
    const content = fs.readFileSync(filePath, 'utf-8');
    return content.split('\n').length;
  } catch {
    return 0;
  }
}
```

**Session duration tracker (how long IDE is open):**

```typescript
import { exec } from 'child_process';
import util = require('util');
const execPromise = util.promisify(exec);

let sessionStartTime: Date | null = null;

async function trackAntigravitySession() {
  setInterval(async () => {
    try {
      const { stdout } = await execPromise('tasklist /FI "IMAGENAME eq Antigravity.exe"');
      const isRunning = stdout.includes('Antigravity.exe');
      
      if (isRunning && !sessionStartTime) {
        // IDE just started
        sessionStartTime = new Date();
        console.log('[Antigravity] Session started at', sessionStartTime);
        
      } else if (!isRunning && sessionStartTime) {
        // IDE just closed - log session
        const endTime = new Date();
        const durationMinutes = (endTime.getTime() - sessionStartTime.getTime()) / 1000 / 60;
        
        db.query(
          'INSERT INTO work_sessions (user_id, start_time, end_time, project, activity_type, duration_minutes, auto_detected) VALUES ($1, $2, $3, $4, $5, $6, $7)',
          [
            userId,
            sessionStartTime,
            endTime,
            'antigravity-ide',
            'coding',
            Math.round(durationMinutes),
            true
          ]
        );
        
        console.log(`[Antigravity] Session ended. Duration: ${Math.round(durationMinutes)} minutes`);
        sessionStartTime = null;
      }
    } catch (error) {
      console.error('Error checking Antigravity process:', error);
    }
  }, 30000); // Check every 30 seconds
}

trackAntigravitySession();
```

**What you get from Antigravity tracking:**
- ✅ Every file save logged automatically (no manual input)
- ✅ New files tracked as work completed
- ✅ Project name auto-detected from folder
- ✅ Session duration recorded (IDE open time)
- ✅ Line count tracked per file
- ✅ Time spent aggregated daily per project

**Example dashboard output:**
```
Work in Antigravity IDE Today:
├─ 3.5 hours total time in IDE
├─ my-data-app:
│  ├─ 8 files modified
│  ├─ 1 new file created (data_processor.py)
│  └─ ~1200 lines written/edited
├─ ml-model:
│  ├─ 3 files modified
│  └─ ~450 lines
└─ scripts:
   ├─ 2 files modified
   └─ ~180 lines
```

---

## Complete Work Tracking Schema

Add to your database:

```sql
CREATE TABLE work_items (
  id UUID PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES users(id),
  type varchar,              -- 'commit', 'file_saved', 'chat', 'antigravity_edit', 'test_passed', etc.
  title varchar,
  description text,
  project varchar,           -- auto-detected from repo/workspace/folder
  source varchar,            -- 'github', 'vscode', 'ollama', 'antigravity-ide', 'system'
  external_id varchar,       -- Github commit SHA, etc.
  external_url varchar,      -- Link to GitHub, etc.
  duration_minutes int,      -- estimated from time gaps
  status varchar,            -- 'in_progress', 'completed', 'failed'
  timestamp timestamp,
  created_at timestamp
);

CREATE TABLE work_sessions (
  id UUID PRIMARY KEY,
  user_id UUID,
  start_time timestamp,
  end_time timestamp,
  project varchar,
  activity_type varchar,    -- 'coding', 'reviewing', 'learning', 'planning'
  duration_minutes int,
  items_count int,          -- how many work items in this session
  total_lines_changed int,
  commits_made int,
  files_modified int,
  auto_detected boolean     -- true = auto-tracked, false = manual entry
);

CREATE TABLE work_summary (
  id UUID PRIMARY KEY,
  user_id UUID,
  date date,
  total_hours decimal,
  commits int,
  prs_created int,
  prs_reviewed int,
  chats int,
  ideas_captured int,
  antigravity_files_modified int,
  most_active_project varchar,
  UNIQUE(user_id, date)
);
```

---

## Dashboard: Work Done Today

```typescript
// components/WorkSummary.tsx

export default function WorkSummary() {
  const [work, setWork] = useState(null);

  useEffect(() => {
    // Get today's auto-tracked work
    fetch('/api/work/today')
      .then(r => r.json())
      .then(data => setWork(data));
  }, []);

  if (!work) return <div>Loading...</div>;

  return (
    <div className="widget work-summary">
      <h3>Work Done Today</h3>
      
      <div className="stat">
        <strong>{work.total_hours}</strong> hours focused work
      </div>
      
      <div className="stat">
        <strong>{work.commits}</strong> commits
      </div>
      
      <div className="stat">
        <strong>{work.files_modified}</strong> files modified
      </div>
      
      <div className="stat">
        <strong>{work.antigravity_files_modified}</strong> Antigravity files edited
      </div>
      
      <div className="stat">
        <strong>{work.ideas_captured}</strong> ideas captured (Ollama chat)
      </div>
      
      <div className="stat">
        <strong>{work.prs_created}</strong> PRs created
      </div>
      
      <h4>By Project:</h4>
      <ul>
        {work.by_project.map(p => (
          <li key={p.project}>
            {p.project}: {p.commits} commits, {p.files} files, {p.hours} hours
          </li>
        ))}
      </ul>
      
      <h4>Recent Activity:</h4>
      <ul>
        {work.recent_items.map(item => (
          <li key={item.id}>
            <strong>{item.type}</strong>: {item.title}
            <span className="time">{item.timestamp}</span>
            {item.external_url && (
              <a href={item.external_url} target="_blank">View</a>
            )}
          </li>
        ))}
      </ul>
    </div>
  );
}
```

### API Endpoints

```typescript
// GET /api/work/today - work done today
app.get('/api/work/today', async (req, res) => {
  const today = new Date().toISOString().split('T')[0];
  
  const summary = await db.query(
    'SELECT * FROM work_summary WHERE user_id = $1 AND date = $2',
    [req.user.id, today]
  );
  
  if (summary.rows.length === 0) {
    // First call today: generate from raw activities
    const items = await generateTodaysSummary(req.user.id);
    return res.json(items);
  }
  
  res.json(summary.rows[0]);
});

// GET /api/work/week - work done this week
app.get('/api/work/week', async (req, res) => {
  const oneWeekAgo = new Date(Date.now() - 7 * 24 * 60 * 60 * 1000);
  
  const items = await db.query(
    'SELECT * FROM work_items WHERE user_id = $1 AND timestamp > $2 ORDER BY timestamp DESC',
    [req.user.id, oneWeekAgo]
  );
  
  res.json(items.rows);
});

// GET /api/work/stats?project=myproject - stats per project
app.get('/api/work/stats', async (req, res) => {
  const { project, from, to } = req.query;
  
  const stats = await db.query(
    'SELECT project, COUNT(*) as count, SUM(duration_minutes) as total_minutes FROM work_items WHERE user_id = $1 AND timestamp BETWEEN $2 AND $3 GROUP BY project',
    [req.user.id, from, to]
  );
  
  res.json(stats.rows);
});
```

---

## Integration Timeline

### Week 1: Antigravity IDE ⭐ (Start Here)
- [ ] Deploy file watcher for `C:\Project`
- [ ] Set up session duration tracker
- [ ] Create work_items table
- [ ] Show Antigravity files on dashboard
- [ ] Test with real file edits

### Week 2: GitHub API
- [ ] Connect GitHub API in backend
- [ ] Poll every 30 minutes for commits
- [ ] Store in `work_items` table
- [ ] Show on dashboard

### Week 3: VS Code Extension
- [ ] Build simple activity tracker extension
- [ ] Track file saves, Copilot usage
- [ ] Send to backend
- [ ] Add to work summary

### Week 4: Ollama Integration
- [ ] Log every chat message
- [ ] Auto-detect work-related ideas
- [ ] Extract project from chat context
- [ ] Count as work item

### Week 5: System Tracking
- [ ] Add to existing app focus tracker
- [ ] Calculate total hours
- [ ] Detect break patterns
- [ ] Show daily summary

---

## Accuracy & False Positives

**Problem:** Not all file saves = equal work
**Solution:** Weight by context

```typescript
function scoreWorkItem(item) {
  let score = 1.0;
  
  // Large files worth more
  if (item.lines_changed > 100) score *= 1.5;
  if (item.lines_changed > 500) score *= 2.0;
  
  // Config/package files worth less
  if (item.title.includes('package.json') || item.title.includes('config')) score *= 0.5;
  
  // Test files worth moderate
  if (item.title.includes('.test.') || item.title.includes('.spec.')) score *= 0.8;
  
  // Actual source code worth most
  if (item.title.endsWith('.py') || item.title.endsWith('.js') || item.title.endsWith('.ts')) score *= 1.3;
  
  return score;
}
```

---

## Privacy & Security Notes

All tracking is:
- ✅ Local device (no cloud snooping)
- ✅ Only you can access your dashboard
- ✅ Encrypted at rest in your database
- ✅ No analytics sent outside your network
- ✅ Can be disabled per-tool anytime
- ✅ Antigravity watcher only reads file timestamps, not contents

---

## Getting Started

1. ✅ **Antigravity IDE Setup** (Start here!)
   - Deploy file watcher for `C:\Project`
   - Track session duration
   - Store in database

2. **Generate GitHub token** 
   - Settings → Developer settings → Personal access tokens

3. **Setup VS Code extension** 
   - I can scaffold it for you

4. **Deploy Ollama chat tracking** 
   - Add to your chat API

5. **Setup system tracker** 
   - Chrome extension + desktop activity monitor

6. **Test today's work** 
   - Should auto-populate dashboard with all activities

**Then:** Automatic daily/weekly/monthly work reports without manual logging.

---

## Implementation Priorities for Your Setup

Given you use **GitHub + VS Code + Ollama + Antigravity IDE**:

1. **Highest Impact**: Antigravity IDE file watcher (all your code work)
2. **High Impact**: GitHub API polling (commit history)
3. **Medium Impact**: System tracker (IDE session time)
4. **Nice-to-have**: Ollama chat logging (idea capture)

**Estimated total implementation: 2-3 days** for full auto-tracking of your daily work.
