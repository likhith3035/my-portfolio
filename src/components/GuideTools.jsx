import { useContext, useState } from 'react';
import { FiArrowRight, FiBookmark, FiShare2, FiDownload } from 'react-icons/fi';
import { DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL, ACHIEVEMENTS } from '../data/experience';
import { EDUCATION } from '../data/education';
import { availability, cases, roles, recommend, byId, projectIds } from '../data/guide';
import { downloadPdf } from '../utils/guidePdf';

import { GuideContext } from '../data/guide';

export function Share({ ids }) {
  const [status, setStatus] = useState('');
  const [manual, setManual] = useState('');
  const url = new URL('/', window.location.origin);
  url.searchParams.set('work', projectIds(ids).join(','));
  return <>
    <button onClick={async () => {
      try {
        await navigator.clipboard.writeText(url.href);
        setStatus(url.href);
        setTimeout(() => setStatus(''), 2200);
      } catch { setManual(url.href); }
    }}><FiShare2 /> {status === url.href ? 'Copied' : ids.length === 1 ? 'Copy link' : 'Copy shortlist link'}</button>
    {manual === url.href && <input aria-label="Share link" readOnly value={manual} onFocus={e => e.target.select()} />}
  </>;
}

export function ProjectTools({ project }) {
  const { shortlist, setShortlist } = useContext(GuideContext);
  const saved = shortlist.includes(project.id);
  const content = cases[project.id];
  return <>
    {content && <details className="cg-case"><summary>Case study</summary>
      {['Problem','Technical challenge','Solution','Outcome'].map((label,i) =>
        <p key={label}><b>{label}</b><br />{content[i]}</p>)}
    </details>}
    <div className="ce-links">
      <button aria-pressed={saved} onClick={() => setShortlist(saved ? shortlist.filter(id => id !== project.id) : [...shortlist,project.id])}>
        <FiBookmark fill={saved ? 'currentColor' : 'none'} />{saved ? 'Saved' : 'Save'}
      </button>
      <Share ids={[project.id]} />
    </div>
  </>;
}

const timeline = [
  ...EDUCATION.map((e,i) => [e.period, e.degree, e.school, 'education-' + i]),
  ...[DATAVALLEY_CREDENTIAL,SUPRAJA_CREDENTIAL,...ACHIEVEMENTS].map(c => [c.year, c.title, c.org, c]),
].sort((a,b) => parseInt(b[0]) - parseInt(a[0]));

function brief(role) {
  const projects = roles[role].map(byId);
  downloadPdf('Candidate brief  /  ' + role, [
    ['Profile','AI and Data Science student at NBKRIST in Andhra Pradesh. Builds websites, mobile apps and browser extensions. Open to internships and freelance work.'],
    ['Relevant technology',[...new Set(projects.flatMap(p => p.stack))].slice(0,10).join(' · ')],
    ...projects.map(p => [p.title, cases[p.id][2] + ' ' + cases[p.id][3] + '\n' + (p.liveLink || p.link)]),
    ['Internships','Datavalley India with APSCHE  ·  Data Science with AI  ·  May–June 2026\nSupraja Technologies  ·  Cybersecurity  ·  June–July 2025'],
    ['Education',EDUCATION[0].degree + '  ·  NBKRIST  ·  ' + EDUCATION[0].period],
    ['Contact','kamilikhith@gmail.com  ·  linkedin.com/in/likhith-kami\ngithub.com/likhith3035'],
  ],'Kami-Likhith-' + role.replaceAll(' ','-'));
}

export function GuideTools({ view, show, go, Cards }) {
  const {shortlist} = useContext(GuideContext);
  const [role,setRole] = useState(Object.keys(roles)[0]);
  const [idea,setIdea] = useState('');
  const [results,setResults] = useState(null);
  if (view === 'saved') return <>
    <p>{shortlist.length ? 'A shared link includes only these public projects.' : 'Save a project from its preview to review it here.'}</p>
    <div className="ce-links">
      {!!shortlist.length && <Share ids={shortlist} />}
      <button onClick={() => show('projects')}>Browse projects <FiArrowRight /></button>
    </div>
    <Cards list={shortlist.map(byId)} go={go} />
  </>;
  if (view === 'brief') return <>
    <p>Select a role for a one-page summary of relevant work, skills, internships and contact details.</p>
    <select aria-label="Target role" value={role} onChange={e => setRole(e.target.value)}>
      {Object.keys(roles).map(r => <option key={r}>{r}</option>)}
    </select>
    <button className="ce-primary" onClick={() => brief(role)}><FiDownload /> Download brief</button>
    <Cards list={roles[role].map(byId)} go={go} />
  </>;
  if (view === 'founder') return <>
    <p>Describe a product to find related work. Matching runs on your device.</p>
    <textarea rows={4} maxLength={3000} placeholder="An offline mobile app for scanning documents…" aria-label="Product idea" value={idea} onChange={e => { setIdea(e.target.value); setResults(null); }} />
    <button className="ce-primary" disabled={!idea.trim()} onClick={() => setResults(recommend(idea))}>Find related projects <FiArrowRight /></button>
    {results?.length === 0 && <p>No direct matches. Try a feature such as booking, speech or documents, or browse the projects.</p>}
    {results?.map(({p,hits}) => <div key={p.id}><p>Related terms · {hits.join(', ')}</p><Cards list={[p]} go={go} /></div>)}
  </>;
  if (view === 'timeline') return <>
    {timeline.map(([date,title,org,target]) => <button key={title} className="cg-date" onClick={() => go(target)}>
      <small>{date}</small><b>{title}</b><span>{org}</span><FiArrowRight />
    </button>)}
    <button className="ce-menu" onClick={() => show('updates')}>Project releases <FiArrowRight /></button>
  </>;
  if (view === 'updates') return <>
    <p>Featured versions and milestones recorded in the portfolio.</p>
    {['owndocs','auramusic','studenthub'].map(byId).map(p =>
      <button key={p.id} className="cg-date" onClick={() => go(p)}><b>{p.title}</b><span>{p.badge}</span><FiArrowRight /></button>)}
    <button className="cg-date" onClick={() => go(DATAVALLEY_CREDENTIAL)}><b>Datavalley India · June 2026</b><span>Completed the Data Science with AI internship</span><FiArrowRight /></button>
  </>;
  if (view === 'availability') return <>
    {availability.map(([label,value]) => <div className="ce-row flex justify-between" key={label}>{label}<strong>{value}</strong></div>)}
    <p>Contact Likhith to confirm timing and scope.</p>
    <button className="ce-primary" onClick={() => show('draft')}>Draft an inquiry <FiArrowRight /></button>
  </>;
  return null;
}
