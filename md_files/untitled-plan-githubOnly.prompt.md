# GitHub-Only Automatic Work Tracking

## Goal
Track work automatically with minimum complexity by using GitHub as the single source of truth.

This works from any IDE (VS Code, Antigravity IDE, Ollama workflows, others) because all of them end up in git commits.

## Simplified Model
1. Keep all git repos under C:\Project
2. Commit and push daily (automated)
3. Pull activity only from GitHub API
4. Build daily summary from commits + PR activity

## Why this is better
- No IDE-specific integrations
- Lower maintenance
- Faster to implement
- Easier to debug
- Accurate enough for daily and weekly reporting

## Scripts included
- `scripts/daily-auto-commit.ps1` — auto-commit/push local changes across repos under `C:\Project`
- `scripts/github-daily-summary.ps1` — fetch GitHub commits and generate daily summary

## Manual run commands
Daily auto commit:

```powershell
powershell -ExecutionPolicy Bypass -File "c:\Project\personal agent\scripts\daily-auto-commit.ps1" -RootPath "C:\Project" -CommitPrefix "daily"
```

GitHub daily summary (set token first):

```powershell
setx GITHUB_TOKEN "YOUR_TOKEN"
powershell -ExecutionPolicy Bypass -File "c:\Project\personal agent\scripts\github-daily-summary.ps1" -GitHubUsername "YOUR_USERNAME"
```

## Task Scheduler (examples)
Daily commit at 21:00:

```powershell
schtasks /Create /SC DAILY /TN "DailyGitCommit" /TR "powershell -ExecutionPolicy Bypass -File \"c:\Project\personal agent\scripts\daily-auto-commit.ps1\" -RootPath \"C:\Project\" -CommitPrefix \"daily\"" /ST 21:00
```

Poll summary every 45 minutes starting 06:15:

```powershell
schtasks /Create /SC MINUTE /MO 45 /TN "GitHubSummaryPoll" /TR "powershell -ExecutionPolicy Bypass -File \"c:\Project\personal agent\scripts\github-daily-summary.ps1\" -GitHubUsername \"YOUR_USERNAME\"" /ST 06:15
```

## Minimal DB schema

```sql
CREATE TABLE github_work_events (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NULL,
  repo_name varchar NOT NULL,
  commit_sha varchar NOT NULL UNIQUE,
  commit_message text,
  commit_url text,
  committed_at timestamp NOT NULL,
  created_at timestamp DEFAULT now()
);

CREATE TABLE github_daily_summary (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID NULL,
  day date NOT NULL,
  total_commits int DEFAULT 0,
  repos_count int DEFAULT 0,
  commit_list jsonb,
  first_commit_at timestamp NULL,
  last_commit_at timestamp NULL,
  created_at timestamp DEFAULT now(),
  UNIQUE(user_id, day)
);
```

## Polling & frequency
- Poll GitHub every 30–60 minutes (45 minutes recommended)
- Start with daily auto-commit at end of day, summary polling after commits
- Use authenticated requests with `GITHUB_TOKEN` to avoid strict rate limits

## Scope & limitations
- Included: GitHub commits, simple daily summaries, auto-commit automation
- Excluded: IDE telemetry, file watchers, session/process tracking, Antigravity-specific hooks
- Recommendation: exclude collaborative repos or maintain an allowlist in the commit script

## Next steps
1. Confirm `GITHUB_TOKEN` and GitHub username in scripts
2. Test the `daily-auto-commit.ps1` manually on a small repo
3. Run `github-daily-summary.ps1` and verify entries in `github_work_events`
4. Register Task Scheduler entries after successful tests

---

If you want I can now:
- update `trd.md` and `backend-schema.md` to reflect GitHub-only tracking, or
- add an allowlist/denylist option to `daily-auto-commit.ps1`, or
- implement the DB upsert step in `github-daily-summary.ps1` (requires DB connection string).
