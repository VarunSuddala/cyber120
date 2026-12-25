import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { User } from '../models/identity.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const profileRouter = Router();
profileRouter.use(authenticate);

const profileSchema = z.object({
  name: z.string().trim().min(2).max(80),
  avatar: z.union([z.literal(''), z.url({ protocol: /^https?$/ })]).default(''),
  studyPlanStartDate: z.union([z.literal(''), z.iso.date()]).default(''),
  timeZone: z.string().min(1).max(80).refine(value => { try { new Intl.DateTimeFormat('en', { timeZone: value }); return true; } catch { return false; } }).default('UTC'),
}).strict();

profileRouter.put('/', asyncHandler(async (request, response) => {
  const input = profileSchema.parse(request.body);
  const user = await User.findByIdAndUpdate(request.auth!.userId, {
    $set: {
      name: input.name,
      avatar: input.avatar,
      studyPlanStartDate: input.studyPlanStartDate ? new Date(`${input.studyPlanStartDate}T00:00:00.000Z`) : null,
      timeZone: input.timeZone,
    },
  }, { new: true, runValidators: true });
  if (!user) throw new HttpError(401, 'UNAUTHENTICATED', 'Your account is no longer available.');
  response.json({ user: { id: user.id, name: user.name, email: user.email, avatar: user.avatar, studyPlanStartDate: user.studyPlanStartDate ?? null, timeZone: user.timeZone } });
}));
