import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { StudySession } from '../models/studySession.js';
import { RoadmapDay } from '../models/curriculum.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';
import { createSessionSchema, listSessionsSchema } from '../validators/sessions.js';

export const sessionsRouter = Router();
sessionsRouter.use(authenticate);

sessionsRouter.get('/', asyncHandler(async (request, response) => {
  const { page, limit } = listSessionsSchema.parse(request.query);
  const userId = request.auth!.userId;
  const [sessions, total] = await Promise.all([
    StudySession.find({ userId }).sort({ startTime: -1 }).skip((page - 1) * limit).limit(limit).lean(),
    StudySession.countDocuments({ userId }),
  ]);
  response.json({ sessions, page, limit, total, totalPages: Math.ceil(total / limit) });
}));

sessionsRouter.post('/', asyncHandler(async (request, response) => {
  const input = createSessionSchema.parse(request.body);
  if (input.roadmapDayNumber) {
    const dayExists = await RoadmapDay.exists({ curriculumVersion: CURRICULUM_VERSION, dayNumber: input.roadmapDayNumber });
    if (!dayExists) throw new HttpError(404, 'ROADMAP_DAY_NOT_FOUND', 'The related roadmap day is unavailable.');
  }
  const identity = { userId: request.auth!.userId, idempotencyKey: input.idempotencyKey };
  const update = { $setOnInsert: {
    userId: request.auth!.userId,
    idempotencyKey: input.idempotencyKey,
    startTime: new Date(input.startTime),
    endTime: new Date(input.endTime),
    durationSeconds: input.durationSeconds,
    roadmapDayNumber: input.roadmapDayNumber ?? null,
    category: input.category,
    timerMode: input.timerMode,
  } };
  let result;
  try {
    result = await StudySession.findOneAndUpdate(identity, update, { new: true, upsert: true, runValidators: true }).lean();
  } catch (error) {
    if (!(typeof error === 'object' && error !== null && 'code' in error && error.code === 11000)) throw error;
    result = await StudySession.findOne(identity).lean();
  }
  response.status(201).json({ session: result });
}));
