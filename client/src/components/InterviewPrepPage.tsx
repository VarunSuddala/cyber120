import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { BookOpen, CircleAlert, Plus, Save } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Question { _id: string; category: string; question: string; custom: boolean; progress: { _id?: string; answer?: string; confidence?: number | null; needsRevision?: boolean; revisionNotes?: string } | null }
interface Props { authenticated: boolean; onSignIn: () => void }

function QuestionCard({ item, onSaved }: { item: Question; onSaved: (question: Question) => void }) {
  const [answer, setAnswer] = useState(item.progress?.answer ?? '');
  const [confidence, setConfidence] = useState(item.progress?.confidence ? String(item.progress.confidence) : '');
  const [needsRevision, setNeedsRevision] = useState(item.progress?.needsRevision ?? false);
  const [revisionNotes, setRevisionNotes] = useState(item.progress?.revisionNotes ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    setBusy(true); setMessage('');
    const path = item.custom ? `/api/interviews/custom/${item._id}` : `/api/interviews/questions/${item._id}`;
    try {
      const response = await fetch(`${apiBase}${path}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ answer, confidence: confidence ? Number(confidence) : null, needsRevision, revisionNotes }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save interview prep.');
      onSaved({ ...item, progress: data.progress }); setMessage('Saved privately');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save interview prep.'); }
    finally { setBusy(false); }
  }
  return <article className="interview-card"><div className="interview-card-top"><span>{item.category}{item.custom ? ' · PERSONAL' : ''}</span><label><input type="checkbox" checked={needsRevision} onChange={event => setNeedsRevision(event.target.checked)} />Needs revision</label></div><h2>{item.question}</h2><label className="interview-answer-label">My answer<textarea rows={4} maxLength={10000} value={answer} onChange={event => setAnswer(event.target.value)} placeholder="Write a concise answer in your own words…" /></label><div className="interview-card-bottom"><label>Confidence<select value={confidence} onChange={event => setConfidence(event.target.value)}><option value="">Not rated</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}</select></label><label>Revision notes<input value={revisionNotes} onChange={event => setRevisionNotes(event.target.value)} maxLength={5000} /></label><span>{message}</span><button className="module-save" disabled={busy} onClick={save}><Save size={12} />{busy ? 'Saving…' : 'Save answer'}</button></div></article>;
}

export default function InterviewPrepPage({ authenticated, onSignIn }: Props) {
  const [questions, setQuestions] = useState<Question[]>([]);
  const [category, setCategory] = useState('All topics');
  const [needsRevisionOnly, setNeedsRevisionOnly] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [newCategory, setNewCategory] = useState('SOC');
  const [newQuestion, setNewQuestion] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authenticated) { setQuestions([]); return; }
    let active = true; setLoading(true);
    fetch(`${apiBase}/api/interviews`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load interview prep.'); return data; }).then(data => { if (active) { setQuestions(data.questions); setError(''); } }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load interview prep.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);
  const categories = useMemo(() => ['All topics', ...new Set(questions.map(question => question.category))], [questions]);
  const visible = questions.filter(question => (category === 'All topics' || question.category === category) && (!needsRevisionOnly || question.progress?.needsRevision));
  async function addQuestion(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const response = await fetch(`${apiBase}/api/interviews/custom`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ category: newCategory, question: newQuestion }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not add question.');
      setQuestions(current => [...current, data.question]); setNewQuestion(''); setAddOpen(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not add question.'); }
    finally { setSaving(false); }
  }

  if (!authenticated) return <div className="modules-page"><div className="eyebrow"><span className="live-dot" /> INTERVIEW PRACTICE</div><h1>Interview preparation</h1><section className="timer-auth"><BookOpen size={23} /><h2>Sign in to prepare privately</h2><p>Your answers, confidence ratings, and revision notes are private to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;
  const needsRevisionCount = questions.filter(question => question.progress?.needsRevision).length;
  return <div className="modules-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> INTERVIEW PRACTICE</div><h1>Interview preparation</h1><p>Answer source questions, rate confidence, and queue revisions.</p></div><button className="module-add" onClick={() => setAddOpen(!addOpen)}><Plus size={14} />Add question</button></div><div className="module-toolbar"><label>Topic<select value={category} onChange={event => setCategory(event.target.value)}>{categories.map(item => <option key={item}>{item}</option>)}</select></label><label className="revision-filter"><input type="checkbox" checked={needsRevisionOnly} onChange={event => setNeedsRevisionOnly(event.target.checked)} />Needs revision ({needsRevisionCount})</label></div>{addOpen && <form className="module-add-form panel interview-add-form" onSubmit={addQuestion}><label>Category<input value={newCategory} onChange={event => setNewCategory(event.target.value)} maxLength={100} required /></label><label className="module-full">Question<textarea rows={3} value={newQuestion} onChange={event => setNewQuestion(event.target.value)} minLength={5} maxLength={3000} required /></label><button className="module-save" disabled={saving}>{saving ? 'Adding…' : 'Add personal question'}</button></form>}{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{loading && <div className="roadmap-message"><span className="loading-spinner" />Loading interview prompts…</div>}{!loading && !error && <div className="interview-list">{visible.map(item => <QuestionCard key={item._id} item={item} onSaved={updated => setQuestions(current => current.map(question => question._id === updated._id ? updated : question))} />)}{visible.length === 0 && <div className="module-empty">No prompts match the current filter.</div>}</div>}</div>;
}
