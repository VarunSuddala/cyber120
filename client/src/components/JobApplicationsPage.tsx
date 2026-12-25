import { useEffect, useState, type FormEvent } from 'react';
import { BriefcaseBusiness, CircleAlert, ExternalLink, Plus, Trash2 } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Application { _id: string; company: string; role: string; jobUrl: string; location: string; status: string; dateFound?: string | null; dateApplied?: string | null; followUpDate?: string | null; contact: string; keywords: string; resumeVersion: string; notes: string }
interface Props { authenticated: boolean; onSignIn: () => void }
const blank = { company: '', role: '', jobUrl: '', location: '', dateFound: '', status: 'to apply', dateApplied: '', followUpDate: '', contact: '', keywords: '', resumeVersion: '', notes: '' };
function dateValue(value?: string | null) { return value ? value.slice(0, 10) : ''; }

export default function JobApplicationsPage({ authenticated, onSignIn }: Props) {
  const [applications, setApplications] = useState<Application[]>([]);
  const [form, setForm] = useState(blank);
  const [editing, setEditing] = useState<string | null>(null);
  const [showForm, setShowForm] = useState(false);
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!authenticated) { setApplications([]); return; }
    let active = true; setLoading(true);
    fetch(`${apiBase}/api/job-applications`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load applications.'); return data; }).then(data => { if (active) { setApplications(data.applications); setError(''); } }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load applications.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);

  function openAdd() { setForm(blank); setEditing(null); setShowForm(true); setError(''); }
  function openEdit(application: Application) { setForm({ company: application.company, role: application.role, jobUrl: application.jobUrl ?? '', location: application.location ?? '', status: application.status, dateFound: dateValue(application.dateFound), dateApplied: dateValue(application.dateApplied), followUpDate: dateValue(application.followUpDate), contact: application.contact ?? '', keywords: application.keywords ?? '', resumeVersion: application.resumeVersion ?? '', notes: application.notes ?? '' }); setEditing(application._id); setShowForm(true); setError(''); }

  async function submit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const response = await fetch(`${apiBase}/api/job-applications${editing ? `/${editing}` : ''}`, { method: editing ? 'PUT' : 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify(form) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save application.');
      if (editing) setApplications(items => items.map(item => item._id === editing ? data.application : item)); else setApplications(items => [data.application, ...items]);
      setShowForm(false);
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not save application.'); }
    finally { setSaving(false); }
  }

  async function remove(application: Application) {
    if (!window.confirm(`Delete the application for ${application.company}?`)) return;
    const response = await fetch(`${apiBase}/api/job-applications/${application._id}`, { method: 'DELETE', credentials: 'include' });
    if (!response.ok) { setError('Could not delete this application.'); return; }
    setApplications(items => items.filter(item => item._id !== application._id));
  }

  const counts = applications.reduce<Record<string, number>>((result, application) => { result[application.status] = (result[application.status] ?? 0) + 1; return result; }, {});
  if (!authenticated) return <div className="modules-page"><div className="eyebrow"><span className="live-dot" /> CAREER PIPELINE</div><h1>Job applications</h1><section className="timer-auth"><BriefcaseBusiness size={23} /><h2>Sign in to track applications</h2><p>Company contacts, notes, and application details are private to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;

  return <div className="modules-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> CAREER PIPELINE</div><h1>Job applications</h1><p>Track entry-level roles, follow-ups, and interview progress.</p></div><button className="module-add" onClick={openAdd}><Plus size={14} />Add application</button></div><div className="application-summary">{['to apply', 'applied', 'assessment', 'interview', 'selected', 'rejected', 'on hold'].map(status => <div key={status}><strong>{counts[status] ?? 0}</strong><span>{status}</span></div>)}</div>{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{loading && <div className="roadmap-message"><span className="loading-spinner" />Loading applications…</div>}{!loading && applications.length === 0 && <div className="module-empty">No applications yet. Add a role you want to track.</div>}{!loading && <div className="application-list">{applications.map(application => <article className="application-card" key={application._id}><div className="application-card-top"><div><span>{application.location || 'Location not specified'}</span><h2>{application.role}</h2><strong>{application.company}</strong></div><select aria-label={`Status for ${application.company} ${application.role}`} value={application.status} onChange={async event => { const response = await fetch(`${apiBase}/api/job-applications/${application._id}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status: event.target.value }) }); const data = await response.json(); if (response.ok) setApplications(items => items.map(item => item._id === application._id ? data.application : item)); else setError(data?.error?.message ?? 'Could not update status.'); }}><option>to apply</option><option>applied</option><option>assessment</option><option>interview</option><option>selected</option><option>rejected</option><option>on hold</option></select></div><div className="application-meta"><span>Applied: {dateValue(application.dateApplied) || '—'}</span><span>Follow-up: {dateValue(application.followUpDate) || '—'}</span>{application.resumeVersion && <span>Resume: {application.resumeVersion}</span>}{application.jobUrl && <a href={application.jobUrl} target="_blank" rel="noreferrer">Job post <ExternalLink size={12} /></a>}</div>{application.notes && <p className="application-notes">{application.notes}</p>}<div className="application-actions"><button onClick={() => openEdit(application)}>Edit details</button><button className="delete-application" onClick={() => remove(application)} aria-label={`Delete application for ${application.company}`}><Trash2 size={13} />Delete</button></div></article>)}</div>}
    {showForm && <div className="modal-backdrop" onMouseDown={event => { if (event.target === event.currentTarget) setShowForm(false); }}><form className="auth-modal application-form" onSubmit={submit}><button type="button" className="icon-button modal-close" aria-label="Close" onClick={() => setShowForm(false)}>×</button><div className="auth-brand"><div className="brand-mark"><BriefcaseBusiness size={17} /></div><span>JOB APPLICATION</span></div><div className="auth-heading"><h2>{editing ? 'Edit application' : 'Add application'}</h2><p>These details are visible only to your account.</p></div><div className="application-fields">{([['company', 'Company'], ['role', 'Job role'], ['jobUrl', 'Job URL'], ['location', 'Location'], ['dateFound', 'Date found'], ['dateApplied', 'Date applied'], ['followUpDate', 'Follow-up date'], ['contact', 'Contact information'], ['resumeVersion', 'Resume version'], ['keywords', 'JD keywords']] as const).map(([key, label]) => <label key={key}>{label}<input type={key.toLowerCase().includes('date') ? 'date' : key === 'jobUrl' ? 'url' : 'text'} value={form[key]} maxLength={['company', 'role'].includes(key) ? 160 : key === 'jobUrl' ? 2048 : key === 'keywords' ? 5000 : 500} required={key === 'company' || key === 'role'} onChange={event => setForm(current => ({ ...current, [key]: event.target.value }))} /></label>)}<label>Status<select value={form.status} onChange={event => setForm(current => ({ ...current, status: event.target.value }))}>{['to apply', 'applied', 'assessment', 'interview', 'selected', 'rejected', 'on hold'].map(status => <option key={status}>{status}</option>)}</select></label><label className="application-notes-field">Notes<textarea rows={4} maxLength={10000} value={form.notes} onChange={event => setForm(current => ({ ...current, notes: event.target.value }))} /></label></div>{error && <div className="auth-error">{error}</div>}<button className="auth-submit" disabled={saving}>{saving ? 'Saving…' : editing ? 'Save changes' : 'Add application'}</button></form></div>}
  </div>;
}
