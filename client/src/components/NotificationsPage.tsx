import { useEffect, useRef, useState } from 'react';
import { Bell, BellOff, Check, CircleAlert, ShieldCheck } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface NotificationItem { _id: string; type: string; title: string; message: string; createdAt: string; readAt: string | null }
interface Preferences { dailyReminders: boolean; missedDayReminders: boolean; weeklyReviewReminders: boolean; friendMilestones: boolean; streakUpdates: boolean; projectDeadlines: boolean; applicationFollowUps: boolean; browserNotifications: boolean }
interface Props { authenticated: boolean; onSignIn: () => void }
const defaultPreferences: Preferences = { dailyReminders: true, missedDayReminders: true, weeklyReviewReminders: true, friendMilestones: true, streakUpdates: true, projectDeadlines: true, applicationFollowUps: true, browserNotifications: false };
const preferenceLabels: [keyof Preferences, string][] = [
  ['dailyReminders', 'Daily study reminders'],
  ['missedDayReminders', 'Missed-day reminders'],
  ['weeklyReviewReminders', 'Weekly review reminders'],
  ['friendMilestones', 'Study partner milestones'],
  ['streakUpdates', 'Streak updates'],
  ['projectDeadlines', 'Project deadlines'],
  ['applicationFollowUps', 'Application follow-ups'],
];

export default function NotificationsPage({ authenticated, onSignIn }: Props) {
  const [notifications, setNotifications] = useState<NotificationItem[]>([]);
  const [unread, setUnread] = useState(0);
  const [preferences, setPreferences] = useState(defaultPreferences);
  const [loading, setLoading] = useState(false);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [error, setError] = useState('');
  const [message, setMessage] = useState('');
  const [permission, setPermission] = useState('Notification' in window ? Notification.permission : 'unsupported');
  const seenIds = useRef<Set<string> | null>(null);

  async function load() {
    const [notificationResponse, preferenceResponse] = await Promise.all([
      fetch(`${apiBase}/api/notifications?limit=50`, { credentials: 'include' }),
      fetch(`${apiBase}/api/notifications/preferences`, { credentials: 'include' }),
    ]);
    const notificationData = await notificationResponse.json();
    const preferenceData = await preferenceResponse.json();
    if (!notificationResponse.ok) throw new Error(notificationData?.error?.message ?? 'Could not load notifications.');
    if (!preferenceResponse.ok) throw new Error(preferenceData?.error?.message ?? 'Could not load preferences.');
    if (seenIds.current && preferenceData.preferences?.browserNotifications && 'Notification' in window && Notification.permission === 'granted') {
      const fresh = notificationData.notifications.find((item: NotificationItem) => !item.readAt && !seenIds.current?.has(item._id));
      if (fresh) new Notification(fresh.title, { body: fresh.message });
    }
    seenIds.current = new Set(notificationData.notifications.map((item: NotificationItem) => item._id));
    setNotifications(notificationData.notifications);
    setUnread(notificationData.unread);
    setPreferences({ ...defaultPreferences, ...preferenceData.preferences });
  }

  useEffect(() => {
    if (!authenticated) { setNotifications([]); return; }
    let active = true; setLoading(true);
    load().catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load notifications.'); }).finally(() => { if (active) setLoading(false); });
    const stream = new EventSource(`${apiBase}/api/notifications/stream`, { withCredentials: true });
    const onNotification = () => { if (active) load().catch(() => {}); };
    stream.addEventListener('notification', onNotification);
    const interval = window.setInterval(() => { if (active) load().catch(() => {}); }, 300_000);
    return () => { active = false; window.clearInterval(interval); stream.removeEventListener('notification', onNotification); stream.close(); };
  }, [authenticated]);

  async function savePreferences(next: Preferences) {
    setPreferences(next); setSavingPreferences(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/notifications/preferences`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(next) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save preferences.');
      setPreferences({ ...defaultPreferences, ...data.preferences }); setMessage('Preferences saved.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save preferences.'); }
    finally { setSavingPreferences(false); }
  }

  async function markRead(item: NotificationItem) {
    if (item.readAt) return;
    const response = await fetch(`${apiBase}/api/notifications/${item._id}/read`, { method: 'PUT', credentials: 'include' });
    if (!response.ok) { setError('Could not mark notification as read.'); return; }
    const readAt = new Date().toISOString();
    setNotifications(items => items.map(notification => notification._id === item._id ? { ...notification, readAt } : notification));
    setUnread(count => Math.max(0, count - 1));
  }

  async function markAllRead() {
    const response = await fetch(`${apiBase}/api/notifications/read-all`, { method: 'PUT', credentials: 'include' });
    if (!response.ok) { setError('Could not mark notifications as read.'); return; }
    const readAt = new Date().toISOString();
    setNotifications(items => items.map(item => ({ ...item, readAt: item.readAt ?? readAt })));
    setUnread(0);
  }

  async function enableBrowserNotifications() {
    if (!('Notification' in window)) { setPermission('unsupported'); return; }
    const nextPermission = await Notification.requestPermission();
    setPermission(nextPermission);
    if (nextPermission === 'granted') await savePreferences({ ...preferences, browserNotifications: true });
  }

  if (!authenticated) return <div className="notifications-page"><div className="eyebrow"><span className="live-dot" /> PERSONAL UPDATES</div><h1>Notifications</h1><section className="timer-auth"><Bell size={23} /><h2>Sign in to view notifications</h2><p>Group updates and notification preferences belong to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;
  return <div className="notifications-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> PERSONAL UPDATES</div><h1>Notifications</h1><p>Review group milestones and choose which reminders you want.</p></div><span className="notification-count"><Bell size={14} />{unread} unread</span></div>
    <div className="notifications-layout"><section className="panel notification-inbox"><div className="panel-heading"><div><h2>Inbox</h2><p>{notifications.length} recent notifications</p></div>{unread > 0 && <button className="module-save" onClick={markAllRead}><Check size={12} />Mark all read</button>}</div>{loading && <div className="sessions-empty">Loading notifications…</div>}{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{!loading && notifications.length === 0 && <div className="sessions-empty"><BellOff size={18} /><span>No notifications yet.</span></div>}{notifications.map(item => <button key={item._id} className={`notification-row ${item.readAt ? '' : 'unread'}`} onClick={() => markRead(item)}><span className="notification-icon"><ShieldCheck size={15} /></span><span className="notification-copy"><strong>{item.title}</strong><span>{item.message}</span><small>{new Date(item.createdAt).toLocaleString()}</small></span>{!item.readAt && <i title="Unread" />}</button>)}</section>
      <section className="panel notification-settings"><div className="panel-heading"><div><h2>Preferences</h2><p>Choose the updates you want to receive.</p></div></div><div className="preference-list">{preferenceLabels.map(([key, label]) => <label className="preference-row" key={key}><span>{label}</span><input type="checkbox" checked={preferences[key]} disabled={savingPreferences} onChange={event => savePreferences({ ...preferences, [key]: event.target.checked })} /></label>)}</div><div className="browser-notification-setting"><div><strong>Browser notifications</strong><span>{permission === 'granted' ? 'Permission granted' : permission === 'denied' ? 'Blocked by browser settings' : permission === 'unsupported' ? 'Not supported by this browser' : 'Optional desktop alerts while the app is open'}</span></div><button className="module-save" disabled={permission === 'unsupported' || permission === 'denied'} onClick={enableBrowserNotifications}>{permission === 'granted' ? 'Enabled' : 'Enable'}</button></div>{message && <span className="preference-message">{message}</span>}</section></div>
  </div>;
}
