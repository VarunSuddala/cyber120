import { GroupMembership, User } from '../models/identity.js';
import { Notification } from '../models/notification.js';
import { UserDayProgress } from '../models/identity.js';
import { StudySession } from '../models/studySession.js';
import { UserWeeklyReview } from '../models/weeklyReview.js';
import { JobApplication, UserProjectProgress } from '../models/learnerModules.js';
import { ProjectTemplate } from '../models/curriculum.js';
import { StudyGroup } from '../models/identity.js';
import { LeaderboardSnapshot } from '../models/leaderboardSnapshot.js';
import { getUserAnalytics } from './analyticsService.js';
import { CURRICULUM_VERSION } from './curriculumImport.js';

const listeners = new Map<string, Set<(payload: unknown) => void>>();

function broadcast(userId: string, notification: unknown) {
  for (const listener of listeners.get(userId) ?? []) listener(notification);
}

export function subscribeNotifications(userId: string, listener: (payload: unknown) => void) {
  const subscriptions = listeners.get(userId) ?? new Set();
  subscriptions.add(listener); listeners.set(userId, subscriptions);
  return () => { subscriptions.delete(listener); if (!subscriptions.size) listeners.delete(userId); };
}

export async function createNotification(input: { userId: string; type: string; title: string; message: string; target?: string; dedupeKey?: string }) {
  try {
    const notification = await Notification.create(input);
    broadcast(input.userId, notification.toObject());
    return notification;
  } catch (error) {
    if (input.dedupeKey && (error as { code?: number }).code === 11000) return null;
    console.error('Could not create notification:', error);
    return null;
  }
}

export async function notifyStreakMilestone(userId: string, count: number) {
  if (count > 0 && count % 7 === 0) await createNotification({ userId, type: 'streak_update', title: `${count} day study streak`, message: `You have completed ${count} roadmap days in a row. Keep your pace comfortable and sustainable.`, target: '/', dedupeKey: `streak:${count}:${new Date().toISOString().slice(0, 10)}` });
}

export async function notifyGroupPeers(actorUserId: string, type: 'friend_completed_day' | 'friend_logged_session' | 'weekly_review_completed', title: string, message: string, target: string) {
  const memberships = await GroupMembership.find({ userId: actorUserId }).select('groupId').lean();
  if (memberships.length === 0) return;
  const memberRows = await GroupMembership.find({ groupId: { $in: memberships.map(item => item.groupId) }, userId: { $ne: actorUserId } }).select('userId').lean();
  const peerIds = [...new Set(memberRows.map(item => item.userId.toString()))];
  if (peerIds.length === 0) return;
  const peers = await User.find({ _id: { $in: peerIds } }).select('notificationPreferences.friendMilestones').lean();
  const allowed = peers.filter(peer => peer.notificationPreferences?.friendMilestones !== false).map(peer => peer._id);
  if (allowed.length === 0) return;
  await Promise.all(allowed.map(userId => createNotification({ userId: userId.toString(), type, title, message, target })));
}

function localParts(date: Date, timeZone: string) {
  const parts = new Intl.DateTimeFormat('en-CA', { timeZone, year: 'numeric', month: '2-digit', day: '2-digit', hour: '2-digit', minute: '2-digit', second: '2-digit', weekday: 'short', hourCycle: 'h23' }).formatToParts(date);
  return Object.fromEntries(parts.filter(item => item.type !== 'literal').map(item => [item.type, item.value]));
}

function localMidnightUtc(dateKey: string, timeZone: string) {
  const [year, month, day] = dateKey.split('-').map(Number);
  const target = Date.UTC(year, month - 1, day);
  let guess = target;
  for (let attempt = 0; attempt < 3; attempt += 1) {
    const parts = localParts(new Date(guess), timeZone);
    const represented = Date.UTC(Number(parts.year), Number(parts.month) - 1, Number(parts.day), Number(parts.hour), Number(parts.minute ?? 0), Number(parts.second ?? 0));
    guess += target - represented;
  }
  return new Date(guess);
}

export async function runNotificationScheduler(now = new Date()) {
  const users = await User.find({}).select('_id name timeZone notificationPreferences studyPlanStartDate').lean();
  for (const user of users) {
    const userId = user._id.toString();
    const zone = user.timeZone || 'UTC';
    let local: Record<string, string>;
    try { local = localParts(now, zone); } catch { local = localParts(now, 'UTC'); }
    const localDate = `${local.year}-${local.month}-${local.day}`;
    const hour = Number(local.hour);
    const prefs = user.notificationPreferences;
    const dedupe = (type: string) => `${type}:${localDate}`;
    const dayStart = localMidnightUtc(localDate, zone);
    const nextDate = new Date(Date.UTC(Number(local.year), Number(local.month) - 1, Number(local.day) + 1)).toISOString().slice(0, 10);
    const dayEnd = localMidnightUtc(nextDate, zone);

    if (hour >= 9 && prefs?.dailyReminders !== false) {
      const studied = await StudySession.exists({ userId: user._id, startTime: { $gte: dayStart, $lt: dayEnd } });
      if (!studied) await createNotification({ userId, type: 'daily_reminder', title: 'Your study session is waiting', message: 'Log today’s cybersecurity study time when you are ready.', target: '/timer', dedupeKey: dedupe('daily_reminder') });
    }

    if (hour >= 18 && prefs?.missedDayReminders !== false) {
      const overdue = await UserDayProgress.findOne({ userId: user._id, curriculumVersion: CURRICULUM_VERSION, $or: [
        { status: 'rescheduled', scheduledDate: { $lt: dayStart } },
        { status: 'missed', updatedAt: { $lt: dayStart } },
      ] }).select('dayNumber').lean();
      if (overdue) await createNotification({ userId, type: 'missed_day_reminder', title: 'A study day needs attention', message: `Day ${overdue.dayNumber} is past its scheduled date. Update or continue your plan when convenient.`, target: `/roadmap/${overdue.dayNumber}`, dedupeKey: dedupe('missed_day_reminder') });
    }

    if (local.weekday === 'Sun' && hour >= 9 && prefs?.weeklyReviewReminders !== false) {
      const planStart = user.studyPlanStartDate;
      if (planStart) {
        const elapsedDays = Math.floor((Date.UTC(Number(local.year), Number(local.month) - 1, Number(local.day)) - Date.UTC(planStart.getUTCFullYear(), planStart.getUTCMonth(), planStart.getUTCDate())) / 86_400_000);
        const weekNumber = Math.floor(elapsedDays / 7) + 1;
        if (weekNumber >= 1 && weekNumber <= 17) {
          const review = await UserWeeklyReview.findOne({ userId: user._id, curriculumVersion: CURRICULUM_VERSION, weekNumber }).select('status').lean();
          if (review?.status !== 'completed') await createNotification({ userId, type: 'weekly_review_reminder', title: `Week ${weekNumber} review`, message: 'Take a few minutes to record your weekly review and knowledge gaps.', target: '/weekly-reviews', dedupeKey: dedupe('weekly_review_reminder') });
        }
      }
    }

    if (hour >= 9 && prefs?.applicationFollowUps !== false) {
      const followUps = await JobApplication.find({ userId: user._id, followUpDate: { $gte: dayStart, $lt: dayEnd }, status: { $nin: ['selected', 'rejected'] } }).select('company role').limit(10).lean();
      for (const application of followUps) await createNotification({ userId, type: 'application_follow_up', title: 'Application follow-up due', message: `Follow up with ${application.company} about ${application.role}.`, target: '/applications', dedupeKey: `application_follow_up:${application._id}:${localDate}` });
    }

    if (hour >= 9 && prefs?.projectDeadlines !== false && user.studyPlanStartDate) {
      const progress = await UserProjectProgress.find({ userId: user._id, status: { $in: ['not started', 'in progress'] } }).select('projectId').lean();
      const templates = await ProjectTemplate.find({ _id: { $in: progress.map(item => item.projectId) }, curriculumVersion: CURRICULUM_VERSION }).select('name targetDays').lean();
      const elapsed = Math.floor((now.getTime() - user.studyPlanStartDate.getTime()) / 86_400_000);
      for (const project of templates) {
        const numbers = project.targetDays.match(/\d+/g)?.map(Number) ?? [];
        const targetDay = Math.max(...numbers, 0);
        if (targetDay > 0 && targetDay - elapsed <= 3 && targetDay - elapsed >= 0) await createNotification({ userId, type: 'project_deadline', title: 'Project target is approaching', message: `${project.name} is near its roadmap target window.`, target: '/projects', dedupeKey: `project_deadline:${project._id}:${targetDay}` });
      }
    }
  }

  const utcHour = now.getUTCHours();
  if (utcHour >= 23) {
    const dateKey = now.toISOString().slice(0, 10);
    const groups = await StudyGroup.find({}).select('_id').lean();
    for (const group of groups) {
      const exists = await LeaderboardSnapshot.exists({ groupId: group._id, dateKey });
      if (exists) continue;
      const memberships = await GroupMembership.find({ groupId: group._id }).select('userId').lean();
      const members = await Promise.all(memberships.map(async membership => {
        const [user, analytics] = await Promise.all([User.findById(membership.userId).select('name').lean(), getUserAnalytics(membership.userId.toString())]);
        if (!user) return null;
        return { userId: membership.userId, name: user.name, studySeconds: analytics.totalStudySeconds, completedDays: analytics.completedDays, labsCompleted: analytics.labsCompleted, currentStreak: analytics.currentStreak };
      }));
      try { await LeaderboardSnapshot.create({ groupId: group._id, dateKey, entries: members.filter(Boolean) }); } catch (error) { if ((error as { code?: number }).code !== 11000) console.error('Could not save leaderboard snapshot:', error); }
    }
  }
}
