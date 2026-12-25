import { z } from 'zod';

export const createSessionSchema = z.object({
  idempotencyKey: z.uuid(),
  startTime: z.iso.datetime(),
  endTime: z.iso.datetime(),
  durationSeconds: z.number().int().min(1).max(86400),
  roadmapDayNumber: z.number().int().min(1).max(120).optional(),
  category: z.enum(['theory', 'hands-on lab', 'project/investigation', 'notes/documentation', 'interview preparation', 'other']),
  timerMode: z.enum(['stopwatch', 'pomodoro']),
}).strict().superRefine((value, context) => {
  if (new Date(value.endTime).getTime() <= new Date(value.startTime).getTime()) {
    context.addIssue({ code: 'custom', path: ['endTime'], message: 'End time must be after start time.' });
  }
});

export const listSessionsSchema = z.object({
  page: z.coerce.number().int().min(1).default(1),
  limit: z.coerce.number().int().min(1).max(100).default(30),
}).strict();
