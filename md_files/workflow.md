# Workflow

## Device Registration Flow
- Open app on new device → app generates unique device-id
- User scans QR code from existing device OR enters pairing code
- New device syncs all data (activity, vault, projects, settings) from cloud
- Device is now registered and always stays in sync
- User can see all devices in Device Registry

## Onboarding Flow
1. First device: generate device-id, name your device
2. Set up security: optional PIN or biometric for vault access
3. Install tracker agents: browser extension, system tracker background process
4. Connect integrations: GitHub, Google Calendar, Notion, Slack (OAuth saved to vault)
5. Add projects to monitor: GitHub repos, CI/CD pipelines
6. Quick tour highlights: dashboard, activity log, vault, device sync

## Password Vault Usage
- Add credential: user enters password or API key → encrypted → synced to all devices
- Auto-fill: browser extension auto-fills saved passwords on login pages
- Search vault: quick search to find any stored credential
- Share secret: user can generate a time-limited share link (e.g., for temporary access)
- Sync: vault is always synced across all registered devices (encrypted)

## Project Monitoring & Alert Flow
- Connect project: user adds GitHub repo or CI/CD pipeline URL
- System monitors: polls every 1-5 minutes for errors, build failures, deployments
- Error detected → Alert Engine processes → creates alert object
- Alert routing: push notification to all devices, badge on dashboard, optional Slack/email
- User views alert: click to see full error, stack trace, logs, remediation suggestions
- Alert actions: dismiss, snooze (1hr/1day), mark as resolved, link to issue

## Multi-Device Sync Flow
- All devices login to same account automatically (no email needed)
- When data changes: cloud syncs to all registered devices within seconds
- Vault synced encrypted across all devices
- Conflicts: if same data edited on two devices, latest-write-wins; user can review merge
- Offline support: changes queue locally, sync when online

## Activity Collection Flow
- Browser extension: on website visit, extracts domain, title, duration, timestamp → sends to cloud
- Desktop tracker: polls active app + window title every 30s → logs focus time → sends to cloud
- Mobile app: tracks active app + notifications → sends to cloud
- All collection respects user privacy settings (can exclude categories)

## Planning & Rescheduling Flow
- Create plan: user creates a day/week/month/year plan item (estimated duration, priority, deadline, optional source link).
- Suggest slot: Planner evaluates availability and suggests candidate time slots.
- Confirm schedule: user accepts a suggested slot or manually picks a time block (drag/drop on timeline).
- Sudden plan: when user reports an urgent plan or calendar event appears, the Planner computes impacted items and proposes reschedules. The user receives a Reschedule Prompt showing proposed changes and can accept, reject, or edit.
- Persist & sync: accepted changes update local plan state and, where permissions exist, push updates to connected calendars or source systems.

## Project Lifecycle
1. Project created manually or inferred from an integration (e.g., GitHub repo).
2. Users add notes, tags, deadlines.
3. Dashboard widget surfaces active/overdue items.
4. Users mark milestones complete; sync updates source systems as permitted.

## Learning Flow
- Add course or import from platform → track modules, set target hours → log study sessions manually or via calendar integrations → show streaks and progress

## Notification Flow
- Digest generation daily/weekly
- Immediate alerts for failing syncs or auth expiry

## Admin / Maintenance
- View sync job history, retry jobs, revoke tokens
