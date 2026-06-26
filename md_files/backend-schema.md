# Backend Schema (high level)

Below are core tables and fields as a starting point (Postgres-flavored types).

## `user` (single row)
- `id` UUID PRIMARY KEY
- `email` varchar UNIQUE (the only user email)
- `name` varchar
- `created_at` timestamp
- `settings` jsonb

## `integrations`
- `id` UUID PRIMARY KEY
- `provider` varchar -- e.g., github, notion
- `external_account_id` varchar
- `display_name` varchar
- `scopes` jsonb
- `connected_at` timestamp
- `state` varchar -- active, disconnected

## `devices`
- `id` UUID PRIMARY KEY
- `device_name` varchar -- e.g., "Laptop", "iPhone"
- `device_id` varchar UNIQUE
- `os` varchar -- macOS, Windows, iOS, Android
- `tracker_version` varchar
- `last_seen` timestamp
- `is_active` boolean

## `projects`
- `id` UUID PRIMARY KEY
- `title` varchar
- `description` text
- `source` varchar -- optional (github, notion)
- `source_id` varchar -- external id
- `status` varchar -- active, paused, completed
- `metadata` jsonb
- `created_at`, `updated_at` timestamps

## `learning_items`
- `id` UUID PRIMARY KEY
- `title` varchar
- `provider` varchar
- `external_id` varchar
- `progress` numeric -- 0..1
- `time_spent_minutes` int
- `metadata` jsonb

## `credentials`
- `id` UUID PRIMARY KEY
- `integration_id` UUID REFERENCES integrations(id)
- `encrypted_token` bytea
- `refresh_token` bytea NULLABLE
- `expires_at` timestamp NULLABLE

## `activity` (replaces activities)
- `id` UUID PRIMARY KEY
- `device_id` UUID REFERENCES devices(id)
- `type` varchar -- website_visit, app_focus, calendar_event, task, note, commit
- `source` varchar -- browser, system_tracker, mobile_app, integration
- `title` varchar
- `description` text NULLABLE
- `url` varchar NULLABLE
- `duration_minutes` int NULLABLE
- `metadata` jsonb
- `occurred_at` timestamp
- `created_at` timestamp

## `website_visits`
- `id` UUID PRIMARY KEY
- `device_id` UUID REFERENCES devices(id)
- `domain` varchar
- `title` varchar
- `duration_minutes` int
- `visited_at` timestamp

## `youtube_watch_events`
- `id` UUID PRIMARY KEY
- `user_id` UUID REFERENCES user(id)
- `device_id` UUID REFERENCES devices(id) NULLABLE
- `video_id` varchar NOT NULL -- YouTube video id
- `title` varchar
- `channel_title` varchar
- `url` varchar
- `watched_at` timestamp -- when the user watched
- `watch_duration_seconds` int -- how many seconds watched
- `video_duration_seconds` int NULLABLE
- `percent_watched` numeric NULLABLE
- `source` varchar DEFAULT 'youtube'
- `notes` text NULLABLE
- `created_at` timestamp

## `app_sessions`
- `id` UUID PRIMARY KEY
- `device_id` UUID REFERENCES devices(id)
- `app_name` varchar
- `window_title` varchar NULLABLE
- `duration_minutes` int
- `started_at` timestamp

## `sync_events`
- `id` UUID PRIMARY KEY
- `device_id` UUID REFERENCES devices(id)
- `sync_type` varchar -- full, incremental, activity
- `status` varchar -- pending, running, complete, failed
- `rows_synced` int
- `synced_at` timestamp

## `sync_jobs`
- `id` UUID
- `integration_id` UUID
- `status` varchar -- pending, running, failed, complete
- `last_run` timestamp
- `error` text NULLABLE
- `metrics` jsonb (counts, duration)

## `plans`
- `id` UUID PRIMARY KEY
- `title` varchar
- `horizon` varchar -- day|week|month|year
- `created_at` timestamp
- `updated_at` timestamp
- `metadata` jsonb

## `plan_items`
- `id` UUID PRIMARY KEY
- `plan_id` UUID REFERENCES plans(id)
- `project_id` UUID NULLABLE
- `title` varchar
- `estimated_minutes` int
- `priority` int
- `deadline` timestamp NULLABLE
- `recurrence` jsonb NULLABLE
- `status` varchar -- planned, scheduled, completed, cancelled

## `time_blocks`
- `id` UUID PRIMARY KEY
- `plan_item_id` UUID REFERENCES plan_items(id)
- `start_at` timestamp
- `end_at` timestamp
- `source` varchar -- calendar, manual
- `created_by` varchar -- user/system

## `reschedule_events`
- `id` UUID PRIMARY KEY
- `plan_item_id` UUID REFERENCES plan_items(id)
- `trigger` varchar -- user, calendar_conflict, urgent_item
- `previous_block` jsonb
- `proposed_block` jsonb
- `created_at` timestamp
- `accepted` boolean NULLABLE

## `availability`
- `id` UUID PRIMARY KEY
- `day_of_week` smallint NULLABLE
- `start_time` time NULLABLE
- `end_time` time NULLABLE
- `timezone` varchar

## `vault_secrets`
- `id` UUID PRIMARY KEY
- `type` varchar -- password, api_key, ssh_key, token, secret
- `name` varchar
- `encrypted_value` bytea -- AES-256 encrypted
- `encrypted_key` bytea -- encrypted encryption key per device
- `metadata` jsonb
- `created_at` timestamp
- `updated_at` timestamp

## `monitored_projects`
- `id` UUID PRIMARY KEY
- `integration_id` UUID REFERENCES integrations(id) -- which integration (GitHub, CI/CD, etc)
- `project_name` varchar
- `project_url` varchar
- `monitor_status` varchar -- active, paused, failed
- `check_interval_minutes` int -- how often to check
- `last_checked` timestamp
- `created_at` timestamp

## `alerts`
- `id` UUID PRIMARY KEY
- `monitored_project_id` UUID REFERENCES monitored_projects(id)
- `alert_type` varchar -- build_failure, deployment_error, crash, uptime, custom
- `severity` varchar -- critical, high, medium, low
- `title` varchar
- `description` text
- `error_logs` text NULLABLE
- `stack_trace` text NULLABLE
- `affected_service` varchar NULLABLE
- `resolution_suggestions` text NULLABLE
- `status` varchar -- new, acknowledged, resolved, dismissed
- `created_at` timestamp
- `resolved_at` timestamp NULLABLE
- `metadata` jsonb

## `alert_notifications`
- `id` UUID PRIMARY KEY
- `alert_id` UUID REFERENCES alerts(id)
- `device_id` UUID REFERENCES devices(id)
- `notification_type` varchar -- push, dashboard, email, slack
- `sent_at` timestamp
- `delivered_at` timestamp NULLABLE
- `read_at` timestamp NULLABLE

Indexes and partitions should be added based on usage patterns. Keep raw payloads for debugging in a limited retention bucket.
