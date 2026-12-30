import { useLayoutEffect, useRef, useState } from 'react';
import {
  FiArrowUpRight, FiArrowRight, FiCornerDownLeft, FiSearch, FiX, FiClock,
  FiFileText, FiMail, FiGithub, FiLinkedin, FiCopy, FiMessageCircle, FiMoon,
  FiSun, FiVolume2, FiTerminal, FiStar, FiSmile, FiHash,
} from 'react-icons/fi';
import { PROJECTS } from '../data/projects';
import { EDUCATION } from '../data/education';
import { SKILL_CATEGORIES } from '../data/skills';
import { ACHIEVEMENTS, DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL } from '../data/experience';
import { previewProps } from '../utils/previews';
import { searchItems } from '../utils/search';
import { sound } from '../utils/sound';
import './command-palette.css';

const filters = ['All', 'Projects', 'Skills', 'Experience', 'Actions'];
const colors = { orange: '#E67E22', pink: '#EC4899', blue: '#3B82F6', green: '#10B981' };
const storageKey = 'portfolio.search.recent';
const email = 'kamilikhith@gmail.com';

function loadRecent() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)).filter(q => typeof q === 'string').slice(0, 4);
  } catch { return []; }
}

function jump(id) {
  const target = document.getElementById(id);
  requestAnimationFrame(() => {
    target?.focus({ preventScroll: true });
    target?.scrollIntoView({ block: 'center' });
  });
}

export default function CommandPalette({
  theme, onProject, onEducation, onTriggerMatrix, onTriggerConfetti, onClose,
  onToggleTheme, accentTheme, onSelectAccent,
}) {
  const dialog = useRef(null);
  const input = useRef(null);
  const panel = useRef(null);
  const [query, setQuery] = useState('');
  const [scope, setScope] = useState('All');
  const [active, setActive] = useState(0);
  const [recent, setRecent] = useState(loadRecent);
  const [message, setMessage] = useState('');
  const [audioOn, setAudioOn] = useState(sound.enabled);
  const home = scope === 'All' && !query.trim();

  useLayoutEffect(() => {
    const el = dialog.current;
    const overflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';
    el.showModal();
    input.current.focus({ preventScroll: true });
    const viewport = window.visualViewport;
    const resize = () => el.style.setProperty('--screen', (viewport?.height || window.innerHeight) + 'px');
    resize();
    viewport?.addEventListener('resize', resize);
    return () => {
      viewport?.removeEventListener('resize', resize);
      document.body.style.overflow = overflow;
      el.close();
    };
  }, []);

  function saveRecent(next) {
    setRecent(next);
    try { localStorage.setItem(storageKey, JSON.stringify(next)); } catch { /* Session only */ }
  }

  function reset(text, group) {
    setQuery(text);
    setScope(group);
    setMessage('');
    setActive(0);
    panel.current.scrollTop = 0;
    input.current.focus();
  }

  async function copyEmail() {
    try {
      await navigator.clipboard.writeText(email);
      setMessage('Email copied');
    } catch { setMessage('Copy manually — ' + email); }
  }

  const actions = [
    { title: 'Résumé', detail: 'Kami Likhith · PDF', icon: <FiFileText />, tags: 'cv resume download', href: '/resume.pdf' },
    { title: 'Contact', detail: 'Send Likhith a message', tags: 'hire email work', icon: <FiMail />, run: () => window.__openContactModal() },
    { title: 'GitHub', detail: '@likhith3035', icon: <FiGithub />, href: 'https://github.com/likhith3035' },
    { title: 'LinkedIn', detail: 'Kami Likhith', icon: <FiLinkedin />, href: 'https://linkedin.com/in/likhith-kami' },
    { title: 'Copy email', detail: email, icon: <FiCopy />, run: copyEmail, stay: true },
    { title: 'Ask about Likhith', detail: 'Open the portfolio chatbot', tags: 'ai chat assistant', icon: <FiMessageCircle />, run: () => window.__openChatBot() },
    ...['Home', 'Projects', 'Experience', 'About'].map(title => ({
      title, icon: <FiHash />, detail: 'Jump to section', run: () => jump(title.toLowerCase()),
    })),
    { title: 'Switch to ' + (theme === 'dark' ? 'light' : 'dark') + ' mode', detail: 'Appearance', tags: 'theme', icon: theme === 'dark' ? <FiSun /> : <FiMoon />, run: onToggleTheme, stay: true },
    ...Object.entries(colors).map(([name, color]) => ({
      title: name[0].toUpperCase() + name.slice(1) + ' accent', icon: <i style={{ background: color }} />,
      detail: accentTheme === name ? 'Selected' : 'Accent color', tags: 'theme color',
      run: () => onSelectAccent(name), stay: true,
    })),
    { title: audioOn ? 'Mute sounds' : 'Enable sounds', detail: 'Sound effects', icon: <FiVolume2 />, run: () => { sound.toggle(); setAudioOn(sound.enabled); }, stay: true },
    { title: 'Matrix rain', detail: 'Play animation', icon: <FiTerminal />, run: onTriggerMatrix },
    { title: 'Confetti', detail: 'Celebrate', icon: <FiStar />, run: onTriggerConfetti },
    { title: 'Developer joke', detail: 'Take a break', icon: <FiSmile />, run: () => setMessage('Why did the developer go broke? Too many cache misses.'), stay: true },
  ].map(item => ({ ...item, group: 'Actions' }));

  const items = [
    ...PROJECTS.map(p => ({
      group: 'Projects', title: p.title, detail: p.tagline || p.shortDesc,
      image: p.coverImage, tags: [p.id, p.stack, p.categories, p.id === 'dept-ai' ? 'department' : ''],
      run: () => onProject(p),
    })),
    ...[DATAVALLEY_CREDENTIAL, SUPRAJA_CREDENTIAL, ...ACHIEVEMENTS].map((credential, i) => ({
      group: 'Experience', title: credential.title, detail: credential.org, icon: credential.icon,
      tags: [credential.skills, credential.year, i < 2 ? 'internship internships' : 'achievement award hackathon', 'certificate'],
      run: () => window.__openCredentialModal(credential),
    })),
    ...EDUCATION.map((entry, i) => ({
      group: 'Experience', title: entry.degree, detail: entry.school, icon: entry.icon,
      tags: ['education studies', entry.period], run: () => onEducation(i),
    })),
    ...SKILL_CATEGORIES.flatMap(category => category.skills.map(title => ({
      group: 'Skills', title, detail: category.label, icon: category.icon,
      run: () => jump('skill-' + encodeURIComponent(title)),
    }))),
    ...(home ? actions.slice(4) : actions),
  ];
  const results = searchItems(items.filter(item => scope === 'All' || item.group === scope), query);
  const selected = Math.min(active, results.length - 1);

  function choose(item) {
    const term = query.trim();
    if (term) saveRecent([term, ...recent.filter(q => q.toLowerCase() !== term.toLowerCase())].slice(0, 4));
    if (!item.stay) onClose();
    else {
      setMessage('');
      input.current.focus();
    }
    if (item.href) window.open(item.href, '_blank', 'noopener,noreferrer');
    else item.run();
  }

  function navigate(e) {
    if (e.nativeEvent.isComposing || !results.length) return;
    if (e.key === 'Enter') {
      e.preventDefault();
      choose(results[selected]);
    } else if (e.key === 'ArrowUp' || e.key === 'ArrowDown') {
      e.preventDefault();
      const index = (selected + (e.key === 'ArrowUp' ? -1 : 1) + results.length) % results.length;
      setActive(index);
      document.getElementById('hit-' + index)?.scrollIntoView({ block: 'nearest', behavior: 'instant' });
    }
  }

  return (
    <dialog ref={dialog} className="portfolio-search" aria-label="Search portfolio"
      onCancel={e => { e.preventDefault(); onClose(); }}
      onClick={e => { if (e.target === e.currentTarget) onClose(); }}>
      <div className="ps-shell">
        <div className="ps-input">
          <FiSearch />
          <input ref={input} role="combobox" aria-label="Search portfolio" aria-expanded="true"
            aria-controls="ps-list" aria-autocomplete="list" autoComplete="off" spellCheck="false"
            aria-activedescendant={selected >= 0 ? 'hit-' + selected : undefined}
            placeholder="Search projects, skills, and more…" maxLength={100}
            value={query} onChange={e => reset(e.target.value, scope)} onKeyDown={navigate} />
          {query && <button onClick={() => reset('', scope)} aria-label="Clear search"><FiX /></button>}
          <button className="ps-esc" aria-label="Close search" onClick={onClose}><span>Esc</span><b>Close</b></button>
        </div>
        <div className="ps-filters" role="group" aria-label="Filter results">
          {filters.map(label => <button key={label} aria-pressed={scope === label}
            onClick={() => reset(query, label)}>{label}</button>)}
        </div>
        {message && <div className="ps-message" role="status">{message}</div>}
        <div className="ps-panel" ref={panel}>
          {home && <>
            <div className="ps-quick">
              {actions.slice(0, 4).map(item => <button key={item.title} onClick={() => choose(item)}>{item.icon}{item.title}</button>)}
            </div>
            {recent.length > 0 && <>
              <div className="ps-label">Recent searches<button onClick={() => { saveRecent([]); input.current.focus(); }}>Clear</button></div>
              <div className="ps-recent">{recent.map(q => <button key={q} onClick={() => reset(q, 'All')}><FiClock /><span>{q}</span></button>)}</div>
            </>}
          </>}
          <div id="ps-list" role="listbox" aria-label="Portfolio results">
            {results.map((item, index) => (
              <div role="presentation" key={item.group + item.title}>
                {!query.trim() && results[index - 1]?.group !== item.group && <div className="ps-label" aria-hidden="true">{item.group}</div>}
                <button role="option" tabIndex={-1} aria-selected={selected === index} id={'hit-' + index}
                  className="ps-row" onPointerMove={e => { if (e.pointerType === 'mouse') setActive(index); }}
                  onClick={() => choose(item)}>
                  {item.image ? <img alt="" src={item.image} {...previewProps(item.image, '64px')} loading="lazy" /> :
                    <span className="ps-icon">{item.icon}</span>}
                  <span className="ps-text"><strong>{item.title}</strong><small>{item.detail}</small></span>
                  {query.trim() && scope === 'All' && <small className="ps-kind">{item.group}</small>}
                  {selected === index ? <FiCornerDownLeft /> : item.href ? <FiArrowUpRight /> : <FiArrowRight />}
                </button>
              </div>
            ))}
          </div>
          {!results.length && <div className="ps-empty">
            <FiSearch /><strong>No matches {scope !== 'All' && 'in ' + scope}</strong>
            <button onClick={() => reset(scope === 'All' ? '' : query, 'All')}>
              {scope === 'All' ? 'Clear search' : 'Search all categories'}
            </button>
          </div>}
        </div>
        <footer><span aria-live="polite">{results.length} result{results.length !== 1 && 's'}</span>
          <span><kbd>↑</kbd><kbd>↓</kbd> Navigate</span><span><kbd>↵</kbd> Open</span>
        </footer>
      </div>
    </dialog>
  );
}
