import { useEffect, useMemo, useState } from 'react';
import { Activity, CircleAlert, Clock3, Pause, Play, RotateCcw, Save, TimerReset } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
const storageKey = 'cybertrack-study-timer-v1';

interface TimerState {
  mode: 'stopwatch' | 'pomodoro';
  phase: 'focus' | 'break';
  status: 'idle' | 'running' | 'paused';
  focusMinutes: number;
  breakMinutes: number;
  elapsedBefore: number;
  runningSince: number | null;
  sessionStartedAt: number | null;
  sessionKey: string | null;
}
interface SavedSession { id: string; startTime: string; durationSeconds: number; category: string; roadmapDayNumber?: number }
interface Props { authenticated: boolean; onSignIn: () => void }

const initialTimer: TimerState = { mode: 'stopwatch', phase: 'focus', status: 'idle', focusMinutes: 25, breakMinutes: 5, elapsedBefore: 0, runningSince: null, sessionStartedAt: null, sessionKey: null };

function readTimer(): TimerState {
  try {
    const value = localStorage.getItem(storageKey);
    if (!value) return initialTimer;
    const parsed = JSON.parse(value) as TimerState;
    if (!['stopwatch', 'pomodoro'].includes(parsed.mode) || !['focus', 'break'].includes(parsed.phase) || !['idle', 'running', 'paused'].includes(parsed.status)) return initialTimer;
    return { ...initialTimer, ...parsed };
  } catch { return initialTimer; }
}

function formatTime(milliseconds: number) {
  const seconds = Math.max(0, Math.floor(milliseconds / 1000));
  const hours = Math.floor(seconds / 3600);
  const minutes = Math.floor((seconds % 3600) / 60);
  const remaining = seconds % 60;
  return hours ? `${String(hours).padStart(2, '0')}:${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}` : `${String(minutes).padStart(2, '0')}:${String(remaining).padStart(2, '0')}`;
}

export default function StudyTimerPage({ authenticated, onSignIn }: Props) {
  const [timer, setTimer] = useState<TimerState>(readTimer);
  const [now, setNow] = useState(Date.now());
  const [category, setCategory] = useState('theory');
  const [dayNumber, setDayNumber] = useState('');
  const [sessions, setSessions] = useState<SavedSession[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => { localStorage.setItem(storageKey, JSON.stringify(timer)); }, [timer]);
  useEffect(() => {
    if (timer.status !== 'running') return;
    const interval = window.setInterval(() => setNow(Date.now()), 250);
    return () => window.clearInterval(interval);
  }, [timer.status]);
  const elapsed = timer.elapsedBefore + (timer.status === 'running' && timer.runningSince ? now - timer.runningSince : 0);
  const duration = timer.phase === 'focus' ? timer.focusMinutes * 60_000 : timer.breakMinutes * 60_000;
  const finished = timer.mode === 'pomodoro' && elapsed >= duration;
  useEffect(() => {
    if (!finished || timer.status !== 'running' || !timer.runningSince) return;
    const completedAt = Date.now();
    setTimer(current => ({ ...current, status: 'paused', elapsedBefore: Math.min(duration, current.elapsedBefore + completedAt - (current.runningSince ?? completedAt)), runningSince: null }));
  }, [duration, finished, timer.runningSince, timer.status]);
  useEffect(() => {
    if (!authenticated) { setSessions([]); return; }
    let active = true;
    fetch(`${apiBase}/api/sessions?limit=5`, { credentials: 'include' })
      .then(async response => response.ok ? response.json() : { sessions: [] })
      .then(data => { if (active) setSessions(data.sessions ?? []); })
      .catch(() => { if (active) setSessions([]); });
    return () => { active = false; };
  }, [authenticated]);

  const displayedMilliseconds = timer.mode === 'pomodoro' ? Math.max(0, duration - elapsed) : elapsed;
  const progress = useMemo(() => timer.mode === 'pomodoro' ? Math.min(100, Math.round((elapsed / Math.max(duration, 1)) * 100)) : 0, [duration, elapsed, timer.mode]);

  function start() {
    setNow(Date.now());
    setTimer(current => current.status === 'paused'
      ? { ...current, status: 'running', runningSince: Date.now() }
      : { ...current, status: 'running', elapsedBefore: 0, runningSince: Date.now(), sessionStartedAt: Date.now(), sessionKey: crypto.randomUUID() });
    setError(''); setNotice('');
  }

  function pause() {
    const time = Date.now();
    setTimer(current => ({ ...current, status: 'paused', elapsedBefore: current.elapsedBefore + (current.runningSince ? time - current.runningSince : 0), runningSince: null }));
  }

  function reset() {
    setTimer(current => ({ ...current, status: 'idle', elapsedBefore: 0, runningSince: null, sessionStartedAt: null, sessionKey: null, phase: 'focus' }));
    setError(''); setNotice('');
  }

  async function saveSession() {
    if (!authenticated || !timer.sessionStartedAt || !timer.sessionKey || elapsed < 60_000) return;
    setBusy(true); setError(''); setNotice('');
    const endTime = Date.now();
    try {
      const response = await fetch(`${apiBase}/api/sessions`, {
        method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          idempotencyKey: timer.sessionKey, startTime: new Date(timer.sessionStartedAt).toISOString(), endTime: new Date(endTime).toISOString(),
          durationSeconds: Math.max(1, Math.floor(elapsed / 1000)), ...(dayNumber ? { roadmapDayNumber: Number(dayNumber) } : {}),
          category, timerMode: timer.mode,
        }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save the study session.');
      setSessions(current => [data.session, ...current.filter(session => session.id !== data.session.id)].slice(0, 5));
      setNotice(`Saved ${Math.floor(elapsed / 60_000)} minutes to your study sessions.`);
      setTimer(current => ({ ...current, status: 'idle', elapsedBefore: 0, runningSince: null, sessionStartedAt: null, sessionKey: null, phase: 'focus' }));
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The API could not be reached.');
    } finally { setBusy(false); }
  }

  function startBreak() {
    setTimer(current => ({ ...current, mode: 'pomodoro', phase: 'break', status: 'running', elapsedBefore: 0, runningSince: Date.now(), sessionStartedAt: null, sessionKey: null }));
  }

  if (!authenticated) return <div className="timer-page"><div className="eyebrow"><span className="live-dot" /> STUDY SESSION</div><h1>Study timer</h1><section className="timer-auth"><Clock3 size={23} /><h2>Sign in to use the study timer</h2><p>Saved sessions belong to your learner account and appear in your personal history.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;

  return <div className="timer-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> STUDY SESSION</div><h1>Study timer</h1><p>Track focused time and save each session to your account.</p></div><span className="session-private"><span /> PRIVATE SESSION</span></div>
    <div className="timer-layout"><section className="timer-main panel"><div className="timer-mode-tabs"><button disabled={timer.status !== 'idle'} className={timer.mode === 'pomodoro' ? 'active' : ''} onClick={() => setTimer({ ...initialTimer, mode: 'pomodoro', focusMinutes: timer.focusMinutes, breakMinutes: timer.breakMinutes })}>Pomodoro</button><button disabled={timer.status !== 'idle'} className={timer.mode === 'stopwatch' ? 'active' : ''} onClick={() => setTimer({ ...initialTimer, mode: 'stopwatch' })}>Stopwatch</button></div>
      <div className={`timer-dial ${timer.mode === 'pomodoro' ? 'dial-pomodoro' : ''}`}><div className="dial-track" style={{ background: timer.mode === 'pomodoro' ? `conic-gradient(var(--green) ${progress * 3.6}deg, var(--line) 0deg)` : undefined }}><div className="dial-center"><span>{timer.mode === 'pomodoro' ? timer.phase === 'focus' ? 'FOCUS' : 'BREAK' : 'ELAPSED'}</span><strong>{formatTime(displayedMilliseconds)}</strong><small>{finished ? `${timer.phase.toUpperCase()} COMPLETE` : timer.status === 'running' ? 'IN PROGRESS' : timer.status === 'paused' ? 'PAUSED' : 'READY WHEN YOU ARE'}</small></div></div></div>
      {timer.mode === 'pomodoro' && <div className="pomodoro-settings"><label>Focus minutes<input type="number" min="1" max="180" value={timer.focusMinutes} disabled={timer.status !== 'idle'} onChange={event => setTimer(current => ({ ...current, focusMinutes: Math.min(180, Math.max(1, Number(event.target.value) || 1)) }))} /></label><label>Break minutes<input type="number" min="1" max="60" value={timer.breakMinutes} disabled={timer.status !== 'idle'} onChange={event => setTimer(current => ({ ...current, breakMinutes: Math.min(60, Math.max(1, Number(event.target.value) || 1)) }))} /></label></div>}
      <div className="timer-controls">{timer.status === 'running' ? <button className="timer-control-primary" onClick={pause}><Pause size={16} />Pause</button> : <button className="timer-control-primary" onClick={start} disabled={finished}><Play size={16} />{timer.status === 'paused' ? 'Resume' : timer.phase === 'break' ? 'Start break' : 'Start focus'}</button>}<button className="timer-control-secondary" onClick={reset}><RotateCcw size={15} />Reset</button>{timer.mode === 'pomodoro' && timer.phase === 'focus' && finished && <button className="timer-control-secondary" onClick={startBreak}><TimerReset size={15} />Start break</button>}{timer.mode === 'pomodoro' && timer.phase === 'break' && finished && <button className="timer-control-secondary" onClick={() => setTimer(current => ({ ...current, phase: 'focus', status: 'idle', elapsedBefore: 0, runningSince: null, sessionStartedAt: null, sessionKey: null }))}>Return to focus</button>}</div>
      <div className="session-settings"><label>Activity category<select value={category} onChange={event => setCategory(event.target.value)}><option value="theory">Theory</option><option value="hands-on lab">Hands-on lab</option><option value="project/investigation">Project / investigation</option><option value="notes/documentation">Notes / documentation</option><option value="interview preparation">Interview preparation</option><option value="other">Other</option></select></label><label>Roadmap day <input type="number" min="1" max="120" placeholder="Optional" value={dayNumber} onChange={event => setDayNumber(event.target.value)} /></label></div>
      {error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{notice && <div className="progress-notice">{notice}</div>}
      <button className="save-session-button" disabled={busy || elapsed < 60_000 || !timer.sessionStartedAt || !timer.sessionKey || timer.phase === 'break'} onClick={saveSession}><Save size={14} />{busy ? 'Saving…' : `Save session · ${Math.floor(elapsed / 60_000)} min`}</button>
    </section><aside className="timer-side"><section className="panel timer-guide"><div className="panel-heading"><div><h2>Session controls</h2><p>Time is stored locally while the timer runs.</p></div><Activity size={16} className="panel-icon" /></div><ul><li>Pause and resume without losing elapsed time.</li><li>Switch pages; the clock uses timestamps and continues.</li><li>Save records with a duplicate-safe session key.</li></ul></section><section className="panel recent-sessions"><div className="panel-heading"><div><h2>Recent sessions</h2><p>Your latest saved study time</p></div></div>{sessions.length ? <div className="session-list">{sessions.map(session => <div className="session-row" key={session.id}><span className="session-row-icon"><Clock3 size={14} /></span><div><strong>{session.category}</strong><small>{new Date(session.startTime).toLocaleString()}{session.roadmapDayNumber ? ` · Day ${session.roadmapDayNumber}` : ''}</small></div><b>{Math.floor(session.durationSeconds / 60)}m</b></div>)}</div> : <div className="sessions-empty">No saved sessions yet.</div>}</section></aside></div>
  </div>;
}
