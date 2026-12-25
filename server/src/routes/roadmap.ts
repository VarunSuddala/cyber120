import { Router } from 'express';
import { z } from 'zod';
import { RoadmapDay } from '../models/curriculum.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { HttpError } from '../utils/httpError.js';

export const roadmapRouter = Router();

const listQuerySchema = z.object({
  phase: z.string().trim().min(1).max(80).optional(),
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(120).default(30),
}).strict();

roadmapRouter.get('/', asyncHandler(async (request, response) => {
  const query = listQuerySchema.parse(request.query);
  const filter = { curriculumVersion: CURRICULUM_VERSION, ...(query.phase ? { phase: query.phase } : {}) };
  const [days, total] = await Promise.all([
    RoadmapDay.find(filter).sort({ dayNumber: 1 }).skip((query.page - 1) * query.limit).limit(query.limit)
      .select('dayNumber phase topic objectives handsOnTask weeklyReviewDue').lean(),
    RoadmapDay.countDocuments(filter),
  ]);
  if (total === 0) throw new HttpError(503, 'CURRICULUM_NOT_IMPORTED', 'The curriculum has not been imported yet.');
  response.json({ days, page: query.page, limit: query.limit, total, totalPages: Math.ceil(total / query.limit) });
}));

roadmapRouter.get('/:dayNumber', asyncHandler(async (request, response) => {
  const dayNumber = z.coerce.number().int().min(1).max(120).parse(request.params.dayNumber);
  const day = await RoadmapDay.findOne({ curriculumVersion: CURRICULUM_VERSION, dayNumber })
    .select('dayNumber phase topic objectives handsOnTask weeklyReviewDue').lean();
  if (!day) throw new HttpError(404, 'ROADMAP_DAY_NOT_FOUND', 'That roadmap day was not found.');
  response.json({ day });
}));
