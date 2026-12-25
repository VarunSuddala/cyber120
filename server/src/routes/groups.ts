import { createHash, randomBytes } from 'node:crypto';
import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { GroupInvite, GroupMembership, StudyGroup } from '../models/identity.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { createGroupSchema, joinGroupSchema } from '../validators/auth.js';

export const groupsRouter = Router();
groupsRouter.use(authenticate);

groupsRouter.get('/', asyncHandler(async (request, response) => {
  const memberships = await GroupMembership.find({ userId: request.auth!.userId })
    .sort({ joinedAt: -1 }).populate('groupId', 'name ownerUserId createdAt');
  response.json({ groups: memberships.filter(item => item.groupId).map(item => ({
    id: (item.groupId as unknown as { id: string }).id,
    name: (item.groupId as unknown as { name: string }).name,
    role: item.role,
    joinedAt: item.joinedAt,
  })) });
}));

groupsRouter.post('/', asyncHandler(async (request, response) => {
  const { name } = createGroupSchema.parse(request.body);
  const group = await StudyGroup.create({ name, ownerUserId: request.auth!.userId });
  try {
    await GroupMembership.create({ groupId: group.id, userId: request.auth!.userId, role: 'owner' });
  } catch (error) {
    await StudyGroup.findByIdAndDelete(group.id);
    throw error;
  }
  response.status(201).json({ group: { id: group.id, name: group.name, role: 'owner' } });
}));

groupsRouter.post('/:groupId/invitations', asyncHandler(async (request, response) => {
  const membership = await GroupMembership.findOne({ groupId: request.params.groupId, userId: request.auth!.userId, role: 'owner' });
  if (!membership) throw new HttpError(404, 'GROUP_NOT_FOUND', 'Study group was not found.');
  const inviteCode = randomBytes(32).toString('base64url');
  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const expiresAt = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  await GroupInvite.create({ groupId: membership.groupId, createdByUserId: request.auth!.userId, tokenHash, expiresAt });
  response.status(201).json({ inviteCode, expiresAt });
}));

groupsRouter.post('/join', asyncHandler(async (request, response) => {
  const { inviteCode } = joinGroupSchema.parse(request.body);
  const tokenHash = createHash('sha256').update(inviteCode).digest('hex');
  const invite = await GroupInvite.findOneAndUpdate({ tokenHash, acceptedAt: null, expiresAt: { $gt: new Date() } }, {
    $set: { acceptedAt: new Date(), acceptedByUserId: request.auth!.userId },
  }, { new: true });
  if (!invite) throw new HttpError(404, 'INVITE_INVALID', 'This invite is invalid, expired, or already used.');
  const membership = await GroupMembership.findOneAndUpdate({ groupId: invite.groupId, userId: request.auth!.userId }, {
    $setOnInsert: { role: 'member', joinedAt: new Date() },
  }, { new: true, upsert: true });
  const group = await StudyGroup.findById(invite.groupId).select('name');
  if (!group) throw new HttpError(404, 'GROUP_NOT_FOUND', 'Study group was not found.');
  response.status(200).json({ group: { id: group.id, name: group.name, role: membership.role } });
}));
