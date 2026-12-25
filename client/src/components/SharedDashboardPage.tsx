import { useEffect, useState } from 'react';
import { Activity, ArrowUpRight, BookOpen, UsersRound } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Group { id: string; name: string }
interface Learner { id: string; name: string; role: string; totalStudySeconds: number; completedDays: number; currentStreak: number; labsCompleted: number; roadmapCompletionPercent: number }
interface Snapshot { dateKey: string; entries: { userId: string; name: string; studySeconds: number; completedDays: number; labsCompleted: number; currentStreak: number }[] }
interface Props { authenticated: boolean; onSignIn: () => void }

export default function SharedDashboardPage({ authenticated, onSignIn }: Props) {
  const [groups, setGroups] = useState<Group[]>([]);
  const [groupId, setGroupId] = useState('');
  const [learners, setLearners] = useState<Learner[]>([]);
  const [groupName, setGroupName] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [history, setHistory] = useState<Snapshot[]>([]);

  useEffect(() => {
    if (!authenticated) { setGroups([]); setLearners([]); return; }
    let active = true;
    fetch(`${apiBase}/api/groups`, { credentials: 'include' })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load your groups.'); return data; })
      .then(data => { if (active) { setGroups(data.groups); setGroupId(current => current || data.groups[0]?.id || ''); } })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load your groups.'); });
    return () => { active = false; };
  }, [authenticated]);

  useEffect(() => {
    if (!authenticated || !groupId) { setLearners([]); return; }
    let active = true;
    setLoading(true); setError('');
    fetch(`${apiBase}/api/analytics/groups/${groupId}`, { credentials: 'include' })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load shared analytics.'); return data; })
      .then(data => { if (active) { setLearners(data.learners); setGroupName(data.group.name); } })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load shared analytics.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated, groupId]);

  useEffect(() => {
    if (!authenticated || !groupId) { setHistory([]); return; }
    let active = true;
    fetch(`${apiBase}/api/analytics/groups/${groupId}/history?days=30`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load leaderboard history.'); return data; }).then(data => { if (active) setHistory(data.snapshots); }).catch(() => { if (active) setHistory([]); });
    return () => { active = false; };
  }, [authenticated, groupId]);

  if (!authenticated) return <div className="shared-page"><div className="eyebrow"><span className="live-dot" /> GROUP ACCOUNTABILITY</div><h1>Shared dashboard</h1><section className="timer-auth"><UsersRound size={23} /><h2>Sign in to see your study group</h2><p>Shared views only show group-safe progress totals. Private notes and interview answers stay private.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;

  const hoursRank = [...learners].sort((a, b) => b.totalStudySeconds - a.totalStudySeconds);
  const daysRank = [...learners].sort((a, b) => b.completedDays - a.completedDays);
  const streakRank = [...learners].sort((a, b) => b.currentStreak - a.currentStreak);
  const labsRank = [...learners].sort((a, b) => b.labsCompleted - a.labsCompleted);
  const maxHours = Math.max(1, ...learners.map(learner => learner.totalStudySeconds));

  return <div className="shared-page">
    <div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> GROUP ACCOUNTABILITY</div><h1>Shared dashboard</h1><p>Compare actual progress while keeping personal notes private.</p></div>{groups.length > 1 && <label className="group-select-label">Study group<select value={groupId} onChange={event => setGroupId(event.target.value)}>{groups.map(group => <option key={group.id} value={group.id}>{group.name}</option>)}</select></label>}</div>
    {!groups.length && !error && <section className="shared-empty"><UsersRound size={22} /><h2>No study group yet</h2><p>Create or join a group from the Overview page to compare progress with another learner.</p></section>}
    {error && <div className="roadmap-message error-message"><strong>Shared dashboard unavailable</strong><span>{error}</span></div>}
    {loading && <div className="roadmap-message"><span className="loading-spinner" />Loading shared stats…</div>}
    {!loading && learners.length > 0 && <>
      <div className="shared-group-title"><UsersRound size={17} /><strong>{groupName}</strong><span>{learners.length} learner{learners.length === 1 ? '' : 's'}</span></div>
      <div className="learner-cards">{learners.map(learner => <section className="learner-card" key={learner.id}>
        <div className="learner-head"><div className="learner-avatar">{learner.name.slice(0, 1).toUpperCase()}</div><div><strong>{learner.name}</strong><span>{learner.role}</span></div></div>
        <div className="learner-stat-grid"><div><BookOpen size={14} /><strong>{learner.completedDays} / 120</strong><span>days completed</span></div><div><Activity size={14} /><strong>{(learner.totalStudySeconds / 3600).toFixed(1)} h</strong><span>study time</span></div><div><ArrowUpRight size={14} /><strong>{learner.currentStreak} days</strong><span>current streak</span></div><div className="learner-lab-stat"><span className="lab-count-icon">L</span><strong>{learner.labsCompleted}</strong><span>labs completed</span></div></div>
        <div className="learner-progress"><div><span>Roadmap progress</span><b>{learner.roadmapCompletionPercent}%</b></div><i><em style={{ width: `${learner.roadmapCompletionPercent}%` }} /></i></div>
      </section>)}</div>
      <div className="shared-lower">
        <section className="panel shared-hours"><div className="panel-heading"><div><h2>Study hours</h2><p>Recorded session time by learner</p></div></div>{learners.map(learner => <div className="compare-bar" key={learner.id}><div><span>{learner.name}</span><b>{(learner.totalStudySeconds / 3600).toFixed(1)} h</b></div><i><em style={{ width: `${learner.totalStudySeconds / maxHours * 100}%` }} /></i></div>)}</section>
        <section className="panel leaderboard-panel"><div className="panel-heading"><div><h2>Leaderboard</h2><p>Ranked by actual records</p></div></div><div className="rank-metric"><span>Study hours</span><strong>{hoursRank.map(person => person.name).join(' · ') || '—'}</strong></div><div className="rank-metric"><span>Completed days</span><strong>{daysRank.map(person => person.name).join(' · ') || '—'}</strong></div><div className="rank-metric"><span>Labs completed</span><strong>{labsRank.map(person => person.name).join(' · ') || '—'}</strong></div><div className="rank-metric"><span>Current streak</span><strong>{streakRank.map(person => person.name).join(' · ') || '—'}</strong></div></section>
      </div>
      <section className="panel leaderboard-history"><div className="panel-heading"><div><h2>Leaderboard history</h2><p>Daily saved snapshots. New points are captured near the end of each UTC day.</p></div></div>{history.length ? <div className="history-chart">{history.map(snapshot => <div className="history-point" key={snapshot.dateKey} title={snapshot.dateKey}>{snapshot.entries.map(entry => <i key={entry.userId} style={{ height: `${Math.max(3, entry.studySeconds / Math.max(1, ...history.flatMap(item => item.entries.map(row => row.studySeconds))) * 100)}%` }} />)}<span>{snapshot.dateKey.slice(5)}</span></div>)}</div> : <div className="sessions-empty">Leaderboard history will appear after the first daily snapshot.</div>}{history.length > 0 && <div className="history-legend">{learners.map((learner, index) => <span key={learner.id}><i className={`history-color color-${index % 4}`} />{learner.name}</span>)}</div>}</section>
    </>}
  </div>;
}
