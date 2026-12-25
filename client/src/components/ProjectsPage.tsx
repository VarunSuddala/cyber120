import { useEffect, useState } from 'react';
import { CircleAlert, FolderKanban, Save } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Project { _id: string; name: string; priority: string; targetDays: string; scope: string; deliverables: string; progress: { status: string; githubUrl: string; evidenceUrl: string; nextAction: string; notes: string } | null }
interface Props { authenticated: boolean; onSignIn: () => void }

function ProjectCard({ project, onSaved }: { project: Project; onSaved: (project: Project) => void }) {
  const [status, setStatus] = useState(project.progress?.status ?? 'not started');
  const [githubUrl, setGithubUrl] = useState(project.progress?.githubUrl ?? '');
  const [evidenceUrl, setEvidenceUrl] = useState(project.progress?.evidenceUrl ?? '');
  const [nextAction, setNextAction] = useState(project.progress?.nextAction ?? '');
  const [notes, setNotes] = useState(project.progress?.notes ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/projects/${project._id}/progress`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ status, githubUrl, evidenceUrl, nextAction, notes }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save project progress.');
      onSaved({ ...project, progress: data.progress }); setMessage('Saved');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save project progress.'); }
    finally { setBusy(false); }
  }
  return <article className="module-card project-card"><div className="module-card-head"><div className="module-glyph project-glyph"><FolderKanban size={16} /></div><div className="module-title"><strong>{project.name}</strong><span>{project.priority} priority · Days {project.targetDays}</span></div><select aria-label={`Status for ${project.name}`} value={status} onChange={event => setStatus(event.target.value)}><option>not started</option><option>in progress</option><option>completed</option><option>on hold</option></select></div><div className="project-description"><p>{project.scope}</p><span>DELIVERABLES · {project.deliverables}</span></div><div className="module-editor"><label>GitHub URL<input type="url" value={githubUrl} onChange={event => setGithubUrl(event.target.value)} placeholder="https://github.com/…" /></label><label>Evidence URL<input type="url" value={evidenceUrl} onChange={event => setEvidenceUrl(event.target.value)} placeholder="https://…" /></label><label className="module-full">Next action<input value={nextAction} onChange={event => setNextAction(event.target.value)} maxLength={2000} /></label><label className="module-full">Private notes<textarea rows={3} maxLength={10000} value={notes} onChange={event => setNotes(event.target.value)} /></label></div><div className="module-card-footer"><span>{message}</span><button className="module-save" disabled={busy} onClick={save}><Save size={13} />{busy ? 'Saving…' : 'Save project'}</button></div></article>;
}

export default function ProjectsPage({ authenticated, onSignIn }: Props) {
  const [projects, setProjects] = useState<Project[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!authenticated) { setProjects([]); return; }
    let active = true; setLoading(true);
    fetch(`${apiBase}/api/projects`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load projects.'); return data; }).then(data => { if (active) { setProjects(data.projects); setError(''); } }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load projects.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);
  const completed = projects.filter(project => project.progress?.status === 'completed').length;
  if (!authenticated) return <div className="modules-page"><div className="eyebrow"><span className="live-dot" /> PORTFOLIO BUILDING</div><h1>Projects</h1><section className="timer-auth"><FolderKanban size={23} /><h2>Sign in to track projects</h2><p>Project status, notes, and evidence links stay private to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;
  return <div className="modules-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> PORTFOLIO BUILDING</div><h1>Projects</h1><p>Build portfolio evidence against the source roadmap projects.</p></div><div className="module-summary"><FolderKanban size={15} />{completed} / {projects.length || '—'} completed</div></div>{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{loading && <div className="roadmap-message"><span className="loading-spinner" />Loading projects…</div>}{!loading && !error && <div className="module-grid">{projects.map(project => <ProjectCard key={project._id} project={project} onSaved={updated => setProjects(items => items.map(item => item._id === updated._id ? updated : item))} />)}</div>}</div>;
}
