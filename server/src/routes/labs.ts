import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { LabResource } from '../models/curriculum.js';
import { UserLabProgress } from '../models/learnerModules.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const labsRouter = Router();
labsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid resource identifier.');
const urlField = z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)]);

labsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const [resources, progress] = await Promise.all([
    LabResource.find({ $or: [{ curriculumVersion: CURRICULUM_VERSION }, { ownerUserId: userId }] }).sort({ platform: 1, name: 1 }).lean(),
    UserLabProgress.find({ userId }).lean(),
  ]);
  const byResource = new Map(progress.map(item => [item.resourceId.toString(), item]));
  response.json({ resources: resources.map(resource => ({ ...resource, progress: byResource.get(resource._id.toString()) ?? null, custom: Boolean(resource.ownerUserId) })) });
}));

labsRouter.post('/custom', asyncHandler(async (request, response) => {
  const input = z.object({ platform: z.string().trim().min(1).max(120), name: z.string().trim().min(2).max(240), skillTrack: z.string().trim().min(1).max(180), url: urlField }).strict().parse(request.body);
  const resource = await LabResource.create({ ...input, ownerUserId: request.auth!.userId });
  response.status(201).json({ resource: { ...resource.toObject(), progress: null, custom: true } });
}));

labsRouter.put('/:resourceId/progress', asyncHandler(async (request, response) => {
  const resourceId = idSchema.parse(request.params.resourceId);
  const input = z.object({ status: z.enum(['not started', 'in progress', 'completed']), minutesSpent: z.number().int().min(0).max(100000), keyFindings: z.string().max(5000), evidenceUrl: urlField }).strict().parse(request.body);
  const resource = await LabResource.findOne({ _id: resourceId, $or: [{ curriculumVersion: CURRICULUM_VERSION }, { ownerUserId: request.auth!.userId }] }).select('_id');
  if (!resource) throw new HttpError(404, 'LAB_NOT_FOUND', 'Lab resource was not found.');
  const progress = await UserLabProgress.findOneAndUpdate({ userId: request.auth!.userId, resourceId }, { $set: input }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  response.json({ progress });
}));
