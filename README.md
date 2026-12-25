# CyberTrack 120

CyberTrack 120 is a cybersecurity learning command center for a shared 120-day roadmap and independent learner progress.

## Current state

The workspace contains a React/Vite client and Express/Mongoose API for the 120-day learning tracker, private learner modules, study groups, notifications, analytics, and account settings. The authoritative curriculum source is [120_day_cybersecurity_tracker.md](120_day_cybersecurity_tracker.md), a transcription of the original tracker. Curriculum import uses its source rows; spreadsheet formulas are not used as app metrics.

See [architecture.md](architecture.md) for data boundaries, page structure, and the delivery plan. See [completed.md](completed.md) for the work completed so far.

## Local development

1. Install Node.js 20 or newer.
2. Copy `.env.example` to `.env` and set a random `JWT_ACCESS_SECRET` of at least 32 characters and a MongoDB connection string.
3. Run `npm install` at the repository root.
4. Run `npm run dev` to start the client at `http://localhost:5173` and API at `http://localhost:4000`.
5. Run `npm run check:curriculum --workspace=server` to validate source rows without a database.
6. With MongoDB available and `MONGODB_URI` set, run `npm run import:curriculum --workspace=server` to upsert the shared roadmap and source catalogs.

The importer reads `120_day_cybersecurity_tracker.md`, checks that the roadmap contains 120 ordered days, and upserts curriculum version `cybertrack-120-v1`. It imports weekly review templates, labs/resources, projects, skill targets, and interview questions. The personal Daily Log and blank Job Applications rows are templates, not shared curriculum records, so they are not seeded as learner activity. The API health endpoint is `GET /api/health`.

Authentication routes are `POST /api/auth/register`, `POST /api/auth/login`, `POST /api/auth/logout`, and `GET /api/auth/me`. Group routes are `GET/POST /api/groups`, `POST /api/groups/:groupId/invitations`, and `POST /api/groups/join`. The JWT is held in an HttpOnly cookie; production mode marks it Secure and SameSite=None for separate frontend/API hosts. The curriculum API provides paginated `GET /api/roadmap` and `GET /api/roadmap/:dayNumber` endpoints.

Private daily progress routes require sign-in: `GET /api/progress/days`, `GET /api/progress/days/:dayNumber`, `GET /api/progress/days/:dayNumber/history`, `PUT /api/progress/days/:dayNumber`, `POST /api/progress/days/:dayNumber/complete`, `POST /api/progress/days/:dayNumber/reopen`, and `PATCH /api/progress/days/:dayNumber/status`.

Study-session routes are `GET /api/sessions` and `POST /api/sessions`; saves require an idempotency key. Weekly-review routes are `GET /api/weekly-reviews` and `PUT /api/weekly-reviews/:weekNumber`. Personal analytics are available at `GET /api/analytics/me`, and group-safe comparison data is available at `GET /api/analytics/groups/:groupId` after membership is checked.

Catalog routes are `GET /api/labs`, `POST /api/labs/custom`, `PUT /api/labs/:resourceId/progress`, `GET /api/projects`, `PUT /api/projects/:projectId/progress`, `GET /api/skills`, and `PUT /api/skills/:skillId`. Career routes are `GET/POST /api/job-applications`, `PUT/DELETE /api/job-applications/:applicationId`, `GET /api/interviews`, `POST /api/interviews/custom`, `PUT /api/interviews/questions/:questionId`, and `PUT /api/interviews/custom/:recordId`. Lab/project/skill status and all interview answers are scoped to the signed-in user.

Notification routes are `GET /api/notifications`, `GET/PUT /api/notifications/preferences`, `PUT /api/notifications/read-all`, and `PUT /api/notifications/:notificationId/read`. Completing a roadmap day sends an in-app notification to other members of the learner's study groups when their friend milestone preference is enabled. Browser notifications are available from the notification screen after browser permission is granted; the inbox checks for new notifications every 60 seconds while open.

`PUT /api/profile` updates the signed-in user's display name, avatar URL, and optional study plan start date. The Settings page also provides a device-local dark/light theme choice.

## Production deployment

The repository includes `render.yaml` for the Express API and `vercel.json` for the Vite client.

1. Create a MongoDB Atlas cluster and database user. Configure the Atlas network access list to allow the API host, then copy the database connection string.
2. Deploy this repository to Render using the blueprint. Set `MONGODB_URI` to the Atlas connection string and set `CLIENT_ORIGIN` to the final Vercel HTTPS origin, without a trailing slash. Render generates `JWT_ACCESS_SECRET` from the blueprint.
3. Deploy the repository to Vercel with the repository root as the project root. The Vercel rewrite proxies `/api/*` to `https://cyber120.onrender.com`, so production client requests stay on the Vercel origin and session cookies remain first-party. For a different Render service URL, update the API destination in `vercel.json`.
4. After the API is live, run the curriculum import once with the production MongoDB URI: `npm run import:curriculum --workspace=server`. It is idempotent and seeds the shared curriculum catalogs.
5. Confirm `https://<render-api-origin>/api/health` reports a connected database, then register two accounts, create a group, invite the second account, and verify that each account has independent progress.

The API uses credentialed cookies in production. Set `CLIENT_ORIGIN` to the final Vercel HTTPS origin, without a trailing slash. Scheduled notification and leaderboard snapshot jobs run inside the API process; keep a single Render API instance unless the scheduler is moved to a distributed job runner.

## Analytics and notifications

`GET /api/analytics/me` includes seven- and 30-day activity, category totals, phase completion, and planned-versus-recorded study time. `GET /api/analytics/groups/:groupId/history?days=30` returns daily leaderboard snapshots. The server captures one snapshot per group per UTC day near midnight. The authenticated `GET /api/notifications/stream` endpoint sends real-time notification events over server-sent events. Scheduled reminders use the account time zone from Settings and are deduplicated per user and reminder period..
