import { Router } from 'express';
import { authenticate } from '../middleware/authenticate.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { completeDaySchema, progressStatusSchema, progressUpdateSchema } from '../validators/progress.js';
import { completeDay, getDayHistory, getDayProgress, listUserProgress, reopenDay, saveDayProgress, updateDayStatus } from '../services/progressService.js';
import { HttpError } from '../utils/httpError.js';
import { z } from 'zod';

export const progressRouter = Router();
progressRouter.use(authenticate);

const dayNumberSchema = z.coerce.number().int().min(1).max(120);

progressRouter.get('/days', asyncHandler(async (request, response) => {
  response.json({ days: await listUserProgress(request.auth!.userId) });
}));

progressRouter.get('/days/:dayNumber/history', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  response.json({ history: await getDayHistory(request.auth!.userId, dayNumber) });
}));

progressRouter.get('/days/:dayNumber', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  response.json({ progress: await getDayProgress(request.auth!.userId, dayNumber) });
}));

progressRouter.put('/days/:dayNumber', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  const input = progressUpdateSchema.parse(request.body);
  response.json({ progress: await saveDayProgress(request.auth!.userId, dayNumber, input) });
}));

progressRouter.post('/days/:dayNumber/complete', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  const { completionDate } = completeDaySchema.parse(request.body);
  response.json({ progress: await completeDay(request.auth!.userId, dayNumber, completionDate) });
}));

progressRouter.post('/days/:dayNumber/reopen', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  response.json({ progress: await reopenDay(request.auth!.userId, dayNumber) });
}));

progressRouter.patch('/days/:dayNumber/status', asyncHandler(async (request, response) => {
  const dayNumber = dayNumberSchema.parse(request.params.dayNumber);
  const input = progressStatusSchema.parse(request.body);
  if (input.status === 'completed') throw new HttpError(400, 'CONFIRM_COMPLETION', 'Use the explicit completion action to mark a day completed.');
  response.json({ progress: await updateDayStatus(request.auth!.userId, dayNumber, input.status, input.scheduledDate) });
}));
