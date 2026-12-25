import { Router } from 'express';
import { z } from 'zod';
import { authenticate } from '../middleware/authenticate.js';
import { InterviewQuestion } from '../models/curriculum.js';
import { InterviewPrepRecord } from '../models/learnerModules.js';
import { CURRICULUM_VERSION } from '../services/curriculumImport.js';
import { asyncHandler } from '../utils/asyncHandler.js';
import { HttpError } from '../utils/httpError.js';

export const interviewsRouter = Router();
interviewsRouter.use(authenticate);
const idSchema = z.string().regex(/^[a-f\d]{24}$/i, 'Invalid interview question identifier.');
const progressFields = {
  answer: z.string().max(10000),
  confidence: z.number().int().min(1).max(5).nullable(),
  needsRevision: z.boolean(),
  revisionNotes: z.string().max(5000),
};
const progressSchema = z.object(progressFields).strict();

interviewsRouter.get('/', asyncHandler(async (request, response) => {
  const userId = request.auth!.userId;
  const [questions, records] = await Promise.all([
    InterviewQuestion.find({ curriculumVersion: CURRICULUM_VERSION }).sort({ category: 1, question: 1 }).lean(),
    InterviewPrepRecord.find({ userId }).lean(),
  ]);
  const byQuestion = new Map(records.filter(record => record.questionId).map(record => [record.questionId!.toString(), record]));
  const shared = questions.map(question => ({ ...question, progress: byQuestion.get(question._id.toString()) ?? null, custom: false }));
  const custom = records.filter(record => !record.questionId).map(record => ({ _id: record._id, category: record.category, question: record.question, progress: record, custom: true }));
  response.json({ questions: [...shared, ...custom] });
}));

interviewsRouter.post('/custom', asyncHandler(async (request, response) => {
  const input = z.object({ category: z.string().trim().min(1).max(100), question: z.string().trim().min(5).max(3000) }).strict().parse(request.body);
  const record = await InterviewPrepRecord.create({ userId: request.auth!.userId, ...input });
  response.status(201).json({ question: { _id: record.id, category: record.category, question: record.question, progress: record, custom: true } });
}));

interviewsRouter.put('/questions/:questionId', asyncHandler(async (request, response) => {
  const questionId = idSchema.parse(request.params.questionId);
  const input = progressSchema.parse(request.body);
  const question = await InterviewQuestion.findOne({ _id: questionId, curriculumVersion: CURRICULUM_VERSION }).select('category question');
  if (!question) throw new HttpError(404, 'INTERVIEW_QUESTION_NOT_FOUND', 'Interview question was not found.');
  const progress = await InterviewPrepRecord.findOneAndUpdate({ userId: request.auth!.userId, questionId }, { $set: { ...input, category: question.category, question: question.question } }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true });
  response.json({ progress });
}));

interviewsRouter.put('/custom/:recordId', asyncHandler(async (request, response) => {
  const recordId = idSchema.parse(request.params.recordId);
  const input = progressSchema.parse(request.body);
  const progress = await InterviewPrepRecord.findOneAndUpdate({ _id: recordId, userId: request.auth!.userId, questionId: null }, { $set: input }, { new: true, runValidators: true });
  if (!progress) throw new HttpError(404, 'INTERVIEW_QUESTION_NOT_FOUND', 'Your custom interview question was not found.');
  response.json({ progress });
}));
