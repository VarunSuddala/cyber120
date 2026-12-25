import { z } from 'zod';

const dateOnly = z.iso.date();
const optionalText = (maximum: number) => z.string().max(maximum).optional();

export const progressUpdateSchema = z.object({
  checklist: z.object({
    theory: z.boolean().optional(),
    handsOnLab: z.boolean().optional(),
    projectInvestigation: z.boolean().optional(),
    notesDocumentation: z.boolean().optional(),
    interviewPreparation: z.boolean().optional(),
  }).strict().optional(),
  actualMinutes: z.number().int().min(0).max(1440).optional(),
  actualDate: dateOnly.optional(),
  scheduledDate: dateOnly.optional(),
  confidence: z.number().int().min(1).max(5).nullable().optional(),
  learned: optionalText(5000),
  practiced: optionalText(5000),
  keyFindings: optionalText(5000),
  challenges: optionalText(5000),
  blockers: optionalText(2000),
  nextAction: optionalText(1000),
  evidenceUrl: z.union([z.literal(''), z.url().max(2048)]).optional(),
}).strict().refine(value => Object.keys(value).length > 0, 'Provide at least one field to save.');

export const completeDaySchema = z.object({
  confirmed: z.literal(true),
  completionDate: dateOnly.optional(),
}).strict();

export const progressStatusSchema = z.object({
  status: z.enum(['not started', 'in progress', 'missed', 'rescheduled', 'completed']),
  scheduledDate: dateOnly.optional(),
}).strict().superRefine((value, context) => {
  if (value.status === 'rescheduled' && !value.scheduledDate) {
    context.addIssue({ code: 'custom', path: ['scheduledDate'], message: 'Choose a date when rescheduling this study day.' });
  }
});
