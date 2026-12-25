# CYBERTRACK 120 architecture

## Product boundaries

- One study group references one shared, read-only curriculum for ordinary learners.
- Every learner has separate progress and activity records. Shared views aggregate those records without merging them.
- The initial two-person group is a setup path, not a hard-coded user limit.
- Curriculum is imported from `120_day_cybersecurity_tracker.md`, a transcription of the supplied tracker. Preserve its 120-day order and source wording; do not import formula strings as calculated metrics.

## Application shape

- **Web client:** React with TypeScript and Vite; responsive application shell, route-level pages, accessible design tokens, and API client.
- **API:** Node.js with Express and TypeScript, organized into config, middleware, models, routes, services, validators, and utilities.
- **Persistence:** MongoDB Atlas through Mongoose. Keep shared catalog documents separate from per-user records and use references plus compound indexes.
- **Authentication:** bcrypt password hashes and short-lived JWT access credentials in secure, HttpOnly cookies. Enable credentialed CORS only for configured frontend origins. Derive the actor from verified authentication on every private operation.
- **Live collaboration:** Add authenticated Socket.IO group rooms after the core API exists. Broadcast only group-safe events and aggregate metrics, never private notes or interview answers.
- **Deployment:** Vercel for the client, Render for the API, and MongoDB Atlas. Keep secrets in environment variables and document production cookie/CORS settings.

## Data model and access boundaries

| Collection | Scope and key fields | Access rule / indexes |
| --- | --- | --- |
| `users` | name, normalized email, passwordHash, avatar, startDate, createdAt | Unique normalized email; password hash never returned |
| `studyGroups` | name, ownerUserId, invite token hash/expiry, createdAt | Membership checked by server; unique invite hash |
| `groupMemberships` | groupId, userId, role, joinedAt | Unique `(groupId, userId)`; supports future groups and learners |
| `roadmapDays` | groupId or roadmapId, dayNumber, phase, topic, objectives, task, deliverable | Shared curriculum; unique `(roadmapId, dayNumber)`; learner writes prohibited |
| `labResources` | groupId, platform, name, track, URL | Shared catalog; group-scoped reads |
| `projects` | groupId, name, priority, targetDays, scope, deliverables | Shared catalog; group-scoped reads |
| `skills` | roadmapId/groupId, area, name, targetProficiency | Shared catalog; unique `(roadmapId, name)` |
| `interviewQuestions` | roadmapId/groupId, category, question | Shared prompts; answers stored separately |
| `userDayProgress` | userId, roadmapDayId, status, checklist, actualMinutes, completionDate, confidence, notes, evidenceUrl | Owner-only; unique `(userId, roadmapDayId)`; private notes excluded from group broadcasts |
| `studySessions` | userId, roadmapDayId?, start/end, duration, category | Owner-only; index `(userId, startTime)` and idempotency key |
| `weeklyReviews` | userId, weekNumber, answers, score, applicationCount | Owner-only; unique `(userId, weekNumber)` |
| `userLabProgress` | userId, labResourceId, status, minutes, findings, evidenceUrl | Owner-only; unique `(userId, labResourceId)` |
| `userProjectProgress` | userId, projectId, status, notes, URLs, nextAction | Owner-only; unique `(userId, projectId)` |
| `userSkills` | userId, skillId, currentProficiency, evidence, gap, nextImprovement, reviewedAt | Owner-only; unique `(userId, skillId)` |
| `jobApplications` | userId, company, role, URL, status, dates, contact, notes | Owner-only; index `(userId, status)` |
| `userInterviewProgress` | userId, interviewQuestionId?, customQuestion, answer, confidence, revision fields | Owner-only; never included in shared aggregates |
| `notifications` | userId, kind, payload, readAt, createdAt | Owner-only; index `(userId, readAt, createdAt)` |
| `activityEvents` | actorUserId, groupId, eventType, safe summary, createdAt | Audit log; group-visible summaries must be explicitly allowlisted |

All endpoints validate request bodies and identifiers. Services scope reads and updates with the authenticated `userId`; client-provided user IDs are not authority. Group reads require active membership. Curriculum updates require an administrative path, not ordinary learner endpoints.

## Page structure

1. **Overview** — entry point and setup state.
2. **My Dashboard** — computed personal progress and today’s imported curriculum item.
3. **Shared Dashboard** — group-safe comparison and recent accomplishments.
4. **120-Day Roadmap** — phase navigation, filters, and day detail links.
5. **Daily Study** — objectives, activity checklist, time, reflection, evidence, and completion controls.
6. **Study Timer** — Pomodoro and stopwatch with saved sessions.
7. **Labs & Resources** — shared catalog and private completion records.
8. **Projects** — shared project definitions and individual project status.
9. **Weekly Reviews** — private reviews and history.
10. **Skills Matrix** — shared targets and private proficiency/evidence.
11. **Job Applications** — private application pipeline.
12. **Interview Preparation** — shared questions and private answers.
13. **Analytics** — computed personal and group aggregates.
14. **Notifications** — private inbox and preferences.
15. **Settings** — profile, study schedule, theme, and notification preferences.

The responsive shell uses a collapsible desktop sidebar and a mobile drawer, with current user and study-day context. Dark and light themes share semantic color tokens. Empty/loading/error states are part of each data-backed page; no hardcoded progress is presented as real activity.

## Delivery plan

1. **Foundation:** repository layout, design tokens/app shell, environment example, database config, user/group/curriculum/progress models, centralized validation/errors, and registration/login/session protections.
2. **Curriculum:** import and verify the supplied Markdown tracker, roadmap and daily study views, and owner-scoped progress records.
3. **Tracking:** timer, session persistence, missed/rescheduled dates, and weekly reviews.
4. **Collaboration:** group aggregates, leaderboard, authenticated live events, and notifications.
5. **Additional modules:** labs, projects, skills, job applications, and interview preparation.
6. **Analytics:** actual-record personal and comparative summaries.
7. **Security and release:** two-account isolation checks, API/input/security review, responsive review, and deployment documentation/configuration.

Implement in vertical slices with loading, empty, and error behavior. Verify each major module before moving to the next. The supplied tracker is available for curriculum-specific work.

## Open implementation choices

- Decide access-token lifetime and refresh/session rotation details during auth implementation; the cookie and CORS boundary above is the baseline.
- Keep the Markdown tracker as the content source; spreadsheet formulas in its Dashboard and Daily Log sections are not application statistics.
