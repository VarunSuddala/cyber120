import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { Notification } from '../models/notification.js';
import { User } from '../models/identity.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { subscribeNotifications } from '../services/notificationService.js';

export const notificationsRouter = Router();
notificationsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid notification identifier.');
const preferencesSchema = z.object({
  dailyReminders: z.boolean(),
  missedDayReminders: z.boolean(),
  weeklyReviewReminders: z.boolean(),
  friendMilestones: z.boolean(),
  streakUpdates: z.boolean(),
  projectDeadlines: z.boolean(),
  applicationFollowUps: z.boolean(),
  browserNotifications: z.boolean(),
}).strict();

notificationsRouter.get('/stream', (request, response) => {
  const userId = request.auth!.userId;
  response.status(200).set({ 'Content-Type': 'text/event-stream', 'Cache-Control': 'no-cache, no-transform', Connection: 'keep-alive', 'X-Accel-Buffering': 'no' });
  response.flushHeaders();
  response.write('event: ready\ndata: {}\n\n');
  const unsubscribe = subscribeNotifications(userId, payload => response.write(`event: notification\ndata: ${JSON.stringify(payload)}\n\n`));
  const heartbeat = setInterval(() => response.write(': keepalive\n\n'), 25_000);
  request.on('close', () => { clearInterval(heartbeat); unsubscribe(); response.end(); });
});

notificationsRouter.get('/', asyncHandler(async (request, response) => {
  const query = z.object({ page: z.coerce.number().int().min(1).default(1), limit: z.coerce.number().int().min(1).max(100).default(30), unreadOnly: z.enum(['true', 'false']).default('false') }).strict().parse(request.query);
  const userId = request.auth!.userId;
  const filter = { userId, ...(query.unreadOnly === 'true' ? { readAt: null } : {}) };
  const [notifications, total, unread] = await Promise.all([
    Notification.find(filter).sort({ createdAt: -1 }).skip((query.page - 1) * query.limit).limit(query.limit).lean(),
    Notification.countDocuments(filter),
    Notification.countDocuments({ userId, readAt: null }),
  ]);
  response.json({ notifications, total, unread, page: query.page, limit: query.limit });
}));

notificationsRouter.get('/preferences', asyncHandler(async (request, response) => {
  const user = await User.findById(request.auth!.userId).select('notificationPreferences');
  if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Your account is no longer available.');
  response.json({ preferences: user.notificationPreferences });
}));

notificationsRouter.put('/preferences', asyncHandler(async (request, response) => {
  const preferences = preferencesSchema.parse(request.body);
  const user = await User.findByIdAndUpdate(request.auth!.userId, { $set: { notificationPreferences: preferences } }, { new: true, runValidators: true }).select('notificationPreferences');
  if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Your account is no longer available.');
  response.json({ preferences: user.notificationPreferences });
}));

notificationsRouter.put('/read-all', asyncHandler(async (request, response) => {
  const result = await Notification.updateMany({ userId: request.auth!.userId, readAt: null }, { $set: { readAt: new Date() } });
  response.json({ updated: result.modifiedCount });
}));

notificationsRouter.put('/:notificationId/read', asyncHandler(async (request, response) => {
  const notificationId = idSchema.parse(request.params.notificationId);
  const notification = await Notification.findOneAndUpdate({ _id: notificationId, userId: request.auth!.userId }, { $set: { readAt: new Date() } }, { new: true });
  if (!notification) throw new HttpError(404, 'NOTIFICATION_NOT_FOUND', 'Notification was not found.');
  response.json({ notification });
}));
