import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;
const entrySchema = new Schema({ userId: { type: Types.ObjectId, ref: 'User', required: true }, name: { type: String, required: true }, studySeconds: { type: Number, required: true }, completedDays: { type: Number, required: true }, labsCompleted: { type: Number, required: true }, currentStreak: { type: Number, required: true } }, { _id: false });
const snapshotSchema = new Schema({ groupId: { type: Types.ObjectId, ref: 'StudyGroup', required: true }, dateKey: { type: String, required: true }, entries: { type: [entrySchema], default: [] } }, { timestamps: true });
snapshotSchema.index({ groupId: 1, dateKey: 1 }, { unique: true });
export const LeaderboardSnapshot = models.LeaderboardSnapshot ?? model('LeaderboardSnapshot', snapshotSchema);
