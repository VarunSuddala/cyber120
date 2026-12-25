import { z } from 'zod';

export const weeklyReviewUpdateSchema = z.object({
  status: z.enum(['in progress', 'completed']),
  score: z.number().int().min(0).max(100).nullable().optional(),
  whatWentWell: z.string().max(5000).optional(),
  knowledgeGaps: z.string().max(5000).optional(),
  improvements: z.string().max(5000).optional(),
  applicationsCount: z.number().int().min(0).max(1000).optional(),
}).strict();
