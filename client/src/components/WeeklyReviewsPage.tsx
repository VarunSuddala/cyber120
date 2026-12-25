import { useEffect, useState, type FormEvent } from 'react';
import { BookOpenCheck, CircleAlert, ClipboardCheck, Save } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface ReviewProgress { status: 'not started' | 'in progress' | 'completed'; score?: number | null; whatWentWell?: string; knowledgeGaps?: string; improvements?: string; applicationsCount?: number }
interface ReviewTemplate { weekNumber: number; dayRange: string; theme: string; assessment: string; progress: ReviewProgress | null }
interface Props { authenticated: boolean; onSignIn: () => void }

export default function WeeklyReviewsPage({ authenticated, onSignIn }: Props) {
  const [reviews, setReviews] = useState<ReviewTemplate[]>([]);
  const [selectedWeek, setSelectedWeek] = useState(1);
  const [status, setStatus] = useState<'in progress' | 'completed'>('in progress');
  const [score, setScore] = useState('');
  const [whatWentWell, setWhatWentWell] = useState('');
  const [knowledgeGaps, setKnowledgeGaps] = useState('');
  const [improvements, setImprovements] = useState('');
  const [applicationsCount, setApplicationsCount] = useState('0');
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    if (!authenticated) { setReviews([]); return; }
    let active = true;
    setLoading(true);
    fetch(`${apiBase}/api/weekly-reviews`, { credentials: 'include' })
      .then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load weekly reviews.'); return data; })
      .then(data => { if (active) { setReviews(data.reviews); setError(''); } })
      .catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load weekly reviews.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);

  const current = reviews.find(review => review.weekNumber === selectedWeek);
  useEffect(() => {
    setStatus(current?.progress?.status === 'completed' ? 'completed' : 'in progress');
    setScore(current?.progress?.score == null ? '' : String(current.progress.score));
    setWhatWentWell(current?.progress?.whatWentWell ?? '');
    setKnowledgeGaps(current?.progress?.knowledgeGaps ?? '');
    setImprovements(current?.progress?.improvements ?? '');
    setApplicationsCount(String(current?.progress?.applicationsCount ?? 0));
    setNotice('');
  }, [selectedWeek, current?.progress]);

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSaving(true); setError(''); setNotice('');
    try {
      const response = await fetch(`${apiBase}/api/weekly-reviews/${selectedWeek}`, {
        method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status, score: score ? Number(score) : null, whatWentWell, knowledgeGaps, improvements, applicationsCount: Number(applicationsCount) }),
      });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save this review.');
      setReviews(items => items.map(item => item.weekNumber === selectedWeek ? { ...item, progress: data.review } : item));
      setNotice('Weekly review saved to your private history.');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'The API could not be reached.'); }
    finally { setSaving(false); }
  }

  if (!authenticated) return <div className="weekly-page"><div className="eyebrow"><span className="live-dot" /> WEEKLY REFLECTION</div><h1>Weekly reviews</h1><section className="timer-auth"><BookOpenCheck size={23} /><h2>Sign in to review your progress</h2><p>Weekly reflections and assessment scores stay private to your learner account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;

  const completedCount = reviews.filter(review => review.progress?.status === 'completed').length;
  return <div className="weekly-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> WEEKLY REFLECTION</div><h1>Weekly reviews</h1><p>Review each checkpoint independently and record what to improve.</p></div><span className="review-progress-count"><ClipboardCheck size={15} />{completedCount} / {reviews.length || '—'} completed</span></div>
    {loading && <div className="roadmap-message"><span className="loading-spinner" />Loading weekly reviews…</div>}
    {!loading && error && <div className="roadmap-message error-message"><strong>Weekly reviews unavailable</strong><span>{error}</span><small>Confirm the curriculum has been imported, then reload.</small></div>}
    {!loading && !error && <div className="weekly-layout"><nav className="week-list" aria-label="Weekly review checkpoints">{reviews.map(review => <button key={review.weekNumber} className={review.weekNumber === selectedWeek ? 'selected-week' : ''} onClick={() => setSelectedWeek(review.weekNumber)}><span className="week-number">W{String(review.weekNumber).padStart(2, '0')}</span><span className="week-item-copy"><strong>{review.theme}</strong><small>Days {review.dayRange}</small></span><i className={`week-status ${review.progress?.status === 'completed' ? 'done' : ''}`} /></button>)}</nav>
      {current ? <form className="weekly-form panel" onSubmit={save}><div className="weekly-form-header"><div><span className="focus-kicker">WEEK {String(current.weekNumber).padStart(2, '0')} · DAYS {current.dayRange}</span><h2>{current.theme}</h2></div><label>Status<select value={status} onChange={event => setStatus(event.target.value as 'in progress' | 'completed')}><option value="in progress">In progress</option><option value="completed">Completed</option></select></label></div><section className="assessment-callout"><span>ASSESSMENT / DELIVERABLE</span><p>{current.assessment}</p></section><div className="weekly-fields"><label>Assessment score (%)<input type="number" min="0" max="100" value={score} onChange={event => setScore(event.target.value)} placeholder="Optional" /></label><label>Applications this week<input type="number" min="0" max="1000" value={applicationsCount} onChange={event => setApplicationsCount(event.target.value)} /></label><label>What went well<textarea rows={4} maxLength={5000} value={whatWentWell} onChange={event => setWhatWentWell(event.target.value)} /></label><label>Knowledge gaps<textarea rows={4} maxLength={5000} value={knowledgeGaps} onChange={event => setKnowledgeGaps(event.target.value)} /></label><label className="full-field">Improvements required<textarea rows={4} maxLength={5000} value={improvements} onChange={event => setImprovements(event.target.value)} /></label></div>{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{notice && <div className="progress-notice">{notice}</div>}<button className="save-progress-button" disabled={saving}><Save size={14} />{saving ? 'Saving…' : 'Save weekly review'}</button></form> : <section className="weekly-form panel">Import the roadmap to load weekly review checkpoints.</section>}</div>}
  </div>;
}
