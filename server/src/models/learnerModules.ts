import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;

const userLabProgressSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  resourceId: { type: Types.ObjectId, ref: 'LabResource', required: true },
  status: { type: String, enum: ['not started', 'in progress', 'completed'], default: 'not started', required: true },
  minutesSpent: { type: Number, min: 0, max: 100000, default: 0 },
  keyFindings: { type: String, maxlength: 5000, default: '' },
  evidenceUrl: { type: String, maxlength: 2048, default: '' },
}, { timestamps: true });
userLabProgressSchema.index({ userId: 1, resourceId: 1 }, { unique: true });

const userProjectProgressSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  projectId: { type: Types.ObjectId, ref: 'ProjectTemplate', required: true },
  status: { type: String, enum: ['not started', 'in progress', 'completed', 'on hold'], default: 'not started', required: true },
  githubUrl: { type: String, maxlength: 2048, default: '' },
  evidenceUrl: { type: String, maxlength: 2048, default: '' },
  nextAction: { type: String, maxlength: 2000, default: '' },
  notes: { type: String, maxlength: 10000, default: '' },
}, { timestamps: true });
userProjectProgressSchema.index({ userId: 1, projectId: 1 }, { unique: true });

const userSkillSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  skillId: { type: Types.ObjectId, ref: 'SkillTemplate', required: true },
  currentLevel: { type: Number, min: 1, max: 5, default: null },
  evidence: { type: String, maxlength: 5000, default: '' },
  knowledgeGap: { type: String, maxlength: 5000, default: '' },
  nextImprovement: { type: String, maxlength: 5000, default: '' },
  lastReviewedAt: { type: Date, default: null },
}, { timestamps: true });
userSkillSchema.index({ userId: 1, skillId: 1 }, { unique: true });

const interviewPrepRecordSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  questionId: { type: Types.ObjectId, ref: 'InterviewQuestion', default: null },
  category: { type: String, required: true, maxlength: 100 },
  question: { type: String, required: true, maxlength: 3000 },
  answer: { type: String, maxlength: 10000, default: '' },
  confidence: { type: Number, min: 1, max: 5, default: null },
  needsRevision: { type: Boolean, default: false },
  revisionNotes: { type: String, maxlength: 5000, default: '' },
}, { timestamps: true });
interviewPrepRecordSchema.index({ userId: 1, questionId: 1 }, { unique: true, partialFilterExpression: { questionId: { $type: 'objectId' } } });
interviewPrepRecordSchema.index({ userId: 1, category: 1 });

const applicationSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  company: { type: String, required: true, trim: true, maxlength: 160 },
  role: { type: String, required: true, trim: true, maxlength: 160 },
  jobUrl: { type: String, maxlength: 2048, default: '' },
  location: { type: String, maxlength: 160, default: '' },
  dateFound: { type: Date, default: null },
  status: { type: String, enum: ['to apply', 'applied', 'assessment', 'interview', 'selected', 'rejected', 'on hold'], default: 'to apply', required: true },
  dateApplied: { type: Date, default: null },
  followUpDate: { type: Date, default: null },
  contact: { type: String, maxlength: 500, default: '' },
  keywords: { type: String, maxlength: 5000, default: '' },
  resumeVersion: { type: String, maxlength: 250, default: '' },
  notes: { type: String, maxlength: 10000, default: '' },
}, { timestamps: true });
applicationSchema.index({ userId: 1, status: 1, updatedAt: -1 });

export const UserLabProgress = models.UserLabProgress ?? model('UserLabProgress', userLabProgressSchema);
export const UserProjectProgress = models.UserProjectProgress ?? model('UserProjectProgress', userProjectProgressSchema);
export const UserSkill = models.UserSkill ?? model('UserSkill', userSkillSchema);
export const InterviewPrepRecord = models.InterviewPrepRecord ?? model('InterviewPrepRecord', interviewPrepRecordSchema);
export const JobApplication = models.JobApplication ?? model('JobApplication', applicationSchema);
