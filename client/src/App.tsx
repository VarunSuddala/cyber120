import { useEffect, useState, type FormEvent } from 'react';
import {
  Activity, ArrowDownRight, ArrowUpRight, Bell, BookOpen, BriefcaseBusiness,
  CalendarDays, ChevronDown, CircleHelp, ClipboardCheck, Command, FlaskConical, FolderKanban, Gauge,
  LayoutDashboard, LockKeyhole, LogOut, Menu, Moon, PanelLeftClose,
  Settings2, Shield, Signal, Sun, UserRound, UsersRound, X,
} from 'lucide-react';
import DayProgressEditor, { type DayProgress } from './components/DayProgressEditor';
import StudyTimerPage from './components/StudyTimerPage';
import WeeklyReviewsPage from './components/WeeklyReviewsPage';
import SharedDashboardPage from './components/SharedDashboardPage';
import LabsPage from './components/LabsPage';
import ProjectsPage from './components/ProjectsPage';
import SkillsPage from './components/SkillsPage';
import JobApplicationsPage from './components/JobApplicationsPage';
import InterviewPrepPage from './components/InterviewPrepPage';
import NotificationsPage from './components/NotificationsPage';
import SettingsPage from './components/SettingsPage';
import AnalyticsPage from './components/AnalyticsPage';

interface CurrentUser { id: string; name: string; email: string; avatar?: string }
interface RoadmapDay { dayNumber: number; phase: string; topic: string; objectives: string; handsOnTask: string; weeklyReviewDue: boolean }
interface StudyGroup { id: string; name: string; role: 'owner' | 'member' }
interface PersonalAnalytics { completedDays: number; pendingDays: number; roadmapCompletionPercent: number; totalStudySeconds: number; currentStreak: number; labsCompleted: number; lastSevenDays: { date: string; seconds: number }[] }
const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';

const sections = [
  { title: 'WORKSPACE', items: [
    { label: 'Overview', icon: LayoutDashboard, active: true },
    { label: 'My dashboard', icon: Gauge },
    { label: 'Shared dashboard', icon: UsersRound },
    { label: 'Notifications', icon: Bell },
    { label: 'Analytics', icon: Activity },
  ] },
  { title: 'LEARNING', items: [
    { label: '120-day roadmap', icon: BookOpen },
    { label: 'Daily tracker', icon: CalendarDays },
    { label: 'Study timer', icon: Activity },
    { label: 'Labs & resources', icon: FlaskConical },
    { label: 'Projects', icon: FolderKanban },
    { label: 'Weekly Reviews', icon: ClipboardCheck },
    { label: 'Skills Matrix', icon: Signal },
    { label: 'Interview Preparation', icon: BookOpen },
  ] },
  { title: 'CAREER', items: [
    { label: 'Job Applications', icon: BriefcaseBusiness },
  ] },
  { title: 'ACCOUNT', items: [
    { label: 'Settings', icon: Settings2 },
  ] },
];

function RoadmapPage({ authenticated }: { authenticated: boolean }) {
  const [days, setDays] = useState<RoadmapDay[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [phase, setPhase] = useState('All phases');
  const [statusFilter, setStatusFilter] = useState('all');
  const [selected, setSelected] = useState<RoadmapDay | null>(null);
  const [userProgress, setUserProgress] = useState<Record<number, DayProgress>>({});

  useEffect(() => {
    let active = true;
    setLoading(true);
    fetch(`${apiBase}/api/roadmap?limit=120`, { credentials: 'include' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load the roadmap.');
        return data;
      })
      .then(data => { if (active) { setDays(data.days); setError(''); } })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load the roadmap.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  useEffect(() => {
    if (!authenticated) { setUserProgress({}); return; }
    let active = true;
    fetch(`${apiBase}/api/progress/days`, { credentials: 'include' })
      .then(async response => {
        const data = await response.json();
        if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load personal progress.');
        return data;
      })
      .then(data => { if (active) setUserProgress(Object.fromEntries((data.days as DayProgress[]).map(day => [day.dayNumber, day]))); })
      .catch(() => { if (active) setUserProgress({}); });
    return () => { active = false; };
  }, [authenticated]);

  const phases = ['All phases', ...new Set(days.map(day => day.phase))];
  const visibleDays = days.filter(day => (phase === 'All phases' || day.phase === phase) && (statusFilter === 'all' || (userProgress[day.dayNumber]?.status ?? 'not started') === statusFilter));

  return <>
    <div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> SHARED CURRICULUM</div><h1>120-day roadmap</h1><p>Explore the original roadmap in its fixed sequence.</p></div><div className="roadmap-count"><BookOpen size={15} />{days.length || '—'} <span>days loaded</span></div></div>
    <section className="roadmap-toolbar"><div><strong>Curriculum</strong><span>Source: 120_day_cybersecurity_tracker.md</span></div><label>Phase<select value={phase} onChange={event => setPhase(event.target.value)} disabled={loading || days.length === 0}>{phases.map(item => <option key={item}>{item}</option>)}</select></label><label>Status<select value={statusFilter} onChange={event => setStatusFilter(event.target.value)} disabled={!authenticated}><option value="all">All statuses</option><option value="not started">Not started</option><option value="in progress">In progress</option><option value="completed">Completed</option><option value="missed">Missed</option><option value="rescheduled">Rescheduled</option></select></label></section>
    {loading && <div className="roadmap-message"><span className="loading-spinner" />Loading curriculum…</div>}
    {!loading && error && <div className="roadmap-message error-message"><strong>Roadmap unavailable</strong><span>{error}</span><small>Run the curriculum import after connecting MongoDB, then reload this page.</small></div>}
    {!loading && !error && <div className="roadmap-layout"><section className="roadmap-list" aria-label="Roadmap days">{visibleDays.length ? visibleDays.map(day => { const status = userProgress[day.dayNumber]?.status ?? 'not started'; return <button key={day.dayNumber} className={`roadmap-row ${selected?.dayNumber === day.dayNumber ? 'roadmap-row-selected' : ''}`} onClick={() => setSelected(day)}><span className="day-number">{String(day.dayNumber).padStart(3, '0')}</span><span className="roadmap-row-main"><strong>{day.topic}</strong><small>{day.phase}</small></span><span className={`roadmap-status status-${status.replace(' ', '-')}`}>{status}</span>{day.weeklyReviewDue && <span className="review-tag">REVIEW</span>}<span className="row-chevron">›</span></button>; }) : <div className="roadmap-no-results">No days match these filters.</div>}</section><aside className="roadmap-detail">{selected ? <><div className="detail-top"><span>DAY {String(selected.dayNumber).padStart(3, '0')}</span><span>{selected.weeklyReviewDue ? 'WEEKLY REVIEW' : selected.phase}</span></div><h2>{selected.topic}</h2><div className="detail-block"><span>WHAT YOU MUST UNDERSTAND</span><p>{selected.objectives}</p></div><div className="detail-block"><span>HANDS-ON TASK / OUTPUT</span><p>{selected.handsOnTask}</p></div><DayProgressEditor dayNumber={selected.dayNumber} authenticated={authenticated} progress={userProgress[selected.dayNumber]} onSaved={saved => setUserProgress(current => ({ ...current, [selected.dayNumber]: saved }))} /></> : <div className="detail-placeholder"><BookOpen size={22} /><strong>Select a day</strong><span>Choose any roadmap day to see its learning objective, practical task, and your progress.</span></div>}</aside></div>}
  </>;
}

function App() {
  const [dark, setDark] = useState(() => localStorage.getItem('cybertrack-theme') !== 'light');
  const [mobileNav, setMobileNav] = useState(false);
  const [collapsed, setCollapsed] = useState(false);
  const [user, setUser] = useState<CurrentUser | null>(null);
  const [authLoaded, setAuthLoaded] = useState(false);
  const [authMode, setAuthMode] = useState<'login' | 'register'>('login');
  const [authOpen, setAuthOpen] = useState(false);
  const [authName, setAuthName] = useState('');
  const [authEmail, setAuthEmail] = useState('');
  const [authPassword, setAuthPassword] = useState('');
  const [authError, setAuthError] = useState('');
  const [authSubmitting, setAuthSubmitting] = useState(false);
  const [page, setPage] = useState<'Overview' | '120-day roadmap' | 'Study timer' | 'Weekly Reviews' | 'Shared dashboard' | 'Labs & resources' | 'Projects' | 'Skills Matrix' | 'Job Applications' | 'Interview Preparation' | 'Notifications' | 'Analytics' | 'Settings'>('Overview');
  const [groups, setGroups] = useState<StudyGroup[]>([]);
  const [analytics, setAnalytics] = useState<PersonalAnalytics | null>(null);
  const [groupDialog, setGroupDialog] = useState<'create' | 'join' | 'invite' | null>(null);
  const [groupName, setGroupName] = useState('');
  const [inviteInput, setInviteInput] = useState('');
  const [inviteCode, setInviteCode] = useState('');
  const [inviteForGroup, setInviteForGroup] = useState<StudyGroup | null>(null);
  const [groupError, setGroupError] = useState('');
  const [groupSubmitting, setGroupSubmitting] = useState(false);

  useEffect(() => { localStorage.setItem('cybertrack-theme', dark ? 'dark' : 'light'); }, [dark]);

  async function refreshGroups() {
    if (!user) return;
    const response = await fetch(`${apiBase}/api/groups`, { credentials: 'include' });
    const data = await response.json();
    if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load study groups.');
    setGroups(data.groups);
  }

  useEffect(() => {
    if (!user) { setGroups([]); return; }
    refreshGroups().catch(error => setGroupError(error instanceof Error ? error.message : 'Could not load study groups.'));
  }, [user?.id, page]);

  useEffect(() => {
    if (!user) { setAnalytics(null); return; }
    let active = true;
    fetch(`${apiBase}/api/analytics/me`, { credentials: 'include' })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load analytics.'); return data; })
      .then(data => { if (active) setAnalytics(data.analytics); })
      .catch(() => { if (active) setAnalytics(null); });
    return () => { active = false; };
  }, [user?.id, page]);

  async function submitGroup(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (groupDialog === 'invite') return;
    setGroupSubmitting(true);
    setGroupError('');
    try {
      const isCreate = groupDialog === 'create';
      const response = await fetch(`${apiBase}/api/groups${isCreate ? '' : '/join'}`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(isCreate ? { name: groupName } : { inviteCode: inviteInput }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not update your study group.');
      await refreshGroups();
      setGroupDialog(null);
      setGroupName('');
      setInviteInput('');
    } catch (error) {
      setGroupError(error instanceof Error ? error.message : 'The API could not be reached.');
    } finally {
      setGroupSubmitting(false);
    }
  }

  async function createInvite(group: StudyGroup) {
    setInviteForGroup(group);
    setInviteCode('');
    setGroupError('');
    setGroupDialog('invite');
    setGroupSubmitting(true);
    try {
      const response = await fetch(`${apiBase}/api/groups/${group.id}/invitations`, { method: 'POST', credentials: 'include' });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not create an invite.');
      setInviteCode(data.inviteCode);
    } catch (error) {
      setGroupError(error instanceof Error ? error.message : 'The API could not be reached.');
    } finally {
      setGroupSubmitting(false);
    }
  }

  useEffect(() => {
    let active = true;
    fetch(`${apiBase}/api/auth/me`, { credentials: 'include' })
      .then(async response => response.ok ? response.json() : null)
      .then(data => { if (active && data?.user) setUser(data.user); })
      .catch(() => {})
      .finally(() => { if (active) setAuthLoaded(true); });
    return () => { active = false; };
  }, []);

  async function submitAuth(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setAuthSubmitting(true);
    setAuthError('');
    try {
      const body = authMode === 'register'
        ? { name: authName, email: authEmail, password: authPassword }
        : { email: authEmail, password: authPassword };
      const response = await fetch(`${apiBase}/api/auth/${authMode}`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not sign in. Try again.');
      setUser(data.user);
      setAuthOpen(false);
      setAuthPassword('');
    } catch (error) {
      setAuthError(error instanceof Error ? error.message : 'The API could not be reached.');
    } finally {
      setAuthSubmitting(false);
    }
  }

  async function logout() {
    try { await fetch(`${apiBase}/api/auth/logout`, { method: 'POST', credentials: 'include' }); } catch { /* Session expires server-side if the API is unavailable. */ }
    setUser(null);
  }

  return (
    <div className={`app ${dark ? 'theme-dark' : 'theme-light'}`}>
      {mobileNav && <button className="scrim" aria-label="Close navigation" onClick={() => setMobileNav(false)} />}
      <aside className={`sidebar ${collapsed ? 'collapsed' : ''} ${mobileNav ? 'mobile-open' : ''}`}>
        <div className="brand-row">
          <div className="brand-mark"><Shield size={19} strokeWidth={2.2} /></div>
          {!collapsed && <div className="brand-copy"><strong>CYBERTRACK</strong><span>LEARNING COMMAND</span></div>}
          <button className="icon-button collapse-button" onClick={() => setCollapsed(!collapsed)} aria-label={collapsed ? 'Expand sidebar' : 'Collapse sidebar'}><PanelLeftClose size={17} /></button>
          <button className="icon-button mobile-close" onClick={() => setMobileNav(false)} aria-label="Close navigation"><X size={19} /></button>
        </div>
        <div className="workspace-switch">
          <div className="workspace-glyph"><Command size={16} /></div>
          {!collapsed && <><div className="workspace-name"><strong>My workspace</strong><span>Personal learning</span></div><ChevronDown size={15} className="muted" /></>}
        </div>
        <nav aria-label="Main navigation">
          {sections.map(section => <div className="nav-section" key={section.title}>
            {!collapsed && <div className="section-label">{section.title}</div>}
            {section.items.map(item => { const enabled = ['Overview', '120-day roadmap', 'Study timer', 'Weekly Reviews', 'Shared dashboard', 'Labs & resources', 'Projects', 'Skills Matrix', 'Job Applications', 'Interview Preparation', 'Notifications', 'Analytics', 'Settings'].includes(item.label); const selectedItem = item.label === page; return <button key={item.label} type="button" disabled={!enabled} aria-current={selectedItem ? 'page' : undefined} title={collapsed ? item.label : undefined} className={`nav-item ${selectedItem ? 'selected' : enabled ? '' : 'coming'}`} onClick={() => { if (enabled) { setPage(item.label as typeof page); setMobileNav(false); } }}>
              <item.icon size={17} strokeWidth={1.8} /><span>{item.label}</span>{!collapsed && !enabled && <span className="soon">Soon</span>}
            </button>; })}
          </div>)}
        </nav>
        <div className="sidebar-bottom">
          <div className="nav-section">
            <a className="nav-item coming" aria-disabled="true" title={collapsed ? 'Settings' : undefined}><Settings2 size={17} /><span>Settings</span></a>
            <a className="nav-item coming" aria-disabled="true" title={collapsed ? 'Help & documentation' : undefined}><CircleHelp size={17} /><span>Help & documentation</span></a>
          </div>
          <div className="profile-card">
            <div className="avatar">{user ? user.name.slice(0, 1).toUpperCase() : 'G'}</div>
            {!collapsed && <div className="profile-text"><strong>{authLoaded ? user?.name ?? 'Guest preview' : 'Checking session…'}</strong><span>{user?.email ?? 'Sign in to get started'}</span></div>}
            {!collapsed && user && <button className="icon-button profile-logout" onClick={logout} aria-label="Sign out" title="Sign out"><LogOut size={15} /></button>}
            {!collapsed && !user && <span className="profile-dot" title="Not signed in" />}
          </div>
        </div>
      </aside>

      <main className="main-area">
        <header className="topbar">
          <div className="top-left"><button className="icon-button mobile-menu" onClick={() => setMobileNav(true)} aria-label="Open navigation"><Menu size={20} /></button><div className="breadcrumbs"><span>Workspace</span><span className="slash">/</span><strong>{page}</strong></div></div>
          <div className="top-actions">{authLoaded && !user && <button className="sign-in-button" onClick={() => { setAuthMode('login'); setAuthOpen(true); }}>Sign in</button>}<span className="top-divider" /><button className="icon-button theme-toggle" onClick={() => setDark(!dark)} aria-label={`Switch to ${dark ? 'light' : 'dark'} theme`}>{dark ? <Sun size={17} /> : <Moon size={17} />}</button><div className="top-avatar">{user ? user.name.slice(0, 1).toUpperCase() : 'G'}</div></div>
        </header>
        <div className="content">{page === 'Settings' ? (user ? <SettingsPage user={user} onSaved={updated => setUser(updated)} dark={dark} onThemeChange={setDark} /> : <div className="roadmap-message"><strong>Sign in to manage your settings.</strong><button className="module-save" onClick={() => { setAuthMode('login'); setAuthOpen(true); }}>Sign in</button></div>) : page === 'Analytics' ? <AnalyticsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === '120-day roadmap' ? <RoadmapPage authenticated={Boolean(user)} /> : page === 'Study timer' ? <StudyTimerPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Weekly Reviews' ? <WeeklyReviewsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Shared dashboard' ? <SharedDashboardPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Labs & resources' ? <LabsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Projects' ? <ProjectsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Skills Matrix' ? <SkillsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Job Applications' ? <JobApplicationsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Interview Preparation' ? <InterviewPrepPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : page === 'Notifications' ? <NotificationsPage authenticated={Boolean(user)} onSignIn={() => { setAuthMode('login'); setAuthOpen(true); }} /> : <>
          <div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> LEARNING OPERATIONS</div><h1>Overview</h1><p>Your cybersecurity learning command center.</p></div><div className="date-chip"><CalendarDays size={15} /><span>Study plan not configured</span></div></div>
          <div className="setup-banner"><div className="banner-icon"><Shield size={19} /></div><div className="banner-copy"><strong>{user ? `Welcome, ${user.name.split(' ')[0]}` : 'Set up your learning workspace'}</strong><p>{user ? 'Your account is ready. Next, create or join a study group and load the shared roadmap.' : 'Create an account or sign in to start tracking your own progress.'}</p></div>{!user ? <button className="setup-action" onClick={() => { setAuthMode('register'); setAuthOpen(true); }}>Create account <UserRound size={14} /></button> : <span className="setup-status">ACCOUNT READY</span>}</div>

          <div className="stats-grid" aria-label="Learning metrics unavailable until setup">
            {[
              { label: 'ROADMAP PROGRESS', value: analytics ? `${analytics.roadmapCompletionPercent}%` : '—', note: analytics ? `${analytics.completedDays} of 120 days completed` : 'Sign in for personal progress', icon: BookOpen, tone: 'cyan' },
              { label: 'STUDY TIME', value: analytics ? `${(analytics.totalStudySeconds / 3600).toFixed(1)}h` : '—', note: analytics ? 'Saved study sessions' : 'Sign in for recorded hours', icon: Activity, tone: 'green' },
              { label: 'LABS COMPLETED', value: analytics ? String(analytics.labsCompleted) : '—', note: analytics ? 'Completed resource records' : 'Sign in for lab progress', icon: FlaskConical, tone: 'violet' },
              { label: 'CURRENT STREAK', value: analytics ? `${analytics.currentStreak}d` : '—', note: analytics ? 'Consecutive completed study days' : 'Sign in for your streak', icon: ArrowUpRight, tone: 'amber' },
            ].map(card => <section className="stat-card" key={card.label}><div className={`stat-icon ${card.tone}`}><card.icon size={17} /></div><div className="stat-label">{card.label}</div><div className="stat-value">{card.value}</div><div className="stat-note">{card.note}</div><span className="card-corner"><ArrowDownRight size={15} /></span></section>)}
          </div>

          <div className="section-heading"><div><h2>Today’s focus</h2><p>Your next roadmap activity will appear here.</p></div><span className="outline-chip">AWAITING CURRICULUM</span></div>
          <section className="focus-card">
            <div className="focus-empty-icon"><BookOpen size={22} /></div><div className="focus-copy"><span className="focus-kicker">DAILY BRIEFING</span><h3>No study day loaded</h3><p>Import the supplied tracker to show its topics, objectives, hands-on task, and deliverables here.</p></div><div className="focus-side"><div className="focus-side-line"><span>Curriculum source</span><strong>Markdown tracker</strong></div><div className="focus-side-line"><span>Import status</span><strong className="pending"><i /> Not connected</strong></div></div>
          </section>

          <div className="lower-grid">
            <section className="panel activity-panel"><div className="panel-heading"><div><h2>Study activity</h2><p>Saved session time over the last seven days</p></div><Activity size={16} className="panel-icon" /></div>{analytics ? <div className="activity-chart">{analytics.lastSevenDays.map(item => <div className="activity-day" key={item.date}><div className="activity-bar-track"><i style={{ height: `${Math.max(3, Math.min(100, item.seconds / Math.max(1, ...analytics.lastSevenDays.map(day => day.seconds)) * 100))}%` }} title={`${Math.round(item.seconds / 60)} minutes`} /></div><span>{new Date(`${item.date}T00:00:00Z`).toLocaleDateString(undefined, { weekday: 'short', timeZone: 'UTC' })}</span></div>)}</div> : <div className="empty-state"><div className="empty-graphic"><Activity size={19} /></div><strong>Sign in to view activity</strong><span>Charts use your saved study sessions.</span></div>}</section>
            <section className="panel group-panel"><div className="panel-heading"><div><h2>Study group</h2><p>Shared learning progress</p></div><UsersRound size={17} className="panel-icon" /></div>{!user ? <div className="group-empty"><div className="group-avatars"><span>?</span><span>?</span></div><strong>Sign in to create a group</strong><p>Create an account to create a group and invite a learning partner.</p><button className="disabled-action enabled-action" onClick={() => { setAuthMode('register'); setAuthOpen(true); }}>Create an account</button></div> : groups.length === 0 ? <div className="group-empty"><div className="group-avatars"><span>{user.name.slice(0, 1).toUpperCase()}</span><span>?</span></div><strong>No study group yet</strong><p>Create a group and invite a partner, or join with an invite code.</p><div className="group-actions"><button className="group-action-primary" onClick={() => { setGroupDialog('create'); setGroupError(''); }}>Create group</button><button className="group-action-secondary" onClick={() => { setGroupDialog('join'); setGroupError(''); }}>Join group</button></div>{groupError && <small className="group-card-error">{groupError}</small>}</div> : <div className="groups-list">{groups.map(group => <div className="group-entry" key={group.id}><div className="group-entry-mark"><UsersRound size={15} /></div><div className="group-entry-copy"><strong>{group.name}</strong><span>{group.role === 'owner' ? 'Owner' : 'Member'}</span></div>{group.role === 'owner' && <button className="group-invite-button" onClick={() => createInvite(group)}>Invite</button>}</div>)}{groupError && <small className="group-card-error">{groupError}</small>}</div>}</section>
          </div>
          <footer className="footer"><span>CYBERTRACK 120 <i>·</i> LEARNING OPERATIONS</span><span>{user ? `${groups.length} study group${groups.length === 1 ? '' : 's'} · Progress tracking in development` : 'Workspace preview · Sign in to start'}</span></footer>
        </>}</div>
      </main>
      {authOpen && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setAuthOpen(false); }}><section className="auth-modal" role="dialog" aria-modal="true" aria-labelledby="auth-title"><button className="icon-button modal-close" aria-label="Close" onClick={() => setAuthOpen(false)}><X size={18} /></button><div className="auth-brand"><div className="brand-mark"><Shield size={18} /></div><span>CYBERTRACK 120</span></div><div className="auth-heading"><div className="auth-lock"><LockKeyhole size={18} /></div><h2 id="auth-title">{authMode === 'login' ? 'Welcome back' : 'Create your account'}</h2><p>{authMode === 'login' ? 'Sign in to access your learning workspace.' : 'Your roadmap progress will be private to your account.'}</p></div><form onSubmit={submitAuth} className="auth-form">{authMode === 'register' && <label>Name<input autoComplete="name" value={authName} onChange={event => setAuthName(event.target.value)} minLength={2} maxLength={80} required /></label>}<label>Email<input type="email" autoComplete="email" value={authEmail} onChange={event => setAuthEmail(event.target.value)} maxLength={254} required /></label><label>Password<input type="password" autoComplete={authMode === 'login' ? 'current-password' : 'new-password'} value={authPassword} onChange={event => setAuthPassword(event.target.value)} minLength={authMode === 'register' ? 12 : 1} maxLength={72} required />{authMode === 'register' && <span className="input-hint">Use at least 12 characters.</span>}</label>{authError && <div className="auth-error" role="alert">{authError}</div>}<button className="auth-submit" type="submit" disabled={authSubmitting}>{authSubmitting ? 'Please wait…' : authMode === 'login' ? 'Sign in' : 'Create account'}</button></form><p className="auth-switch">{authMode === 'login' ? 'New to CyberTrack?' : 'Already have an account?'} <button onClick={() => { setAuthMode(authMode === 'login' ? 'register' : 'login'); setAuthError(''); }}> {authMode === 'login' ? 'Create account' : 'Sign in'}</button></p></section></div>}
      {groupDialog && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setGroupDialog(null); }}><section className="auth-modal group-modal" role="dialog" aria-modal="true" aria-labelledby="group-dialog-title"><button className="icon-button modal-close" aria-label="Close" onClick={() => setGroupDialog(null)}><X size={18} /></button><div className="auth-brand"><div className="brand-mark"><UsersRound size={17} /></div><span>STUDY GROUP</span></div><div className="auth-heading"><h2 id="group-dialog-title">{groupDialog === 'create' ? 'Create a study group' : groupDialog === 'join' ? 'Join a study group' : 'Invite a learning partner'}</h2><p>{groupDialog === 'create' ? 'Your group shares the roadmap while each member keeps separate progress.' : groupDialog === 'join' ? 'Paste the one-time invite code from your group owner.' : `Share this one-time invite for ${inviteForGroup?.name ?? 'your group'}. It expires in seven days.`}</p></div>{groupDialog === 'invite' ? inviteCode ? <div className="invite-display"><code>{inviteCode}</code><button className="auth-submit" onClick={() => navigator.clipboard?.writeText(inviteCode)}>Copy invite code</button></div> : groupError ? <div className="auth-error" role="alert">{groupError}</div> : <div className="roadmap-message"><span className="loading-spinner" />Creating invite…</div> : <form onSubmit={submitGroup} className="auth-form">{groupDialog === 'create' ? <label>Group name<input autoFocus value={groupName} onChange={event => setGroupName(event.target.value)} minLength={2} maxLength={80} required /></label> : <label>Invite code<input autoFocus value={inviteInput} onChange={event => setInviteInput(event.target.value)} minLength={20} maxLength={128} required /></label>}{groupError && <div className="auth-error" role="alert">{groupError}</div>}<button className="auth-submit" type="submit" disabled={groupSubmitting}>{groupSubmitting ? 'Please wait…' : groupDialog === 'create' ? 'Create group' : 'Join group'}</button></form>}</section></div>}
    </div>
  );
}

export default App;
