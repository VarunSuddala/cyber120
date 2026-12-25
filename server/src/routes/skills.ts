import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { SkillTemplate } from '../models/curriculum.js';
import { UserSkill } from '../models/learnerModules.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const skillsRouter = Router();
skillsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid skill identifier.');

skillsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const [skills, records] = await Promise.all([
    SkillTemplate.find({ curriculumVersion: CURRICULUM_VERSION }).sort({ skillArea: 1, name: 1 }).lean(),
    UserSkill.find({ userId }).lean(),
  ]);
  const bySkill = new Map(records.map(record => [record.skillId.toString(), record]));
  response.json({ skills: skills.map(skill => ({ ...skill, progress: bySkill.get(skill._id.toString()) ?? null })) });
}));

skillsRouter.put('/:skillId', asyncHandler(async (request, response) => {
  const skillId = idSchema.parse(request.params.skillId);
  const input = z.object({ currentLevel: z.number().int().min(1).max(5).nullable(), evidence: z.string().max(5000), knowledgeGap: z.string().max(5000), nextImprovement: z.string().max(5000) }).strict().parse(request.body);
  if (!await SkillTemplate.exists({ _id: skillId, curriculumVersion: CURRICULUM_VERSION })) throw new HttpError(404, 'SKILL_NOT_FOUND', 'Skill was not found.');
  const record = await UserSkill.findOneAndUpdate({ userId: request.auth!.userId, skillId }, { $set: { ...input, lastReviewedAt: new Date() } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  response.json({ skill: record });
}));
