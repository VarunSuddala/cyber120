import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;

const studySessionSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
  idempotencyKey: { type: String, required: true },
  startTime: { type: Date, required: true },
  endTime: { type: Date, required: true },
  durationSeconds: { type: Number, required: true, min: 1, max: 86400 },
  roadmapDayNumber: { type: Number, min: 1, max: 120, default: null },
  category: { type: String, enum: ['theory', 'hands-on lab', 'project/investigation', 'notes/documentation', 'interview preparation', 'other'], required: true },
  timerMode: { type: String, enum: ['stopwatch', 'pomodoro'], required: true },
}, { timestamps: true });
studySessionSchema.index({ userId: 1, idempotencyKey: 1 }, { unique: true });
studySessionSchema.index({ userId: 1, startTime: -1 });

export const StudySession = models.StudySession ?? model('StudySession', studySessionSchema);
