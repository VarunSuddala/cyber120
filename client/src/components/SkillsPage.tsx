import { useEffect, useMemo, useState } from 'react';
import { CircleAlert, Save, Signal } from 'lucide-react';

const apiBase = import.meta.env.DEV ? (import.meta.env.VITE_API_URL ?? 'http://localhost:4000') : '';
interface Skill { _id: string; skillArea: string; name: string; targetLevel: number; progress: { currentLevel?: number | null; evidence: string; knowledgeGap: string; nextImprovement: string } | null }
interface Props { authenticated: boolean; onSignIn: () => void }

function SkillRow({ skill, onSaved }: { skill: Skill; onSaved: (skill: Skill) => void }) {
  const [level, setLevel] = useState(skill.progress?.currentLevel ? String(skill.progress.currentLevel) : '');
  const [evidence, setEvidence] = useState(skill.progress?.evidence ?? '');
  const [gap, setGap] = useState(skill.progress?.knowledgeGap ?? '');
  const [next, setNext] = useState(skill.progress?.nextImprovement ?? '');
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState('');
  async function save() {
    setBusy(true); setMessage('');
    try {
      const response = await fetch(`${apiBase}/api/skills/${skill._id}`, { method: 'PUT', credentials: 'include', headers: { 'Content-Type': 'application/json' }, body: JSON.stringify({ currentLevel: level ? Number(level) : null, evidence, knowledgeGap: gap, nextImprovement: next }) });
      const data = await response.json();
      if (!response.ok) throw new Error(data?.error?.message ?? 'Could not save skill.');
      onSaved({ ...skill, progress: data.skill }); setMessage('Saved');
    } catch (cause) { setMessage(cause instanceof Error ? cause.message : 'Could not save skill.'); }
    finally { setBusy(false); }
  }
  return <article className="skill-row"><div className="skill-row-title"><div><span>{skill.skillArea}</span><strong>{skill.name}</strong></div><div className="skill-levels"><label>Current<select aria-label={`Current level for ${skill.name}`} value={level} onChange={event => setLevel(event.target.value)}><option value="">—</option>{[1, 2, 3, 4, 5].map(value => <option key={value} value={value}>{value}</option>)}</select></label><span className="target-level">Target <b>{skill.targetLevel}</b></span></div></div><div className="skill-meter" aria-label={`Current level ${level || 'not rated'} out of 5; target ${skill.targetLevel} out of 5`}>{[1, 2, 3, 4, 5].map(value => <i key={value} className={`${Number(level) >= value ? 'filled' : ''} ${skill.targetLevel >= value ? 'target' : ''}`} />)}</div><div className="skill-edit-grid"><label>Evidence<input value={evidence} onChange={event => setEvidence(event.target.value)} maxLength={5000} /></label><label>Knowledge gap<input value={gap} onChange={event => setGap(event.target.value)} maxLength={5000} /></label><label>Next improvement<input value={next} onChange={event => setNext(event.target.value)} maxLength={5000} /></label><div><span>{message}</span><button className="module-save" disabled={busy} onClick={save}><Save size={12} />{busy ? 'Saving…' : 'Save'}</button></div></div></article>;
}

export default function SkillsPage({ authenticated, onSignIn }: Props) {
  const [skills, setSkills] = useState<Skill[]>([]);
  const [area, setArea] = useState('All areas');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  useEffect(() => {
    if (!authenticated) { setSkills([]); return; }
    let active = true; setLoading(true);
    fetch(`${apiBase}/api/skills`, { credentials: 'include' }).then(async response => { const data = await response.json(); if (!response.ok) throw new Error(data?.error?.message ?? 'Could not load skills.'); return data; }).then(data => { if (active) { setSkills(data.skills); setError(''); } }).catch(cause => { if (active) setError(cause instanceof Error ? cause.message : 'Could not load skills.'); }).finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, [authenticated]);
  const areas = useMemo(() => ['All areas', ...new Set(skills.map(skill => skill.skillArea))], [skills]);
  const visible = area === 'All areas' ? skills : skills.filter(skill => skill.skillArea === area);
  if (!authenticated) return <div className="modules-page"><div className="eyebrow"><span className="live-dot" /> PROFICIENCY TRACKING</div><h1>Skills matrix</h1><section className="timer-auth"><Signal size={23} /><h2>Sign in to track your skills</h2><p>Your proficiency ratings and supporting evidence are private to your account.</p><button className="auth-submit" onClick={onSignIn}>Sign in</button></section></div>;
  return <div className="modules-page"><div className="page-heading"><div><div className="eyebrow"><span className="live-dot" /> PROFICIENCY TRACKING</div><h1>Skills matrix</h1><p>Compare your current level against the roadmap target.</p></div><label className="module-filter">Area<select value={area} onChange={event => setArea(event.target.value)}>{areas.map(item => <option key={item}>{item}</option>)}</select></label></div>{error && <div className="progress-error"><CircleAlert size={14} />{error}</div>}{loading && <div className="roadmap-message"><span className="loading-spinner" />Loading skills…</div>}{!loading && !error && <section className="skills-list">{visible.map(skill => <SkillRow key={skill._id} skill={skill} onSaved={updated => setSkills(items => items.map(item => item._id === updated._id ? updated : item))} />)}{visible.length === 0 && <div className="module-empty">No skills found.</div>}</section>}</div>;
}
