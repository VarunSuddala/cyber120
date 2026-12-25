import { useEffect, useState, type FormEvent } from 'react';
import { Check, CircleAlert, RotateCcw, Save } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';

export interface DayProgress {
  dayNumber: number;
  status: 'not started' | 'in progress' | 'completed' | 'missed' | 'rescheduled';
  checklist?: {
    theory?: boolean;
    handsOnLab?: boolean;
    projectInvestigation?: boolean;
    notesDocumentation?: boolean;
    interviewPreparation?: boolean;
  };
  actualMinutes?: number;
  actualDate?: string | null;
  scheduledDate?: string | null;
  confidence?: number | null;
  learned?: string;
  practiced?: string;
  keyFindings?: string;
  challenges?: string;
  blockers?: string;
  nextAction?: string;
  evidenceUrl?: string;
}

interface HistoryEntry { action: string; createdAt: string }
interface Props { dayNumber: number; authenticated: boolean; progress?: DayProgress; onSaved: (value: DayProgress) => void }
type CheckKey = NonNullable<DayProgress['checklist']> extends infer T ? keyof T : never;
const checklistLabels: { key: CheckKey; label: string }[] = [
  { key: 'theory', label: 'Theory' },
  { key: 'handsOnLab', label: 'Hands-on lab' },
  { key: 'projectInvestigation', label: 'Project / investigation' },
  { key: 'notesDocumentation', label: 'Notes and documentation' },
  { key: 'interviewPreparation', label: 'Interview preparation' },
];

function dateValue(value?: string | null) {
  return value ? value.slice(0, 10) : '';
}

export default function DayProgressEditor({ dayNumber, authenticated, progress, onSaved }: Props) {
  const [checklist, setChecklist] = useState<Partial<Record<CheckKey, boolean>>>({});
  const [minutes, setMinutes] = useState('0');
  const [actualDate, setActualDate] = useState('');
  const [confidence, setConfidence] = useState('');
  const [reflection, setReflection] = useState({ learned: '', practiced: '', keyFindings: '', challenges: '', blockers: '', nextAction: '', evidenceUrl: '' });
  const [scheduleDate, setScheduleDate] = useState('');
  const [confirmComplete, setConfirmComplete] = useState(false);
  const [history, setHistory] = useState<HistoryEntry[]>([]);
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState('');
  const [notice, setNotice] = useState('');

  useEffect(() => {
    setChecklist(progress?.checklist ?? {});
    setMinutes(String(progress?.actualMinutes ?? 0));
    setActualDate(dateValue(progress?.actualDate));
    setConfidence(progress?.confidence ? String(progress.confidence) : '');
    setScheduleDate(dateValue(progress?.scheduledDate));
    setReflection({ learned: progress?.learned ?? '', practiced: progress?.practiced ?? '', keyFindings: progress?.keyFindings ?? '', challenges: progress?.challenges ?? '', blockers: progress?.blockers ?? '', nextAction: progress?.nextAction ?? '', evidenceUrl: progress?.evidenceUrl ?? '' });
    setError('');
    setNotice('');
    setConfirmComplete(false);
  }, [dayNumber, progress]);

  useEffect(() => {
    if (!authenticated) { setHistory([]); return; }
    let active = true;
    fetch(`${apiBase}/api/progress/days/${dayNumber}/history`, { credentials: 'include' })
      .then(async response => response.ok ? response.json() : { history: [] })
      .then(data => { if (active) setHistory(data.history ?? []); })
      .catch(() => { if (active) setHistory([]); });
    return () => { active = false; };
  }, [dayNumber, authenticated, progress]);

  async function request(path: string, method: string, body?: unknown) {
    setBusy(true);
    setError('');
    setNotice('');
    try {
      const response = await fetch(`${apiBase}${path}`, {
        method, credentials: 'include',
        ...(body ? { headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(body) } : {}),
      });
      const data = response.status === 204 ? null : await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save this update.');
      if (data?.progress) onSaved(data.progress);
      setNotice('Saved to your private progress.');
      return data;
    } catch (cause) {
      setError(cause instanceof Error ? cause.message : 'The API could not be reached.');
      return null;
    } finally {
      setBusy(false);
    }
  }

  async function save(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    await request(`/api/progress/days/${dayNumber}`, 'PUT', {
      checklist, actualMinutes: Number(minutes || 0),
      ...(actualDate ? { actualDate } : {}),
      confidence: confidence ? Number(confidence) : null,
      ...reflection,
    });
  }

  if (!authenticated) return <section className="progress-editor signed-out"><strong>Track your day</strong><p>Sign in to save your checklist, study time, notes, and evidence privately.</p></section>;

  const checkedCount = checklistLabels.filter(item => checklist[item.key]).length;
  const completion = Math.round((checkedCount / checklistLabels.length) * 100);

  return <section className="progress-editor">
    <div className="progress-editor-heading"><div><span>YOUR PRIVATE PROGRESS</span><h3>Daily activity</h3></div><span className={`status-pill status-${(progress?.status ?? 'not started').replace(' ', '-')}`}>{progress?.status ?? 'not started'}</span></div>
    <form onSubmit={save}>
      <div className="checklist-heading"><strong>Activity checklist</strong><span>{completion}%</span></div>
      <div className="progress-meter"><i style={{ width: `${completion}%` }} /></div>
      <div className="checklist-grid">{checklistLabels.map(item => <label className="check-row" key={item.key}><input type="checkbox" checked={Boolean(checklist[item.key])} onChange={event => setChecklist(current => ({ ...current, [item.key]: event.target.checked }))} /><span>{item.label}</span></label>)}</div>
      <div className="progress-form-grid"><label>Actual study minutes<input type="number" min="0" max="1440" value={minutes} onChange={event => setMinutes(event.target.value)} /></label><label>Study date<input type="date" value={actualDate} onChange={event => setActualDate(event.target.value)} /></label><label>Confidence<select value={confidence} onChange={event => setConfidence(event.target.value)}><option value="">Not rated</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value} / 5</option>)}</select></label></div>
      <div className="reflection-grid">{[
        ['learned', 'What I learned'], ['practiced', 'What I practiced'], ['keyFindings', 'Key findings'], ['challenges', 'Challenges faced'], ['blockers', 'Blockers'], ['nextAction', 'Next action'],
      ].map(([key, label]) => <label key={key}>{label}<textarea rows={2} maxLength={key === 'blockers' ? 2000 : key === 'nextAction' ? 1000 : 5000} value={reflection[key as keyof typeof reflection]} onChange={event => setReflection(current => ({ ...current, [key]: event.target.value }))} /></label>)}<label className="evidence-field">Evidence URL<input type="url" maxLength={2048} value={reflection.evidenceUrl} onChange={event => setReflection(current => ({ ...current, evidenceUrl: event.target.value }))} placeholder="https://…" /></label></div>
      {error && <div className="progress-error" role="alert"><CircleAlert size={15} />{error}</div>}{notice && <div className="progress-notice">{notice}</div>}
      <button className="save-progress-button" disabled={busy} type="submit"><Save size={14} />{busy ? 'Saving…' : 'Save progress'}</button>
    </form>
    <div className="completion-actions">{progress?.status === 'completed' ? <button className="status-action" disabled={busy} onClick={() => request(`/api/progress/days/${dayNumber}/reopen`, 'POST', {})}><RotateCcw size={13} />Reopen day</button> : confirmComplete ? <div className="confirm-completion"><span>Confirm that you completed this day?</span><button disabled={busy} onClick={() => { void request(`/api/progress/days/${dayNumber}/complete`, 'POST', { confirmed: true, ...(actualDate ? { completionDate: actualDate } : {}) }); setConfirmComplete(false); }}><Check size={13} />Confirm complete</button><button className="cancel-confirm" onClick={() => setConfirmComplete(false)}>Cancel</button></div> : <button className="status-action complete-action" disabled={busy} onClick={() => setConfirmComplete(true)}><Check size={13} />Mark day complete</button>}
      <div className="schedule-actions"><input aria-label="Reschedule date" type="date" value={scheduleDate} onChange={event => setScheduleDate(event.target.value)} /><button className="status-action" disabled={busy || !scheduleDate} onClick={() => request(`/api/progress/days/${dayNumber}/status`, 'PATCH', { status: 'rescheduled', scheduledDate: scheduleDate })}>Reschedule</button><button className="status-action missed-action" disabled={busy} onClick={() => request(`/api/progress/days/${dayNumber}/status`, 'PATCH', { status: 'missed' })}>Mark missed</button></div>
    </div>
    <div className="history-list"><strong>Change history</strong>{history.length ? history.slice().reverse().slice(0, 5).map((entry, index) => <span key={`${entry.createdAt}-${index}`}>{entry.action.replace(/_/g, ' ')} · {new Date(entry.createdAt).toLocaleString()}</span>) : <span>No saved changes yet.</span>}</div>
  </section>;
}
