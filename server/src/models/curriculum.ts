import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;

const sharedFields = {
  curriculumVersion: { type: String, required: true, index: true },
};

const roadmapDaySchema = new Schema({
  ...sharedFields,
  dayNumber: { type: Number, required: true, min: 1, max: 120 },
  phase: { type: String, required: true },
  topic: { type: String, required: true },
  objectives: { type: String, required: true },
  handsOnTask: { type: String, required: true },
  weeklyReviewDue: { type: Boolean, required: true, default: false },
}, { timestamps: true });
roadmapDaySchema.index({ curriculumVersion: 1, dayNumber: 1 }, { unique: true });

const weeklyReviewTemplateSchema = new Schema({
  ...sharedFields,
  weekNumber: { type: Number, required: true, min: 1 },
  dayRange: { type: String, required: true },
  theme: { type: String, required: true },
  assessment: { type: String, required: true },
}, { timestamps: true });
weeklyReviewTemplateSchema.index({ curriculumVersion: 1, weekNumber: 1 }, { unique: true });

const labResourceSchema = new Schema({
  curriculumVersion: { type: String, index: true },
  ownerUserId: { type: Types.ObjectId, ref: 'User', default: null, index: true },
  platform: { type: String, required: true },
  name: { type: String, required: true },
  skillTrack: { type: String, required: true },
  url: { type: String, default: '' },
}, { timestamps: true });
labResourceSchema.index({ curriculumVersion: 1, platform: 1, name: 1 }, { unique: true, partialFilterExpression: { curriculumVersion: { $type: 'string' } } });
labResourceSchema.index({ ownerUserId: 1, platform: 1, name: 1 }, { unique: true, partialFilterExpression: { ownerUserId: { $type: 'objectId' } } });

const projectTemplateSchema = new Schema({
  ...sharedFields,
  name: { type: String, required: true },
  priority: { type: String, required: true },
  targetDays: { type: String, required: true },
  scope: { type: String, required: true },
  deliverables: { type: String, required: true },
}, { timestamps: true });
projectTemplateSchema.index({ curriculumVersion: 1, name: 1 }, { unique: true });

const skillTemplateSchema = new Schema({
  ...sharedFields,
  skillArea: { type: String, required: true },
  name: { type: String, required: true },
  targetLevel: { type: Number, required: true, min: 1, max: 5 },
}, { timestamps: true });
skillTemplateSchema.index({ curriculumVersion: 1, skillArea: 1, name: 1 }, { unique: true });

const interviewQuestionSchema = new Schema({
  ...sharedFields,
  category: { type: String, required: true },
  question: { type: String, required: true },
}, { timestamps: true });
interviewQuestionSchema.index({ curriculumVersion: 1, question: 1 }, { unique: true });

export const RoadmapDay = models.RoadmapDay ?? model('RoadmapDay', roadmapDaySchema);
export const WeeklyReviewTemplate = models.WeeklyReviewTemplate ?? model('WeeklyReviewTemplate', weeklyReviewTemplateSchema);
export const LabResource = models.LabResource ?? model('LabResource', labResourceSchema);
export const ProjectTemplate = models.ProjectTemplate ?? model('ProjectTemplate', projectTemplateSchema);
export const SkillTemplate = models.SkillTemplate ?? model('SkillTemplate', skillTemplateSchema);
export const InterviewQuestion = models.InterviewQuestion ?? model('InterviewQuestion', interviewQuestionSchema);
