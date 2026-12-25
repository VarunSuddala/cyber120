import mongoose from 'mongoose';

const { model, models, Schema, Types } = mongoose;

const userSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  email: { type: String, required: true, lowercase: true, trim: true, maxlength: 254 },
  passwordHash: { type: String, required: true, select: false },
  avatar: { type: String, default: '' },
  studyPlanStartDate: { type: Date },
  timeZone: { type: String, default: 'UTC', maxlength: 80 },
  notificationPreferences: {
    dailyReminders: { type: Boolean, default: true },
    missedDayReminders: { type: Boolean, default: true },
    weeklyReviewReminders: { type: Boolean, default: true },
    friendMilestones: { type: Boolean, default: true },
    streakUpdates: { type: Boolean, default: true },
    projectDeadlines: { type: Boolean, default: true },
    applicationFollowUps: { type: Boolean, default: true },
    browserNotifications: { type: Boolean, default: false },
  },
}, { timestamps: true });
userSchema.index({ email: 1 }, { unique: true });

const studyGroupSchema = new Schema({
  name: { type: String, required: true, trim: true, minlength: 2, maxlength: 80 },
  ownerUserId: { type: Types.ObjectId, ref: 'User', required: true, index: true },
}, { timestamps: true });

const groupMembershipSchema = new Schema({
  groupId: { type: Types.ObjectId, ref: 'StudyGroup', required: true },
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  role: { type: String, enum: ['owner', 'member'], required: true, default: 'member' },
  joinedAt: { type: Date, required: true, default: Date.now },
}, { timestamps: true });
groupMembershipSchema.index({ groupId: 1, userId: 1 }, { unique: true });
groupMembershipSchema.index({ userId: 1, joinedAt: -1 });

const groupInviteSchema = new Schema({
  groupId: { type: Types.ObjectId, ref: 'StudyGroup', required: true, index: true },
  createdByUserId: { type: Types.ObjectId, ref: 'User', required: true },
  tokenHash: { type: String, required: true, unique: true, select: false },
  expiresAt: { type: Date, required: true, index: true },
  acceptedAt: { type: Date, default: null },
  acceptedByUserId: { type: Types.ObjectId, ref: 'User', default: null },
}, { timestamps: true });

export const User = models.User ?? model('User', userSchema);
export const StudyGroup = models.StudyGroup ?? model('StudyGroup', studyGroupSchema);
export const GroupMembership = models.GroupMembership ?? model('GroupMembership', groupMembershipSchema);
export const GroupInvite = models.GroupInvite ?? model('GroupInvite', groupInviteSchema);

const checklistSchema = new Schema({
  theory: { type: Boolean, default: false },
  handsOnLab: { type: Boolean, default: false },
  projectInvestigation: { type: Boolean, default: false },
  notesDocumentation: { type: Boolean, default: false },
  interviewPreparation: { type: Boolean, default: false },
}, { _id: false });

const progressHistorySchema = new Schema({
  action: { type: String, required: true },
  changes: { type: Schema.Types.Mixed, default: {} },
  createdAt: { type: Date, required: true, default: Date.now },
}, { _id: false });

const userDayProgressSchema = new Schema({
  userId: { type: Types.ObjectId, ref: 'User', required: true },
  curriculumVersion: { type: String, required: true },
  dayNumber: { type: Number, required: true, min: 1, max: 120 },
  status: { type: String, enum: ['not started', 'in progress', 'completed', 'missed', 'rescheduled'], default: 'not started', required: true },
  checklist: { type: checklistSchema, default: () => ({}) },
  actualMinutes: { type: Number, min: 0, max: 1440, default: 0 },
  actualDate: { type: Date, default: null },
  completionDate: { type: Date, default: null },
  scheduledDate: { type: Date, default: null },
  confidence: { type: Number, min: 1, max: 5, default: null },
  learned: { type: String, maxlength: 5000, default: '' },
  practiced: { type: String, maxlength: 5000, default: '' },
  keyFindings: { type: String, maxlength: 5000, default: '' },
  challenges: { type: String, maxlength: 5000, default: '' },
  blockers: { type: String, maxlength: 2000, default: '' },
  nextAction: { type: String, maxlength: 1000, default: '' },
  evidenceUrl: { type: String, maxlength: 2048, default: '' },
  history: { type: [progressHistorySchema], default: [] },
}, { timestamps: true });
userDayProgressSchema.index({ userId: 1, curriculumVersion: 1, dayNumber: 1 }, { unique: true });
userDayProgressSchema.index({ userId: 1, status: 1, updatedAt: -1 });

export const UserDayProgress = models.UserDayProgress ?? model('UserDayProgress', userDayProgressSchema);
