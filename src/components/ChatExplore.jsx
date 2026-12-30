import { GuideTools, ProjectTools } from './GuideTools';
import { FiBookmark, FiClock, FiFileText, FiLayers, FiCalendar } from 'react-icons/fi';
import { useState } from 'react';
import { FiArrowRight, FiArrowUpRight, FiBriefcase, FiCode, FiColumns, FiGrid, FiMail, FiUser, FiChevronLeft, FiChevronRight } from 'react-icons/fi';
import { PROJECTS } from '../data/projects';
import { previewProps } from '../utils/previews';
import { skills, summary, matchRole, mentionedProjects } from '../utils/portfolioEvidence';

const tools = {
  summary: [FiUser, 'Professional summary'],
  projects: [FiGrid, 'Browse projects'],
  compare: [FiColumns, 'Compare projects'],
  skills: [FiCode, 'Explore skills'],
  match: [FiBriefcase, 'Match a role'],
  brief: [FiFileText, 'Recruiter brief'],
  saved: [FiBookmark, 'Project shortlist'],
  founder: [FiLayers, 'Find similar products'],
  timeline: [FiClock, 'Career timeline'],
  updates: [FiCalendar, 'What’s new'],
  availability: [FiBriefcase, 'Availability'],
  draft: [FiMail, 'Draft an inquiry'],
};

function Project({ project: p, go }) {
  const [slide, setSlide] = useState(0);
  const images = [{ src: p.coverImage, title: p.title }, ...(p.screenshots || [])];
  const image = images[slide];
  return <article className="ce-project">
    <div className="ce-media">
      <img src={image.src} {...(!slide && previewProps(image.src, '300px'))} loading="lazy" alt={image.title || p.title} />
      {images.length > 1 && <div>
        <button aria-label={'Previous image of ' + p.title} onClick={() => setSlide((slide + images.length - 1) % images.length)}><FiChevronLeft /></button>
        <span aria-live="polite">{slide + 1} / {images.length}</span>
        <button aria-label={'Next image of ' + p.title} onClick={() => setSlide((slide + 1) % images.length)}><FiChevronRight /></button>
      </div>}
    </div>
    <section>
      <strong>{p.title}</strong>
      <p>{p.tagline}</p>
      <details><summary>Technical details</summary>{p.shortDesc}</details>
      <small>{p.stack.join(' · ')}</small>
      <div className="ce-links">
        <button onClick={() => go(p)}>{p.screenshots?.length ? 'Gallery' : 'View project'} <FiArrowRight /></button>
        {p.liveLink && <a href={p.liveLink} target="_blank" rel="noreferrer">Live site <FiArrowUpRight /></a>}
        {p.link && <a href={p.link} target="_blank" rel="noreferrer">GitHub <FiArrowUpRight /></a>}
      </div>
      <ProjectTools project={p} />
    </section>
  </article>;
}

function Cards({ list, go, compare }) {
  return <div className={compare ? 'ce-pair' : 'ce-cards'}>
    {list.map(p => <Project key={p.id} project={p} go={go} />)}
  </div>;
}

function References({ ids, go }) {
  return <div className="ce-links">{ids.map(id =>
    <button key={id} onClick={() => go(id)}>{id[0].toUpperCase() + id.slice(1)} <FiArrowRight /></button>)}</div>;
}

export function AnswerEvidence({ message, go, show }) {
  const projects = message.projects ? PROJECTS.filter(p => message.projects.includes(p.id)) :
    mentionedProjects(message.topicId + ' ' + message.text);
  const ids = {
    summary: ['about','experience','projects'], skills: ['skills'], experience: ['experience'],
    hackathons: ['experience'], education: ['about'], location: ['about'], about: ['about'],
    ai: ['projects'], projects: ['projects'], availability: ['about'],
  }[message.topicId] || [];
  if (!projects.length && !ids.length) return null;
  return <div className="ce-evidence">
    {projects.length > 0 && <Cards list={projects.slice(0,2)} compare={message.topicId === 'compare'} go={go} />}
    <div className="ce-links">
      {projects.length > 2 && <button onClick={() => show('projects')}>Browse all projects <FiArrowRight /></button>}
      {ids.length > 0 && <References ids={ids} go={go} />}
    </div>
  </div>;
}

function EvidenceRow({ entry, go }) {
  return <div className="ce-row">
    <strong>{entry.name}</strong>
    <div className="ce-links">
      {entry.projects.map(p => <button key={p.id} onClick={() => go(p)}>{p.title} <FiArrowRight /></button>)}
      {entry.credentials.map(c => <button key={c.id} onClick={() => go(c)}>{c.title} <FiArrowRight /></button>)}
      {entry.category && <button onClick={() => go('skill-' + encodeURIComponent(entry.category.skills.find(s => s.toLowerCase().includes(entry.name.toLowerCase())) || entry.category.skills[0]))}>Skills list <FiArrowRight /></button>}
    </div>
  </div>;
}

function inquiry(messages, result) {
  const recent = messages.filter(m => m.from === 'bot').slice(-3).reverse();
  const names = [...new Set(recent.flatMap(m => mentionedProjects(m.text + ' ' + m.topicId + ' ' + (m.projects || [])).map(p => p.title)))].slice(0,2);
  const terms = result?.matches.slice(0,3).map(e => e.name);
  const subject = terms?.length ? 'your experience with ' + terms.join(', ') :
    names.length ? 'your work on ' + names.join(' and ') : 'your work across mobile and web applications';
  return 'Hi Likhith,\n\nI’d like to learn more about ' + subject + '. Would you be available for a short conversation about a potential opportunity?\n\nPlease let me know what time works for you.';
}

export default function ChatExplore({ view, show, go, messages, contact }) {
  const [pair, setPair] = useState(PROJECTS.slice(0,2));
  const [skill, setSkill] = useState('Kotlin');
  const [description, setDescription] = useState('');
  const [result, setResult] = useState(null);
  const [draft, setDraft] = useState(null);
  const selected = skills.find(s => s.name === skill);
  const shared = pair[0].stack.filter(s => pair[1].stack.includes(s));
  const suggested = inquiry(messages, result);

  return <div className="ce-body" key={view}>
    {view === 'explore' ? <>
      <h4>Explore Likhith’s work</h4>
      <p>Review projects, check a role or prepare a message.</p>
      {Object.entries({
        'Work': ['projects','compare','skills','saved'],
        'Hiring and product ideas': ['brief','match','founder','draft'],
        'Background': ['summary','timeline','updates','availability'],
      }).map(([group,ids]) => <details className="cg-group" open={group === 'Work'} key={group}>
        <summary>{group}</summary>
        {ids.map(id => { const [Icon,label] = tools[id]; return (
        <button className="ce-menu" key={id} onClick={() => show(id)}><Icon />{label}<FiChevronRight /></button>); })}
      </details>)}
    </> : <>
      <button className="ce-back" onClick={() => show('explore')}><FiChevronLeft /> All tools</button>
      <h4>{tools[view][1]}</h4>
    </>}
    <GuideTools view={view} show={show} go={go} Cards={Cards} />
    {view === 'summary' && <>
      <p>{summary}</p><References ids={['about','experience','projects']} go={go} />
      <div className="ce-links"><a href="/resume.pdf" target="_blank" rel="noreferrer">Open résumé <FiArrowUpRight /></a>
      <button onClick={() => show('draft')}>Draft an inquiry <FiArrowRight /></button></div>
    </>}
    {view === 'projects' && <Cards list={PROJECTS} go={go} />}
    {view === 'compare' && <>
      <div className="ce-pair">
        {pair.map((p,i) => <select key={i} aria-label={'Project ' + (i + 1)} value={p.id} onChange={e => setPair(pair.map((item,j) => i === j ? PROJECTS.find(option => option.id === e.target.value) : item))}>
          {PROJECTS.map(option => <option key={option.id} value={option.id} disabled={option === pair[1-i]}>{option.title}</option>)}
        </select>)}
      </div>
      <p>{shared.length ? 'Shared tools include ' + shared.join(', ') + '.' : 'No shared tools are listed.'}</p>
      <Cards list={pair} compare go={go} />
    </>}
    {view === 'skills' && <>
      <select aria-label="Choose a skill" value={skill} onChange={e => setSkill(e.target.value)}>
        {skills.map(s => <option key={s.name}>{s.name}</option>)}
      </select>
      <EvidenceRow entry={selected} go={go} />
      {!selected.projects.length && <p>No project explicitly lists this skill.</p>}
      <Cards list={selected.projects} go={go} />
    </>}
    {view === 'match' && <>
      <p>Paste a job description to check recognized skills against projects, credentials and the skills list. This check runs on your device.</p>
      <textarea maxLength={12000} aria-label="Job description" placeholder="Role requirements…" rows={5} value={description} onChange={e => { setDescription(e.target.value); setResult(null); }} />
      <button className="ce-primary" disabled={!description.trim()} onClick={() => setResult(matchRole(description))}>Check requirements <FiArrowRight /></button>
      {result && <section aria-live="polite" className="ce-results">
        <strong>{result.matches.length ? 'Portfolio evidence' : 'No matching skills identified'}</strong>
        {result.matches.map(entry => <EvidenceRow entry={entry} key={entry.name} go={go} />)}
        {!!result.gaps.length && <p><strong>Not documented</strong><br />{result.gaps.join(', ')}</p>}
        <p>Keyword matches only. Review unrecognized requirements, proficiency and years of experience separately.</p>
        <button className="ce-menu" onClick={() => show('draft')}><FiMail />Draft an inquiry<FiArrowRight /></button>
      </section>}
    </>}
    {view === 'draft' && <>
      <p>Review this message before opening the contact form. You can edit it there too.</p>
      <textarea aria-label="Inquiry draft" rows={8} value={draft ?? suggested} onChange={e => setDraft(e.target.value)} />
      <button className="ce-primary" disabled={!(draft ?? suggested).trim()} onClick={() => contact(draft ?? suggested)}>Review in contact form <FiArrowRight /></button>
      {draft !== null && <button className="ce-back" onClick={() => setDraft(null)}>Restore suggestion</button>}
    </>}
  </div>;
}
