import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;
const historySchema = new Schema({ action: { type: String, required: true }, createdAt: { type: Date, default: Date.now } }, { _id: false });

const userWeeklyReviewSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  curriculumVersion: { type: String, required: true },
  weekNumber: { type: Number, required: true, min: 1, max: 18 },
  status: { type: String, enum: ['not started', 'in progress', 'completed'], default: 'not started', required: true },
  score: { type: Number, min: 0, max: 100, default: null },
  whatWentWell: { type: String, maxlength: 5000, default: '' },
  knowledgeGaps: { type: String, maxlength: 5000, default: '' },
  improvements: { type: String, maxlength: 5000, default: '' },
  applicationsCount: { type: Number, min: 0, max: 1000, default: 0 },
  history: { type: [historySchema], default: [] },
}, { timestamps: true });
userWeeklyReviewSchema.index({ userId: 1, curriculumVersion: 1, weekNumber: 1 }, { unique: true });

export const UserWeeklyReview = models.UserWeeklyReview ?? model('UserWeeklyReview', userWeeklyReviewSchema);
