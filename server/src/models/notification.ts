import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;
const notificationSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  type: { type: String, enum: ['friend_completed_day', 'friend_logged_session', 'daily_reminder', 'missed_day_reminder', 'weekly_review_reminder', 'streak_update', 'weekly_review_completed', 'project_deadline', 'application_follow_up'], required: true },
  title: { type: String, required: true, maxlength: 160 },
  message: { type: String, required: true, maxlength: 500 },
  target: { type: String, maxlength: 250, default: '' },
  readAt: { type: Date, default: null },
  dedupeKey: { type: String, default: undefined },
}, { timestamps: true });
notificationSchema.index({ userId: 1, readAt: 1, createdAt: -1 });
notificationSchema.index({ userId: 1, dedupeKey: 1 }, { unique: true, partialFilterExpression: { dedupeKey: { $type: 'string' } } });

export const Notification = models.Notification ?? model('Notification', notificationSchema);
