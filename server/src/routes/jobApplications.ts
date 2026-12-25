import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { JobApplication } from '../models/learnerModules.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const jobApplicationsRouter = Router();
jobApplicationsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid application identifier.');
const dateField = z.union([z.literal(''), z.iso.date()]);
const applicationFields = {
  company: z.string().trim().min(1).max(160),
  role: z.string().trim().min(1).max(160),
  jobUrl: z.union([z.literal(''), z.url({ protocol: /^https?$/ }).max(2048)]),
  location: z.string().max(160),
  dateFound: dateField,
  status: z.enum(['to apply', 'applied', 'assessment', 'interview', 'selected', 'rejected', 'on hold']),
  dateApplied: dateField,
  followUpDate: dateField,
  contact: z.string().max(500),
  keywords: z.string().max(5000),
  resumeVersion: z.string().max(250),
  notes: z.string().max(10000),
};
const createSchema = z.object(applicationFields).strict();
const updateSchema = z.object(applicationFields).partial().strict().refine(value => Object.keys(value).length > 0, 'Provide at least one field to update.');

function dateValues(input: Record<string, unknown>) {
  return Object.fromEntries(Object.entries(input).map(([key, value]) => [key, ['dateFound', 'dateApplied', 'followUpDate'].includes(key) ? value ? new Date(`${value}T00:00:00.000Z`) : null : value]));
}

jobApplicationsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const applications = await JobApplication.find({ userId }).sort({ updatedAt: -1 }).lean();
  response.json({ applications });
}));

jobApplicationsRouter.post('/', asyncHandler(async (request, response) => {
  const input = createSchema.parse(request.body);
  const application = await JobApplication.create({ userId: request.auth!.userId, ...dateValues(input) });
  response.status(201).json({ application });
}));

jobApplicationsRouter.put('/:applicationId', asyncHandler(async (request, response) => {
  const applicationId = idSchema.parse(request.params.applicationId);
  const input = dateValues(updateSchema.parse(request.body));
  const application = await JobApplication.findOneAndUpdate({ _id: applicationId, userId: request.auth!.userId }, { $set: input }, { new: true, runValidators: true });
  if (!application) throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Job application was not found.');
  response.json({ application });
}));

jobApplicationsRouter.delete('/:applicationId', asyncHandler(async (request, response) => {
  const applicationId = idSchema.parse(request.params.applicationId);
  const deleted = await JobApplication.findOneAndDelete({ _id: applicationId, userId: request.auth!.userId });
  if (!deleted) throw new HttpError(404, 'APPLICATION_NOT_FOUND', 'Job application was not found.');
  response.status(204).end();
}));
