# Integration Methods & Data Collection Strategies

## Overview
This document outlines how to integrate 6 major platforms into the Personal Digital Assistant and extract data about your activity, messaging, media consumption, and gaming.

---

## 1. Gmail Integration

### Method
- **Primary**: Gmail API (OAuth 2.0 via Google Cloud)
- **Secondary**: IMAP polling (lightweight but slower)

### Data Collected
- Email metadata: sender, subject, timestamp, duration to read/reply
- Labels and folders (work, personal, spam status)
- Time spent reading emails
- Attachment tracking

### Implementation Steps
1. Create Google Cloud project
2. Enable Gmail API
3. Get OAuth credentials (can add redirect URI for your app)
4. Store encrypted refresh token in vault
5. Poll every 5-10 min for new emails
6. Extract: message ID, headers, read/unread status, timestamp

### Challenges
- API rate limit: 250 requests/user/day
- Cannot directly read email body (privacy), only metadata
- OAuth token refresh needed
- Complexity: **Medium**

### Permission Scopes Needed
```
https://www.googleapis.com/auth/gmail.readonly
https://www.googleapis.com/auth/gmail.metadata
```

---

## 2. YouTube Integration

### Method
- **Primary**: YouTube Data API v3
- **Secondary**: Browser extension (track watch history locally)

### Data Collected
- Videos watched (title, duration, channel)
- Time spent watching
- Watch history timeline
- Subscriptions (optional)
- Comments posted

### Implementation Steps
1. Create Google Cloud project (can reuse Gmail project)
2. Enable YouTube Data API v3
3. Get API key or OAuth credentials
4. Poll activity endpoint every 10 min
5. Extract: video ID, title, duration, timestamp, channel name

### Challenges
- Default quota: 10,000 units/day (reasonable for personal use)
- API cannot get real-time watch events; uses watch history timeline
- Browser extension provides better real-time tracking
- No direct way to get time-spent data; estimate from video duration
- Complexity: **Low-Medium**

### Permission Scopes Needed
```
https://www.googleapis.com/auth/youtube.readonly
```

---

## 3. Instagram Integration

### Method
- **Primary**: Meta Graph API (Instagram)
- **Secondary**: Browser extension (Instagram.com scraped data)
- **Tertiary**: Screen tracking (detect app active, if data not available)

### Data Collected
- Posts viewed (timeline)
- Stories viewed
- Time spent on app
- DM activity (limited by API)
- Likes and follows

### Implementation Steps
1. Create Meta/Facebook app
2. Apply for Instagram Graph API access (business account required for API)
3. For personal account: use browser extension to track Instagram.com visits + app tracking
4. Browser extension detects Instagram app active on phone (via notification tracking)
5. Extract: timestamps, duration, type of activity (posts, stories, DMs)

### Challenges
- **Major limitation**: Instagram Graph API requires business account; personal accounts cannot use it
- **Workaround**: Browser extension (track instagram.com visits) + mobile system tracker (detect app open)
- No API access to personal feed or activity
- DM API very limited
- Complexity: **High** (requires hybrid approach)

### Alternative: Data Tracking Approach
Since direct API is unavailable for personal accounts:
1. Browser extension: when on instagram.com, log timestamps + estimated duration
2. Mobile tracker: detect when Instagram app becomes active, track duration until app closes
3. Combine: treat as "Instagram session" with start/end time
4. Estimate: measure frequency and duration, but not granular activity

---

## 4. WhatsApp Integration

### Method
- **Primary**: WhatsApp Business API (business numbers only)
- **Secondary**: System tracker (detect app active) + Chrome extension
- **Tertiary**: Manual logging via shortcut

### Data Collected
- Message count (incoming/outgoing)
- Time spent on app
- Conversation frequency
- Status updates viewed

### Implementation Steps
1. For Business API: requires business phone number + approval from Meta
2. For personal account:
   - **Mobile tracker**: detect WhatsApp app active, log duration
   - **Chrome tracker**: detect when using WhatsApp Web, log duration
   - **Manual**: user can create quick notes "WhatsApp call with X, 30 min"
3. Aggregate: treat as "messaging session" with duration

### Challenges
- **Personal accounts cannot use API**
- WhatsApp Business API complex and requires business registration
- No way to get DM content, message count, or granular activity via API
- System tracker can only measure app-open time, not message content
- Complexity: **Very High** (limited options for personal use)

### Recommended Approach
Use system tracker only: track app "active" time, not message content

---

## 5. Chrome Browsing Data

### Method
- **Primary**: Chrome extension using Chrome Extension API
- **Secondary**: Chrome sync data via Google Takeout (export-only)
- **Tertiary**: System tracker observing active window title

### Data Collected
- URLs visited
- Page titles
- Time per website/domain
- Browser focus time
- Bookmarks (optional)
- Extensions installed

### Implementation Steps
1. Build Chrome extension (Manifest v3)
2. Request permissions: `<all_urls>`, `tabs`, `storage`, `alarms`
3. Use `chrome.tabs.onUpdated` and `chrome.tabs.onActivated` listeners
4. Track: domain, title, timestamp, duration
5. Send data to cloud every 5 minutes
6. Option: access Chrome sync data via Google Cloud (complex setup)

### Challenges
- Extension permissions visible to user; privacy concern if not transparent
- Cannot access other browser history (Firefox, Safari) directly
- `chrome.tabs.onActivated` fires on tab switch; need to calculate duration manually
- Data stored locally in Chrome extension storage, max ~10MB
- Complexity: **Low** (extension is straightforward)

### Permission Scopes Needed (Chrome Manifest v3)
```json
{
  "permissions": ["tabs", "scripting"],
  "host_permissions": ["<all_urls>"]
}
```

---

## 6. Gaming Details

### Method (varies by game)
- **Method A**: Game-specific API (Steam, Epic, Discord, etc.)
- **Method B**: System tracker (detect game process active)
- **Method C**: Screen recording + OCR (last resort)

### Data Collected
- Game name and session duration
- Achievements unlocked
- Performance metrics (FPS, playtime milestones)
- Multiplayer activity

### Implementation Steps

#### 6a. Steam Integration
1. Get Steam API key (free from Steamcommunity.com)
2. Use Steam User Stats API
3. Pull: games played, playtime hours, achievements, recent activity
4. Update every 30 min

#### 6b. Epic Games
- No public API for personal playtime
- Use system tracker: detect EpicGamesLauncher.exe active
- Log duration

#### 6c. Discord (gaming activity)
- Discord Rich Presence shows game played
- Use Discord.py or discord.js bot to listen to presence updates
- Track: game name, duration, rank/level if available

#### 6d. Consoles (PlayStation, Xbox)
- PlayStation: PSN API (limited, account-specific)
- Xbox: Xbox Live API (requires developer account)
- Fallback: system tracker on console (if networked)

#### 6e. System-Level Fallback
- TaskScheduler (Windows) + process monitoring: track game executables running
- Time Machine / Activity Monitor (macOS): log active process
- Parse `/proc` (Linux): track active processes

### Challenges
- Each game platform has different API availability
- Most games have NO public APIs for personal stats
- System tracker only measures "game.exe running" time, not in-game activity
- Anti-cheat software may block system trackers
- Privacy: game publishers may not allow data export
- Complexity: **Very High** (requires game-by-game analysis)

### Recommended Approach
1. **Steam**: API (straightforward)
2. **Epic/Console**: System tracker (process running time)
3. **Indie games**: Manual logging or system tracker
4. Combine all into "Gaming Session" with platform + duration

---

## 7. Samsung Phone Data

Yes, you can get useful data from a Samsung phone, but the method depends on what kind of data you want.

### Method
- **Primary**: Android companion app installed on the Samsung phone
- **Secondary**: Samsung Health / Google Fit APIs for health and activity
- **Secondary**: Android Usage Access API for app usage and screen time
- **Secondary**: Notification listener service for app notifications and message alerts
- **Secondary**: Accessibility service for foreground app detection and session timing
- **Tertiary**: Samsung Game Launcher / Game Booster observations for gaming sessions

### Data Collected
- App usage time by app
- Screen-on time and unlock sessions
- Foreground app sessions
- Notification activity
- Game play sessions and duration
- Health / movement data if Samsung Health is connected

### Implementation Steps
1. Build or install a companion app on the Samsung phone.
2. Request Android permissions:
  - Usage access
  - Notification access
  - Battery optimization exemption for background sync
3. Add a foreground service to collect app usage and send it to the backend.
4. Use Samsung Health or Google Fit if you want fitness/activity data.
5. If tracking games, read foreground app sessions and Game Launcher activity.
6. Sync everything to the dashboard in real time or in batches.

### Challenges
- Samsung phones run Android, so data access is possible, but only with user-granted permissions.
- You cannot directly read private app content from other apps unless the app provides an API.
- Deep game stats usually require game-specific APIs or manual/system tracking.
- Battery optimization can stop background tracking unless disabled for the app.
- Complexity: **Medium to High** depending on how deep you want the tracking to go.

### Recommended Approach
1. Use an Android companion app for Samsung phone usage tracking.
2. Use Usage Access + Notification Access for activity and alerting.
3. Use Samsung Health or Google Fit for health-related data.
4. For games, track foreground game time first, then add game-specific integrations later.

---

## 8. ChatGPT Chat Import and Idea-to-Project Flow

### Can it be done?
Yes, but with an important limit: the ChatGPT product does not expose your full chat history directly to external apps by default. The practical options are:
- **Manual share/export**: you copy a chat, export it, or paste selected messages into the system.
- **Dedicated idea chat**: you create a separate chat for project ideas and then send that transcript into the assistant.
- **Custom app using the OpenAI API**: if you build your own chat interface on top of the API, then every message can be stored and processed automatically.

### Method
- **Primary**: user shares a chat transcript or idea note into the system
- **Secondary**: upload/export of conversation text from a dedicated ChatGPT thread
- **Tertiary**: custom OpenAI API-based chat app with automatic capture and parsing

### What the system should do
- Detect whether a message is an **idea**, **task**, **project**, **note**, or **question**
- Split a long chat into structured items
- Create or update a project file automatically
- Extract: project title, goals, tasks, timelines, dependencies, risks, and next actions
- Save the original chat reference for context

### Recommended Workflow
1. Create a separate chat for a single idea or project.
2. Share the chat transcript into the assistant.
3. The assistant classifies it and creates a project file.
4. The dashboard stores both the raw chat and the structured project summary.
5. If the idea changes later, send the updated chat and the system updates the same project.

### Output Format
The system can generate:
- `project.md` with summary, goals, scope, and tasks
- `prd.md` or a shortened project brief
- `workflow.md` for how the project should be executed
- `notes.md` or a timeline board entry

### Challenges
- Direct ChatGPT history access is limited unless you use your own app or manual export.
- Long conversations need chunking and summarization before storage.
- The system should avoid creating duplicate projects when the same idea is shared twice.
- Complexity: **Medium** if using manual sharing, **High** if building a fully automatic custom chat app.

### Recommended Approach
1. Start with a dedicated "idea chat" and manual share/export into the assistant.
2. Build automatic parsing that creates structured project files.
3. Later, if you want full automation, move the chat experience into your own app using the OpenAI API.

---

## Integration Priority & Difficulty Matrix

| Platform   | API Available | Real-time | Difficulty | Recommendation |
|------------|:-:|:-:|:-:|---|
| Gmail      | ✅ Yes | ~5min lag | Medium | **High Priority** |
| YouTube    | ✅ Yes | ~10min lag | Low-Med | **High Priority** |
| Instagram  | ❌ Personal | ~1sec (ext) | High | **Browser Ext + System Tracker** |
| WhatsApp   | ⚠️ Biz only | ~1sec | Very High | **System Tracker Only** |
| Chrome     | ✅ Extension | Real-time | Low | **High Priority** |
| Games      | ⚠️ Mixed | ~1sec | Very High | **Multi-method** |

---

## Implementation Roadmap

### Phase 1 (Weeks 1-2): APIs with Good Integration
- Gmail (Google API)
- YouTube (Google API)
- Chrome Extension (local tracking)

### Phase 2 (Weeks 3-4): Workarounds for Limited Access
- Instagram (Chrome extension + system tracker)
- WhatsApp (system tracker)

### Phase 3 (Weeks 5-6): Gaming
- Steam API (primary)
- System tracker for games

---

## Security & Privacy Considerations

### Encryption & Storage
- All tokens stored encrypted in vault (AES-256)
- Activity data encrypted at rest
- Local browser extension data synced encrypted

### User Consent & Transparency
- Firefox extension manifest must declare all permissions upfront
- Show user: "Tracking: websites, app usage, game time"
- Allow granular privacy: e.g., "Don't track banking sites"

### Rate Limiting
- Respect API quotas (Gmail: 250 req/day)
- Cache data locally to avoid repeated calls
- Batch requests where possible

### Data Retention
- Keep raw data for 90 days
- Keep summarized (daily totals) for 1 year
- Allow user to request export (GDPR)

---

## Known Limitations & Workarounds

| Issue | Workaround |
|-------|-----------|
| Instagram personal API unavailable | Chrome ext + system tracker |
| WhatsApp no personal API | System tracker only |
| Game APIs vary | Steam API + system tracker |
| Apple privacy restrictions (iOS) | Browser-based tracking only |
| Corporate network blocking APIs | Cache offline, sync when possible |

---

## Next Steps
1. Implement Gmail + YouTube (highest value, lowest friction)
2. Build Chrome extension (real-time, no API cost)
3. Deploy system tracker (covers everything else)
4. Add Steam API for gaming
5. Iterate on Instagram/WhatsApp with system tracker data
