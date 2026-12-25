import cors from 'cors';
import cookieParser from 'cookie-parser';
import dotenv from 'dotenv';
import express from 'express';
import helmet from 'helmet';
import mongoose from 'mongoose';
import { authRouter } from './routes/auth.js';
import { groupsRouter } from './routes/groups.js';
import { roadmapRouter } from './routes/roadmap.js';
import { progressRouter } from './routes/progress.js';
import { sessionsRouter } from './routes/sessions.js';
import { weeklyReviewsRouter } from './routes/weeklyReviews.js';
import { analyticsRouter } from './routes/analytics.js';
import { labsRouter } from './routes/labs.js';
import { projectsRouter } from './routes/projects.js';
import { skillsRouter } from './routes/skills.js';
import { interviewsRouter } from './routes/interviews.js';
import { jobApplicationsRouter } from './routes/jobApplications.js';
import { notificationsRouter } from './routes/notifications.js';
import { profileRouter } from './routes/profile.js';
import { runNotificationScheduler } from './services/notificationService.js';
import { errorHandler, notFound } from './middleware/errors.js';

dotenv.config({ path: new URL('../../.env', import.meta.url) });

const app = express();
const port = Number(process.env.PORT ?? 4000);
const clientOrigin = process.env.CLIENT_ORIGIN ?? 'http://localhost:5173';

app.disable('x-powered-by');
if (process.env.NODE_ENV === 'production') app.set('trust proxy', 1);
app.use(helmet());
app.use(cors({ origin: clientOrigin, credentials: true }));
app.use(express.json({ limit: '32kb' }));
app.use(cookieParser());

app.get('/api/health', (_request, response) => {
  response.status(200).json({ status: 'ok', database: mongoose.connection.readyState === 1 ? 'connected' : 'not connected' });
});

app.use('/api/auth', authRouter);
app.use('/api/groups', groupsRouter);
app.use('/api/roadmap', roadmapRouter);
app.use('/api/progress', progressRouter);
app.use('/api/sessions', sessionsRouter);
app.use('/api/weekly-reviews', weeklyReviewsRouter);
app.use('/api/analytics', analyticsRouter);
app.use('/api/labs', labsRouter);
app.use('/api/projects', projectsRouter);
app.use('/api/skills', skillsRouter);
app.use('/api/interviews', interviewsRouter);
app.use('/api/job-applications', jobApplicationsRouter);
app.use('/api/notifications', notificationsRouter);
app.use('/api/profile', profileRouter);
app.use(notFound);
app.use(errorHandler);

async function start() {
  const mongoUri = process.env.MONGODB_URI;
  const jwtSecret = process.env.JWT_ACCESS_SECRET;
  if (!mongoUri) throw new Error('MONGODB_URI is required before starting the API.');
  if (!jwtSecret || jwtSecret.length < 32 || jwtSecret.includes('replace-with')) throw new Error('Set JWT_ACCESS_SECRET to a random value of at least 32 characters.');
  await mongoose.connect(mongoUri);
  let schedulerRunning = false;
  const runScheduledNotifications = async () => {
    if (schedulerRunning) return;
    schedulerRunning = true;
    try { await runNotificationScheduler(); } catch (error) { console.error('Notification scheduler failed:', error); }
    finally { schedulerRunning = false; }
  };
  void runScheduledNotifications();
  setInterval(() => { void runScheduledNotifications(); }, 60_000);
  app.listen(port, () => console.info(`CyberTrack API listening on port ${port}`));
}

start().catch(error => {
  console.error('API startup failed:', error);
  process.exitCode = 1;
});
