import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { ProjectTemplate } from '../models/curriculum.js';
import { UserProjectProgress } from '../models/learnerModules.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const projectsRouter = Router();
projectsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid project identifier.');
const urlField = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)]);

projectsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const [projects, records] = await Promise.all([
    ProjectTemplate.find({ curriculumVersion: CURRICULUM_VERSION }).sort({ priority: 1, name: 1 }).lean(),
    UserProjectProgress.find({ userId }).lean(),
  ]);
  const byProject = new Map(records.map(record => [record.projectId.toString(), record]));
  response.json({ projects: projects.map(project => ({ ...project, progress: byProject.get(project._id.toString()) ?? null })) });
}));

projectsRouter.put('/:projectId/progress', asyncHandler(async (request, response) => {
  const projectId = idSchema.parse(request.params.projectId);
  const input = z.object({ status: z.enum(['not started', 'in progress', 'completed', 'on hold']), githubUrl: urlField, evidenceUrl: urlField, nextAction: z.string().max(2000), notes: z.string().max(10000) }).strict().parse(request.body);
  if (!await ProjectTemplate.exists({ _id: projectId, curriculumVersion: CURRICULUM_VERSION })) throw new HttpError(404, 'PROJECT_NOT_FOUND', 'Project was not found.');
  const progress = await UserProjectProgress.findOneAndUpdate({ userId: request.auth!.userId, projectId }, { $set: input }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  response.json({ progress });
}));
