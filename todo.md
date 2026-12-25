# MASTER DEVELOPMENT PROMPT
## CYBERTRACK 120 — Cybersecurity Learning & Progress Command Center

Act as a senior full-stack engineer, product architect, UI/UX designer, database architect and application security engineer.

Your task is to design and develop a production-quality, responsive web application called **CYBERTRACK 120**.

This is a collaborative cybersecurity learning platform designed initially for two students following a shared 120-day cybersecurity learning roadmap.

The objective is to create a complete learning command center that tracks daily learning, practical exercises, study hours, projects, skills, weekly reviews and individual performance.

Do not build a generic todo application or habit tracker.

Build a polished cybersecurity-themed application with a professional SOC (Security Operations Center) visual identity.

---

# 1. PRODUCT OBJECTIVE

Build a platform with three fundamental principles:

1. Both users follow the same fixed 120-day curriculum.
2. Each user maintains independent learning progress and activity records.
3. Both users can view a shared leaderboard and compare their progress.

The application must support:

- Individual dashboards.
- Shared dashboard.
- Individual daily activity tracking.
- Shared leaderboard.
- Study time tracking.
- Lab tracking.
- Project tracking.
- Weekly reviews.
- Skill assessment.
- Job application tracking.
- Interview preparation.
- Notifications.
- Performance analytics.

Initial users: Two registered students.

Future possibility: Expand to more students without rebuilding the application architecture.

# 2. SOURCE OF TRUTH — EXISTING 120-DAY ROADMAP

Use the provided Markdown transcription of the source tracker:

`120_day_cybersecurity_tracker.md`

This file is the authoritative source for the learning curriculum.

It contains nine worksheets:

1. Dashboard
2. 120-Day Plan
3. Daily Log
4. Weekly Reviews
5. Labs & Resources
6. Projects
7. Job Applications
8. Interview Prep
9. Skills Matrix

IMPORTANT:

- Import the existing 120-day curriculum.
- Preserve all 120 days in their original order.
- Preserve original topics, phases, learning objectives and hands-on tasks.
- Preserve weekly review checkpoints.
- Preserve the existing projects and resources.
- Do not replace the curriculum with generic cybersecurity content.
- Do not silently modify the learning objectives.
- Make the curriculum read-only for ordinary users.
- Keep individual progress records separate from the shared curriculum.
- Provide an administrative mechanism to edit curriculum content in future versions.

The original daily allocation is:

- Theory: 45 minutes.
- Hands-on labs: 90 minutes.
- Project/investigation: 60 minutes.
- Notes and documentation: 30 minutes.
- Interview preparation: 15 minutes.

Total: 4 hours 30 minutes.

The plan uses six focused study days and one review/rest day.

The curriculum's main specialization is SOC Analyst L1 / Security Operations, with supporting tracks in Cloud, Offensive Security, GRC, DevSecOps and AI Security.

# 3. USER MANAGEMENT AND AUTHENTICATION

Implement secure authentication.

Requirements:

- Registration using name, email and password.
- Login using email and password.
- Password hashing using bcrypt.
- JWT-based authentication.
- Protected routes.
- Logout.
- Persistent authenticated sessions using secure token handling.
- User profile management.

Each user must have:

- Unique user ID.
- Name.
- Email.
- Profile image/avatar.
- Account creation date.
- Study plan start date.
- Individual learning statistics.

Initial setup:

Allow the first user to create a study group and invite the second user.

Use invite-only joining initially.

The two users belong to the same study group and share the same curriculum.

# 4. APPLICATION NAVIGATION

Create a professional sidebar navigation.

Main navigation:

1. Overview
2. My Dashboard
3. Shared Dashboard
4. 120-Day Roadmap
5. Daily Tracker
6. Study Timer
7. Labs & Resources
8. Projects
9. Weekly Reviews
10. Skills Matrix
11. Job Applications
12. Interview Preparation
13. Analytics
14. Notifications
15. Settings

The sidebar should be collapsible.

On mobile, use a responsive navigation drawer or bottom navigation where appropriate.

Display the user's profile and current study day in the navigation area.

# 5. INDIVIDUAL DASHBOARD

Create a comprehensive personal dashboard.

Display the following statistics:

- Current study day.
- Overall roadmap completion percentage.
- Completed days.
- Pending days.
- Total study hours.
- Total labs completed.
- Current study streak.
- Weekly study hours.
- Average confidence score.
- Completed projects.
- Weekly review status.

Create visual charts for:

- Daily study hours.
- Weekly study hours.
- Roadmap completion.
- Labs completed over time.
- Topic-wise progress.
- Planned versus actual study time.

Add a dedicated Today section.

It should display:

- Today's topic.
- Learning objectives.
- Hands-on task.
- Required deliverables.
- Planned study allocation.
- Current completion status.

Provide a prominent action to open today's study page.

# 6. SHARED DASHBOARD

Create a shared dashboard visible to both group members.

This dashboard should show:

- Both users' overall progress.
- Completed days.
- Total study hours.
- Labs completed.
- Current streak.
- Weekly activity.
- Recent accomplishments.
- Recent study sessions.

Show individual comparison charts.

Important:

Progress must be calculated independently.

If one person completes Day 15, the other person's Day 15 must remain incomplete until they complete it themselves.

The shared dashboard must never overwrite individual progress.

# 7. SHARED LEADERBOARD

Create a leaderboard for the study group.

Rank users using the following metrics:

1. Total study hours.
2. Completed study days.
3. Labs completed.
4. Current study streak.

Provide:

- Overall leaderboard.
- Weekly leaderboard.
- Individual metric comparisons.
- Ranking history.
- Current rankings.

Allow users to inspect the statistics behind each ranking.

Do not create artificial achievements, badges or gamification rewards.

The purpose is transparent accountability, not competition for meaningless points.

# 8. 120-DAY ROADMAP

Create a dedicated roadmap page.

Display all 120 days.

Organize days by their original curriculum phases.

Each day should display:

- Day number.
- Phase.
- Topic.
- Learning objectives.
- Practical task.
- Expected deliverable.
- Completion status.

Use clear status indicators:

- Not started.
- In progress.
- Completed.
- Missed.
- Rescheduled.

Provide filters:

- All days.
- Completed.
- In progress.
- Pending.
- Missed.
- Rescheduled.

Provide phase-based navigation.

Users should be able to click any day to view its detailed learning page.

Both users must have separate status records for every roadmap day.

# 9. DAILY STUDY PAGE

This is one of the most important parts of the application.

Create a detailed daily learning interface.

Each day must contain:

## A. Learning information

- Topic.
- Phase.
- Learning objectives.
- What to understand.
- Hands-on task.
- Expected output.

Use the original tracker content represented in `120_day_cybersecurity_tracker.md`.

## B. Activity checklist

Create individual completion controls for:

- Theory.
- Hands-on lab.
- Project/investigation.
- Notes and documentation.
- Interview preparation.

Display an overall completion percentage.

The day can be marked completed only when the user explicitly confirms completion.

## C. Actual study tracking

Allow the user to enter:

- Actual study hours.
- Actual study minutes.
- Actual completion date.
- Confidence score from 1 to 5.

## D. Documentation

Allow users to enter:

- What I learned.
- What I practiced.
- Key findings.
- Challenges faced.
- Blockers.
- Next action.
- Evidence URL.

Evidence URLs may include GitHub repositories, reports, screenshots and external lab submissions.

## E. Completion controls

Provide:

- Save progress.
- Mark day complete.
- Reopen completed day.
- Mark missed day.
- Reschedule day.

Maintain a history of changes.

# 10. MISSED-DAY AND RESCHEDULING SYSTEM

The curriculum is fixed, but users need flexibility.

Implement:

- Missed-day detection.
- Manual rescheduling.
- Individual schedule adjustment.
- Completion of older pending days.
- Calendar-based date selection.

Do not automatically modify the shared curriculum.

Each user's actual completion dates must be stored independently.

Allow a user to continue studying the next scheduled topic even if an earlier day remains incomplete.

Show overdue and pending tasks clearly.

# 11. STUDY TIMER

Implement two timer modes.

## Pomodoro

- Custom focus duration.
- Short break.
- Long break.
- Start.
- Pause.
- Resume.
- Reset.

## Stopwatch

- Start.
- Pause.
- Resume.
- Stop.
- Save study session.

When a session is saved, record:

- User ID.
- Date.
- Start time.
- End time.
- Duration.
- Related roadmap day.
- Activity category.

Prevent duplicate session submissions.

The timer must continue working reliably during navigation within the application.

# 12. WEEKLY REVIEWS

Create a weekly review module using the existing tracker section.

Each weekly review must include:

- Week number.
- Day range.
- Weekly theme.
- Assessment/deliverable.
- Assessment score.
- What went well.
- Knowledge gaps.
- Improvements required.
- Application count.

Allow users to complete their weekly reviews independently.

Provide a review history.

Display weekly performance trends.

The seventh day should be presented as a review/rest day according to the curriculum.

# 13. LABS AND RESOURCES

Import the existing Labs & Resources worksheet.

Each resource should have:

- Platform/tool.
- Lab or challenge name.
- Skill track.
- Resource URL.
- Key findings.
- Status.
- Time spent.
- Evidence URL.

Allow users to add additional resources.

Maintain individual lab completion records.

Provide filters by skill track and platform.

# 14. PROJECT MANAGEMENT

Import all projects from the Projects worksheet.

Track:

- Project name.
- Priority.
- Target days.
- Scope.
- Required deliverables.
- Status.
- GitHub URL.
- Evidence URL.
- Next action.

Support:

- Not started.
- In progress.
- Completed.
- On hold.

Provide a project detail page.

Allow users to add notes and upload or link evidence.

Project progress must be independent for each user.

# 15. SKILLS MATRIX

Import the original Skills Matrix.

For every skill, track:

- Skill area.
- Skill/tool.
- Target proficiency.
- Current proficiency.
- Evidence.
- Knowledge gap.
- Next improvement.
- Last reviewed date.

Use a 1–5 proficiency scale.

Display a comparison between target proficiency and current proficiency.

Show a visual skills matrix.

Allow users to update their proficiency independently.

# 16. JOB APPLICATION TRACKER

Import the existing Job Applications worksheet structure.

Track:

- Company.
- Job role.
- Job URL.
- Location.
- Date discovered.
- Application status.
- Application date.
- Follow-up date.
- Contact information.
- Job description keywords.
- Resume version.
- Notes.

Application statuses should include:

- To apply.
- Applied.
- Assessment.
- Interview.
- Selected.
- Rejected.
- On hold.

Create an application summary dashboard.

# 17. INTERVIEW PREPARATION

Import the existing Interview Prep questions.

Track:

- Question.
- Category.
- My answer.
- Confidence score.
- Needs revision.
- Revision notes.

Allow users to add new questions.

Provide filtering by topic:

- Networking.
- Linux.
- Windows.
- IAM.
- SOC.
- SIEM.
- DFIR.
- Cloud.
- GRC.
- DevSecOps.
- Behavioral.

Keep answers and confidence ratings private to each learner unless explicitly shared.

# 18. NOTIFICATIONS

Implement an in-app notification system.

Support notifications for:

- Daily study reminders.
- Missed-day reminders.
- Weekly review reminders.
- Friend's completed milestones.
- Streak updates.
- Project deadlines.
- Upcoming follow-ups.

Allow users to configure notification preferences.

Use browser notifications where permission is granted.

Do not send excessive notifications.

# 19. ANALYTICS

Create an analytics page with:

## Personal analytics

- Total hours.
- Average hours per day.
- Completed days.
- Completion rate.
- Labs completed.
- Current streak.
- Weekly performance.
- Monthly performance.
- Topic-wise progress.

## Comparative analytics

Compare the two learners using:

- Study hours.
- Completed days.
- Labs.
- Streaks.
- Weekly progress.

Ensure all calculations use actual database records.

Do not use hardcoded statistics.

# 20. VISUAL DESIGN SYSTEM

Design direction:

SOC-inspired cybersecurity command center.

Use:

- Deep navy.
- Charcoal.
- Black.
- Muted green.
- Cyan.
- Subtle security-console accents.

The interface must feel like a modern security operations platform, not an old terminal emulator.

Use:

- Clean typography.
- Modern cards.
- Subtle borders.
- Consistent spacing.
- Professional data visualization.
- Clear hierarchy.
- Smooth, restrained animations.
- Responsive layouts.

Create both:

1. Dark mode.
2. Light mode.

Allow theme switching.

Use a professional icon library such as Lucide.

Avoid excessive neon, excessive glow, unnecessary animations and clutter.

The interface should remain readable and accessible.

# 21. DATABASE ARCHITECTURE

Use MongoDB Atlas.

Design normalized logical relationships through referenced MongoDB documents.

Recommended collections:

- users
- studyGroups
- roadmapDays
- userDayProgress
- studySessions
- weeklyReviews
- labResources
- userLabProgress
- projects
- userProjectProgress
- skills
- userSkills
- jobApplications
- interviewQuestions
- userInterviewProgress
- notifications
- activityEvents

Every user-specific record must include the relevant user ID.

Use the study group ID for shared group information.

The curriculum must be stored separately from individual progress.

Create appropriate indexes for:

- User ID.
- Group ID.
- Roadmap day.
- Date.
- Completion status.

Use validation for all database operations.

# 22. BACKEND ARCHITECTURE

Use Node.js and Express.

Organize the application using modular architecture.

Suggested structure:

- config
- controllers
- middleware
- models
- routes
- services
- sockets
- validators
- utils

Use:

- Express.
- Mongoose.
- JWT.
- bcrypt.
- Zod or Joi validation.
- Socket.IO.
- Centralized error handling.

Implement REST APIs for all application modules.

Use proper HTTP status codes.

Implement pagination for historical records and large lists.

Keep business logic out of route handlers.

# 23. SECURITY REQUIREMENTS

Security is a core requirement.

Implement:

- Secure password hashing.
- Strong input validation.
- Authentication middleware.
- Role and ownership checks.
- Authorization for every user-specific resource.
- Protection against IDOR.
- Rate limiting.
- Secure HTTP headers.
- CORS restrictions.
- Secure cookie handling where applicable.
- Environment variable management.
- Request validation.
- MongoDB query protection.
- Audit logging for important actions.

A user must never be able to access or modify another user's private study records by changing an ID in an API request.

A user must only access their own private records and authorized shared group information.

Never expose JWT secrets, database credentials or sensitive configuration in frontend code.

Do not hardcode secrets.

# 24. REAL-TIME COLLABORATION

Use Socket.IO for relevant shared updates.

Examples:

- Friend completes a study day.
- Friend logs study hours.
- Friend completes a lab.
- Shared leaderboard changes.
- Shared dashboard statistics update.

Use authenticated Socket.IO connections.

Validate group membership before broadcasting.

Do not broadcast private notes, passwords, personal interview answers or other private information.

# 25. DEPLOYMENT

Recommended deployment:

Frontend: Vercel.

Backend: Render.

Database: MongoDB Atlas.

Use environment variables.

Create:

- `.env.example`
- Production configuration.
- Development configuration.
- Deployment documentation.
- Database setup documentation.
- API documentation.

Ensure CORS and cookie settings work correctly in production.

Do not assume that development localhost configurations will work after deployment.

# 26. FUTURE EXTENSIBILITY

Do not implement AI features in the initial release.

However, organize the architecture so future versions can support:

- AI-based weekly performance analysis.
- Personalized revision recommendations.
- Knowledge-gap detection.
- Automated quiz generation.
- Additional study groups.
- Additional learners.
- More learning roadmaps.

Do not add unnecessary AI integrations or external dependencies now.

# 27. DEVELOPMENT PROCESS

Follow this development sequence.

Phase 1: Product foundation
- Project structure.
- Design system.
- Authentication.
- Database connection.
- User and group management.

Phase 2: Curriculum
- Import Markdown tracker curriculum.
- Roadmap page.
- Daily learning page.
- Individual progress records.

Phase 3: Study tracking
- Daily activity tracking.
- Study timer.
- Missed-day management.
- Weekly reviews.

Phase 4: Collaboration
- Shared dashboard.
- Leaderboard.
- Real-time updates.
- Notifications.

Phase 5: Additional modules
- Labs.
- Projects.
- Skills matrix.
- Job applications.
- Interview preparation.

Phase 6: Analytics
- Personal analytics.
- Comparative analytics.
- Charts and reports.

Phase 7: Security and deployment
- Authorization testing.
- Input validation testing.
- API security testing.
- Responsive testing.
- Production deployment.

# 28. QUALITY REQUIREMENTS

The final application must:

- Be fully functional.
- Be responsive on desktop, tablet and mobile.
- Have no fake dashboard statistics.
- Have no nonfunctional buttons.
- Have no placeholder navigation links.
- Persist data in MongoDB.
- Handle loading, empty and error states.
- Have appropriate validation messages.
- Support independent user progress.
- Support shared group progress.
- Prevent unauthorized access.
- Include useful seed data for development.
- Include proper documentation.

Test the application using two separate accounts.

Verify that one user's updates do not accidentally change the other user's individual records.

Verify that shared statistics update correctly.

# 29. FINAL EXPECTATION

Deliver a polished, secure and maintainable cybersecurity learning command center.

The application should make it easy for two students to:

- Know what to study today.
- Record what they learned.
- Track practical cybersecurity experience.
- Measure actual study hours.
- Monitor their progress across 120 days.
- Review their weekly performance.
- Compare progress with each other.
- Build a portfolio of cybersecurity projects.
- Prepare for entry-level cybersecurity roles.

Prioritize correctness, usability, security and maintainability over unnecessary complexity.

Build the application as a real product, not a static dashboard mockup.

Before implementation, provide the architecture, database schema, page structure and development plan. Then implement incrementally, testing each major module before moving forward.
