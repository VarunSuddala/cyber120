import { useEffect, useMemo, useState, type FormEvent } from 'react';
import { CircleAlert, ExternalLink, FlaskConical, Plus, Save } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Lab { _id: string; platform: string; name: string; skillTrack: string; url: string; custom: boolean; progress: { status: string; minutesSpent: number; keyFindings: string; evidenceUrl: string } | null }
interface Props { authenticated: boolean; onSignIn: () => void }

function LabCard({ lab, onSaved }: { lab: Lab; onSaved: (lab: Lab) => void }) {
  const [status, setStatus] = useState(lab.progress?.status ?? 'not started');
  const [minutes, setMinutes] = useState(String(lab.progress?.minutesSpent ?? 0));
  const [findings, setFindings] = useState(lab.progress?.keyFindings ?? '');
  const [evidence, setEvidence] = useState(lab.progress?.evidenceUrl ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/labs/${lab._id}/progress`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, minutesSpent: Number(minutes || 0), keyFindings: findings, evidenceUrl: evidence }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save lab progress.');
      onSaved({ ...lab, progress: data.progress }); setMessage('Saved');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save lab progress.'); }
    finally { setBusy(false); }
  }
  return <article className="module-card"><div className="module-card-head"><div className="module-glyph"><FlaskConical size={16} /></div><div className="module-title"><strong>{lab.name}</strong><span>{lab.platform} · {lab.skillTrack}{lab.custom ? ' · Personal resource' : ''}</span></div><select aria-label={`Status for ${lab.name}`} value={status} onChange={event => setStatus(event.target.value)}><option>not started</option><option>in progress</option><option>completed</option></select></div><div className="module-card-meta">{lab.url && <a href={lab.url} target="_blank" rel="noreferrer">Open resource <ExternalLink size={12} /></a>}</div><div className="module-editor"><label>Minutes<input type="number" min="0" max="100000" value={minutes} onChange={event => setMinutes(event.target.value)} /></label><label className="module-wide">Evidence URL<input type="url" value={evidence} onChange={event => setEvidence(event.target.value)} placeholder="https://…" /></label><label className="module-full">Key findings<textarea rows={2} maxLength={5000} value={findings} onChange={event => setFindings(event.target.value)} /></label></div><div className="module-card-footer"><span>{message}</span><button className="module-save" disabled={busy} onClick={save}><Save size={13} />{busy ? 'Saving…' : 'Save progress'}</button></div></article>;
}

export default function LabsPage({ authenticated, onSignIn }: Props) {
  const [labs, setLabs] = useState<Lab[]>([]);
  const [track, setTrack] = useState('All tracks');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [addOpen, setAddOpen] = useState(false);
  const [platform, setPlatform] = useState('');
  const [name, setName] = useState('');
  const [skillTrack, setSkillTrack] = useState('');
  const [url, setUrl] = useState('');
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    if (!authenticated) { setLabs([]); return; }
    let active = true;
    setLoading(true);
    fetch(`${apiBase}/api/labs`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load labs.'); return data; }).then(data => { if (active) { setLabs(data.resources); setError(''); } }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load labs.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);

  const tracks = useMemo(() => ['All tracks', ...new Set(labs.map(lab => lab.skillTrack))], [labs]);
  const visible = track === 'All tracks' ? labs : labs.filter(lab => lab.skillTrack === track);
  const completed = labs.filter(lab => lab.progress?.status === 'completed').length;

  async function addLab(event: FormEvent<HTMLFormElement>) {
    event.preventDefault(); setSaving(true); setError('');
    try {
      const response = await fetch(`${apiBase}/api/labs/custom`, { method: 'POST', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ platform, name, skillTrack, url }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not add resource.');
      setLabs(current => [...current, data.resource]); setAddOpen(false); setPlatform(''); setName(''); setSkillTrack(''); setUrl('');
    } catch (cause) { setError(cause instanceof Error ? cause.message : 'Could not add resource.'); }
    finally { setSaving(false); }
  }

  if (!authenticated) return <div className="modules-page"><div className="eyebrow"><span className="live-dot" /> HANDS-ON PRACTICE</div><h1>Labs & resources</h1><section className="timer-auth"><FlaskConical size={23} /><h2>Sign in to track labs</h2><p>Lab findings, time, and evidence are private to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;

  return <div className="modules-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> HANDS-ON PRACTICE</div><h1>Labs & resources</h1><p>Track your own time, findings, completion, and evidence.</p></div><div className="module-summary"><FlaskConical size={15} />{completed} / {labs.length || '—'} completed</div></div><div className="module-toolbar"><label>Skill track<select value={track} onChange={event => setTrack(event.target.value)}><option>All tracks</option>{tracks.slice(1).map(item => <option key={item}>{item}</option>)}</select></label><button className="module-add" onClick={() => setAddOpen(!addOpen)}><Plus size={14} />Add resource</button></div>
    {addOpen && <form className="module-add-form panel" onSubmit={addLab}><label>Platform<input value={platform} onChange={event => setPlatform(event.target.value)} maxLength={120} required /></label><label>Resource name<input value={name} onChange={event => setName(event.target.value)} maxLength={240} required /></label><label>Skill track<input value={skillTrack} onChange={event => setSkillTrack(event.target.value)} maxLength={180} required /></label><label>URL<input type="url" value={url} onChange={event => setUrl(event.target.value)} /></label><button className="module-save" disabled={saving}>{saving ? 'Adding…' : 'Add personal resource'}</button></form>}
    {error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{loading && <div className="roadmap-message"><span className="loading-spinner" />Loading labs…</div>}{!loading && !error && <div className="module-grid">{visible.map(lab => <LabCard key={lab._id} lab={lab} onSaved={updated => setLabs(items => items.map(item => item._id === updated._id ? updated : item))} />)}{visible.length === 0 && <div className="module-empty">No resources in this track.</div>}</div>}
  </div>;
}
