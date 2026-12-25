# Completed work

This file records completed implementation steps from `todo.md`. Keep pending work in `todo.md` and add a dated entry here only after its result exists in the workspace.

## 2026-12-25

- Implemented user registration, login/logout, authenticated identity lookup, bcrypt password hashing, request validation, auth rate limiting, secure session cookies, and centralized API errors.
- Added study-group creation, membership, one-time hashed invitation storage, and invitation join routes with owner checks.
- Added read-only roadmap API endpoints and a responsive roadmap page that loads curriculum records and displays objectives/tasks without fabricating learner progress.
- Added user-scoped daily progress records and endpoints for checklist/reflection/time saves, explicit completion confirmation, reopening, missed/rescheduled status, and private change history; connected these controls to the roadmap day detail view.
- Added a persistent Pomodoro/stopwatch UI and private study-session API with duration/category/day fields and idempotency, plus recent session history.
- Added private weekly review records and UI for the source’s 17 review checkpoints, including score, reflection, gaps, improvements, application count, and status.
- Added personal analytics from completed day and saved session records, a seven-day activity chart, and member-checked group-safe comparison/leaderboard data; private notes are not included in shared responses.
- Added private lab and project progress, skill-level tracking, user-owned custom lab resources, job application CRUD, and private answers/confidence/revision state for shared and custom interview prompts. Connected each module to its navigation screen.
- Added a private notification inbox with paginated unread/read state, per-user notification preferences, group day-completion alerts, and browser notification permission support while the inbox is open.
- Added account settings for display name, avatar URL, optional study plan start date, and a browser-local theme choice.
- Added the npm lockfile and required workspace dependencies, then upgraded Mongoose and Zod to audited patched releases; `npm audit` reported zero vulnerabilities after the upgrade.
- Added a database-free curriculum source check; it confirms 120 ordered days, 17 weekly reviews, 15 resources, 10 projects, 20 skills, and 24 interview prompts.
- Verified both API and client compile and bundle successfully with `npm run build`.

## Remaining from `todo.md`

- Manually verify authentication, group invitations, private progress isolation, and shared dashboard behavior with two real accounts.
- Deploy the API/client and verify production cookie/CORS behavior with the final Vercel and Render origins.

- Verified the API/client production build after notification work and rechecked the curriculum source counts (120 days, 17 reviews, 15 resources, 10 projects, 20 skills, 24 prompts).
- Rebuilt API and client after adding account settings; both compile and the client bundles successfully.
- Added time-zone-aware daily, missed-day, and weekly-review reminders, plus project target and application follow-up alerts. Notifications are deduplicated by user and period.
- Added streak milestone and weekly-review group notifications, and an authenticated server-sent event stream for real-time inbox updates.
- Added a dedicated analytics page with 30-day study activity, category totals, roadmap phase progress, and planned-versus-recorded time.
- Added daily group leaderboard snapshots and a history view. Snapshot capture runs near the end of each UTC day and is deduplicated per group/date.
- Added Vercel and Render deployment configuration and documented MongoDB Atlas setup, environment variables, curriculum import, and two-account production verification.
- Ran the idempotent curriculum import against the configured MongoDB database; it imported 120 days, 17 reviews, 15 resources, 10 projects, 20 skills, and 24 interview prompts.
- Rebuilt the server and client successfully and reran the database-free curriculum source check.

- Inspected the workspace and confirmed it initially contained only `todo.md`; no application source, dependency manifest, or `updated_120_day_cybersecurity_tracker.xlsx` workbook was present.
- Documented the proposed application architecture, MongoDB collection boundaries and indexes, page structure, delivery sequence, and workbook dependency in [architecture.md](architecture.md).
- Established the shared-versus-private data rule: curriculum/catalog records are separate from learner progress, and user-specific access is scoped using the authenticated user identity.
- Created a React/Vite TypeScript client and a Node/Express/Mongoose API workspace with shared scripts and environment configuration.
- Built a responsive dark/light SOC-style overview shell with navigation structure and explicit empty/setup states; it does not display fabricated learning statistics.
- Added a minimal API health route, configured security headers and origin-restricted credentialed CORS, and documented local startup in [README.md](README.md).
- Validated the JSON syntax of the workspace manifests and TypeScript configuration files.
- Added `120_day_cybersecurity_tracker.md` as the product source of truth and updated the requirements and documentation to reference it.
- Added an idempotent MongoDB importer and shared Mongoose catalog schemas for the ordered 120-day plan, weekly review templates, labs/resources, projects, target skills, and interview questions. The importer leaves private activity templates out of shared seed records.
- Confirmed the Markdown source has 120 ordered-plan rows, 17 weekly-review rows, 15 resource rows, 10 project rows, 20 skill rows, and 24 interview questions. The importer has not been run against MongoDB yet.
