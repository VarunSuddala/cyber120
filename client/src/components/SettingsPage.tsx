import { useEffect, useState, type FormEvent } from 'react';
import { Save, Settings2 } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
export interface SettingsUser { id: string; name: string; email: string; avatar?: string; studyPlanStartDate?: string | null; timeZone?: string }

export default function SettingsPage({ user, onSaved, dark, onThemeChange }: { user: SettingsUser; onSaved: (user: SettingsUser) => void; dark: boolean; onThemeChange: (dark: boolean) => void }) {
  const [name, setName] = useState(user.name);
  const [avatar, setAvatar] = useState(user.avatar ?? '');
  const [startDate, setStartDate] = useState(user.studyPlanStartDate ? user.studyPlanStartDate.slice(0, 10) : '');
  const [timeZone, setTimeZone] = useState(user.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC');
  const [saving, setSaving] = useState(false);
  const [message, setMessage] = useState('');
  useEffect(() => { setName(user.name); setAvatar(user.avatar ?? ''); setStartDate(user.studyPlanStartDate ? user.studyPlanStartDate.slice(0, 10) : ''); setTimeZone(user.timeZone ?? Intl.DateTimeFormat().resolvedOptions().timeZone ?? 'UTC'); }, [user]);

  async function save(event: FormEvent) {
    event.preventDefault(); setSaving(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/profile`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ name, avatar, studyPlanStartDate: startDate, timeZone }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save your profile.');
      onSaved(data.user); setMessage('Profile saved.');
    } catch (error) { setMessage(error instanceof Error ? error.message : 'Could not save your profile.'); }
    finally { setSaving(false); }
  }

  return <div className="notifications-page settings-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> PERSONAL SETTINGS</div><h1>Settings</h1><p>Manage your profile, study plan, and display preferences.</p></div><span className="notification-count"><Settings2 size={14} /> ACCOUNT</span></div>
    <div className="settings-layout"><form className="panel settings-card" onSubmit={save}><div className="panel-heading"><div><h2>Profile and study plan</h2><p>These details belong to your account.</p></div></div><label className="settings-field">Display name<input required minLength={2} maxLength={80} value={name} onChange={event => setName(event.target.value)} /></label><label className="settings-field">Avatar image URL<input type="url" placeholder="https://…" value={avatar} onChange={event => setAvatar(event.target.value)} /></label><label className="settings-field">Study plan start date<input type="date" value={startDate} onChange={event => setStartDate(event.target.value)} /><small>Optional. This date is saved with your profile.</small></label><label className="settings-field">Time zone<input list="timezone-options" value={timeZone} onChange={event => setTimeZone(event.target.value)} /><datalist id="timezone-options">{['UTC','Asia/Kolkata','America/New_York','America/Los_Angeles','Europe/London','Europe/Berlin','Asia/Singapore','Asia/Tokyo','Australia/Sydney'].map(zone => <option key={zone} value={zone} />)}</datalist><small>Used to schedule your daily and weekly reminders.</small></label><div className="settings-save"><button className="module-save" disabled={saving}><Save size={13} />{saving ? 'Saving…' : 'Save profile'}</button>{message && <span role="status">{message}</span>}</div></form>
      <section className="panel settings-card"><div className="panel-heading"><div><h2>Appearance</h2><p>Theme preference is saved in this browser.</p></div></div><label className="preference-row settings-theme"><span>Dark theme</span><input type="checkbox" checked={dark} onChange={event => onThemeChange(event.target.checked)} /></label></section>
    </div>
  </div>;
}
