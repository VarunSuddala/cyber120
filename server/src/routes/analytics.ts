import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { GroupMembership, StudyGroup, User } from '../models/identity.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { getUserAnalytics } from '../services/analyticsService.js';
import { LeaderboardSnapshot } from '../models/leaderboardSnapshot.js';

export const analyticsRouter = Router();
analyticsRouter.use(authenticate);

analyticsRouter.get('/me', asyncHandler(async (request, response) => {
  response.json({ analytics: await getUserAnalytics(request.auth!.userId) });
}));

analyticsRouter.get('/groups/:groupId', asyncHandler(async (request, response) => {
  const groupId = request.params.groupId;
  const member = await GroupMembership.exists({ groupId, userId: request.auth!.userId });
  if (!member) throw new HttpError(404, 'GROUP_NOT_FOUND', 'Study group was not found.');
  const group = await StudyGroup.findById(groupId).select('name');
  if (!group) throw new HttpError(404, 'GROUP_NOT_FOUND', 'Study group was not found.');
  const memberships = await GroupMembership.find({ groupId }).select('userId role joinedAt').sort({ joinedAt: 1 }).lean();
  const userIds = memberships.map(item => item.userId);
  const users = await User.find({ _id: { $in: userIds } }).select('name').lean();
  const names = new Map(users.map(user => [user._id.toString(), user.name]));
  const learners = await Promise.all(memberships.map(async membership => ({
    id: membership.userId.toString(),
    name: names.get(membership.userId.toString()) ?? 'Learner',
    role: membership.role,
    ...(await getUserAnalytics(membership.userId.toString())),
  })));
  response.json({ group: { id: group.id, name: group.name }, learners });
}));

analyticsRouter.get('/groups/:groupId/history', asyncHandler(async (request, response) => {
  const groupId = request.params.groupId;
  const member = await GroupMembership.exists({ groupId, userId: request.auth!.userId });
  if (!member) throw new HttpError(404, 'GROUP_NOT_FOUND', 'Study group was not found.');
  const days = z.coerce.number().int().min(1).max(90).default(30).parse(request.query.days);
  const snapshots = await LeaderboardSnapshot.find({ groupId }).sort({ dateKey: -1 }).limit(days).lean();
  response.json({ snapshots: snapshots.reverse() });
}));
