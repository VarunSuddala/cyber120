import { RoadmapDay } from '../models/curriculum.js';
import { UserDayProgress } from '../models/identity.js';
import { CURRICULUM_VERSION } from './curriculumImport.js';
import { HttpError } from '../utils/httpError.js';
import { notifyGroupPeers, notifyStreakMilestone } from './notificationService.js';
import { User } from '../models/identity.js';

function toDate(value?: string) {
  return value ? new Date(`${value}T00:00:00.000Z`) : undefined;
}

async function ensureDayExists(dayNumber: number) {
  const exists = await RoadmapDay.exists({ curriculumVersion: CURRICULUM_VERSION, dayNumber });
  if (!exists) throw new HttpError(404, 'ROADMAP_DAY_NOT_FOUND', 'That roadmap day is unavailable. Import the curriculum first.');
}

export async function listUserProgress(userId: string) {
  return UserDayProgress.find({ userId, curriculumVersion: CURRICULUM_VERSION })
    .select('-history').sort({ dayNumber: 1 }).lean();
}

export async function getDayProgress(userId: string, dayNumber: number) {
  await ensureDayExists(dayNumber);
  return UserDayProgress.findOne({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }).select('-history').lean();
}

export async function getDayHistory(userId: string, dayNumber: number) {
  await ensureDayExists(dayNumber);
  const progress = await UserDayProgress.findOne({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }).select('history').lean();
  return progress?.history ?? [];
}

export async function saveDayProgress(userId: string, dayNumber: number, input: Record<string, unknown>) {
  await ensureDayExists(dayNumber);
  const existing = await UserDayProgress.findOne({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }).select('status');
  const set: Record<string, unknown> = {};
  for (const [key, value] of Object.entries(input)) {
    if (key === 'checklist' && typeof value === 'object' && value !== null) {
      for (const [checkItem, checked] of Object.entries(value)) set[`checklist.${checkItem}`] = checked;
    } else if (key === 'actualDate' || key === 'scheduledDate') {
      set[key] = toDate(value as string);
    } else {
      set[key] = value;
    }
  }
  if (existing?.status !== 'completed') set.status = 'in progress';
  return UserDayProgress.findOneAndUpdate({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }, {
    $set: set,
    $push: { history: { action: 'saved', changes: input, createdAt: new Date() } },
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select('-history');
}

export async function completeDay(userId: string, dayNumber: number, completionDate?: string) {
  await ensureDayExists(dayNumber);
  const previous = await UserDayProgress.findOne({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }).select('status');
  const date = toDate(completionDate) ?? new Date();
  const progress = await UserDayProgress.findOneAndUpdate({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }, {
    $set: { status: 'completed', completionDate: date, actualDate: date },
    $push: { history: { action: 'completed', changes: { completionDate: date }, createdAt: new Date() } },
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select('-history');
  if (previous?.status !== 'completed') {
    const completionRows = await UserDayProgress.find({ userId, curriculumVersion: CURRICULUM_VERSION, status: 'completed', completionDate: { $ne: null } }).select('completionDate').lean();
    const completionDates = new Set(completionRows.map(item => item.completionDate!.toISOString().slice(0, 10)));
    const today = new Date();
    let cursor = new Date(Date.UTC(today.getUTCFullYear(), today.getUTCMonth(), today.getUTCDate()));
    if (!completionDates.has(cursor.toISOString().slice(0, 10))) cursor = new Date(cursor.getTime() - 86_400_000);
    let streak = 0;
    while (completionDates.has(cursor.toISOString().slice(0, 10))) { streak += 1; cursor = new Date(cursor.getTime() - 86_400_000); }
    await notifyStreakMilestone(userId, streak);
    const user = await User.findById(userId).select('name');
    if (user) await notifyGroupPeers(userId, 'friend_completed_day', 'Study day completed', `${user.name} completed Day ${dayNumber}.`, `/roadmap/${dayNumber}`);
  }
  return progress;
}

export async function reopenDay(userId: string, dayNumber: number) {
  await ensureDayExists(dayNumber);
  const progress = await UserDayProgress.findOneAndUpdate({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }, {
    $set: { status: 'in progress' },
    $unset: { completionDate: 1 },
    $push: { history: { action: 'reopened', changes: {}, createdAt: new Date() } },
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select('-history');
  return progress;
}

export async function updateDayStatus(userId: string, dayNumber: number, status: string, scheduledDate?: string) {
  await ensureDayExists(dayNumber);
  const set: Record<string, unknown> = { status };
  if (status === 'rescheduled') set.scheduledDate = toDate(scheduledDate);
  else set.scheduledDate = null;
  return UserDayProgress.findOneAndUpdate({ userId, curriculumVersion: CURRICULUM_VERSION, dayNumber }, {
    $set: set,
    $push: { history: { action: status, changes: { status, scheduledDate }, createdAt: new Date() } },
  }, { new: true, upsert: true, runValidators: true, setDefaultsOnInsert: true }).select('-history');
}
