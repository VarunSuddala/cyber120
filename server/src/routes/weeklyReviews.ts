import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { WeeklyReviewTemplate } from '../models/curriculum.js';
import { UserWeeklyReview } from '../models/weeklyReview.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { weeklyReviewUpdateSchema } from '../validators/weeklyReview.js';
import { notifyGroupPeers } from '../services/notificationService.js';
import { User } from '../models/identity.js';

export const weeklyReviewsRouter = Router();
weeklyReviewsRouter.use(authenticate);
const weekNumberSchema = z.coerce.number().int().min(1).max(18);

weeklyReviewsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const [templates, records] = await Promise.all([
    WeeklyReviewTemplate.find({ curriculumVersion: CURRICULUM_VERSION }).sort({ weekNumber: 1 }).lean(),
    UserWeeklyReview.find({ userId, curriculumVersion: CURRICULUM_VERSION }).select('-history').lean(),
  ]);
  if (templates.length === 0) throw new HttpError(503, 'CURRICULUM_NOT_IMPORTED', 'The curriculum has not been imported yet.');
  const byWeek = new Map(records.map(record => [record.weekNumber, record]));
  response.json({ reviews: templates.map(template => ({ ...template, progress: byWeek.get(template.weekNumber) ?? null })) });
}));

weeklyReviewsRouter.put('/:weekNumber', asyncHandler(async (request, response) => {
  const weekNumber = weekNumberSchema.parse(request.params.weekNumber);
  const input = weeklyReviewUpdateSchema.parse(request.body);
  const template = await WeeklyReviewTemplate.exists({ curriculumVersion: CURRICULUM_VERSION, weekNumber });
  if (!template) throw new HttpError(404, 'REVIEW_WEEK_NOT_FOUND', 'That weekly review was not found.');
  const userId = request.auth!.userId;
  const previous = await UserWeeklyReview.findOne({ userId, curriculumVersion: CURRICULUM_VERSION, weekNumber }).select('status');
  const review = await UserWeeklyReview.findOneAndUpdate({ userId: request.auth!.userId, curriculumVersion: CURRICULUM_VERSION, weekNumber }, {
    $set: input,
    $push: { history: { action: input.status, createdAt: new Date() } },
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select('-history');
  if (input.status === 'completed' && previous?.status !== 'completed') {
    const user = await User.findById(userId).select('name');
    if (user) await notifyGroupPeers(userId, 'weekly_review_completed', 'Weekly review completed', `${user.name} completed the Week ${weekNumber} review.`, '/weekly-reviews');
  }
  response.json({ review });
}));
