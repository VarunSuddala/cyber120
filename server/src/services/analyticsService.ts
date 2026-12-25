import mongoose from 'mongoose';
import { UserDayProgress } from '../models/identity.js';
import { StudySession } from '../models/studySession.js';
import { UserLabProgress } from '../models/learnerModules.js';
import { RoadmapDay } from '../models/curriculum.js';
import { CURRICULUM_VERSION } from './curriculumImport.js';

function dayKey(date: Date) { return date.toISOString().slice(0, 10); }

export async function getUserAnalytics(userId: string) {
  const objectId = new mongoose.Types.ObjectId(userId);
  const now = new Date();
  const today = new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth(), now.getUTCDate()));
  const startOfSevenDays = new Date(today);
  startOfSevenDays.setUTCDate(today.getUTCDate() - 6);
  const startOfThirtyDays = new Date(today);
  startOfThirtyDays.setUTCDate(today.getUTCDate() - 29);
  const [progress, sessionTotals, allByDay, recentByDay, labsCompleted, categoryTotals] = await Promise.all([
    UserDayProgress.find({ userId, curriculumVersion: CURRICULUM_VERSION }).select('status completionDate dayNumber').lean(),
    StudySession.aggregate([{ $match: { userId: objectId } }, { $group: { _id: null, totalSeconds: { $sum: '$durationSeconds' }, count: { $sum: 1 } } }]),
    StudySession.aggregate([{ $match: { userId: objectId } }, { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startTime', timezone: 'UTC' } } } }]),
    StudySession.aggregate([
      { $match: { userId: objectId, startTime: { $gte: startOfSevenDays } } },
      { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startTime', timezone: 'UTC' } }, seconds: { $sum: '$durationSeconds' } } },
    ]),
    UserLabProgress.countDocuments({ userId, status: 'completed' }),
    StudySession.aggregate([{ $match: { userId: objectId } }, { $group: { _id: '$category', seconds: { $sum: '$durationSeconds' }, sessions: { $sum: 1 } } }, { $sort: { seconds: -1 } }]),
  ]);
  const completed = progress.filter(item => item.status === 'completed');
  const completedDates = new Set(completed.filter(item => item.completionDate).map(item => dayKey(item.completionDate!)));
  let cursor = today;
  if (!completedDates.has(dayKey(cursor))) cursor = new Date(today.getTime() - 86_400_000);
  let currentStreak = 0;
  while (completedDates.has(dayKey(cursor))) { currentStreak += 1; cursor = new Date(cursor.getTime() - 86_400_000); }
  const secondsByDate = new Map(recentByDay.map(item => [item._id as string, item.seconds as number]));
  const makeActivityDays = (start: Date, count: number) => Array.from({ length: count }, (_, index) => {
    const date = new Date(start);
    date.setUTCDate(start.getUTCDate() + index);
    const key = dayKey(date);
    return { date: key, seconds: secondsByDate.get(key) ?? 0 };
  });
  const recentThirty = await StudySession.aggregate([
    { $match: { userId: objectId, startTime: { $gte: startOfThirtyDays } } },
    { $group: { _id: { $dateToString: { format: '%Y-%m-%d', date: '$startTime', timezone: 'UTC' } }, seconds: { $sum: '$durationSeconds' } } },
  ]);
  for (const item of recentThirty) secondsByDate.set(item._id as string, item.seconds as number);
  const lastThirtyDays = makeActivityDays(startOfThirtyDays, 30);
  const completedDayNumbers = progress.filter(item => item.status === 'completed').map(item => item.dayNumber);
  const completedCurriculum = await RoadmapDay.find({ curriculumVersion: CURRICULUM_VERSION, dayNumber: { $in: completedDayNumbers } }).select('phase').lean();
  const phaseCounts = new Map<string, number>();
  for (const day of completedCurriculum) phaseCounts.set(day.phase, (phaseCounts.get(day.phase) ?? 0) + 1);
  const totalStudySeconds = sessionTotals[0]?.totalSeconds ?? 0;
  const distinctStudyDays = allByDay.length;
  return {
    completedDays: completed.length,
    pendingDays: Math.max(0, 120 - completed.length),
    roadmapCompletionPercent: Math.round((completed.length / 120) * 100),
    totalStudySeconds,
    studySessionCount: sessionTotals[0]?.count ?? 0,
    averageHoursPerRecordedDay: distinctStudyDays ? Number((totalStudySeconds / 3600 / distinctStudyDays).toFixed(1)) : 0,
    currentStreak,
    labsCompleted,
    lastSevenDays: makeActivityDays(startOfSevenDays, 7),
    lastThirtyDays,
    categoryTotals: categoryTotals.map(item => ({ category: item._id as string, seconds: item.seconds as number, sessions: item.sessions as number })),
    plannedStudySeconds: completed.length * 270 * 60,
    phaseCompletion: [...phaseCounts.entries()].map(([phase, count]) => ({ phase, completedDays: count })),
  };
}
