import { useEffect, useState } from 'react';
import { FiMenu, FiX, FiSearch, FiSun, FiMoon, FiArrowUpRight } from 'react-icons/fi';
import { sound } from '../utils/sound';

const sections = ['Home', 'Projects', 'Experience', 'About'];

export default function Navbar({ onToggleTheme }) {
  const [open, setOpen] = useState(false);
  const [current, setCurrent] = useState('home');

  useEffect(() => {
    const elements = sections.map(label => document.getElementById(label.toLowerCase()));
    const update = () => {
      const active = elements.findLast(el => el && el.getBoundingClientRect().top <= 130);
      setCurrent(active?.id ?? 'home');
    };
    const close = e => { if (e.key === 'Escape') setOpen(false); };
    update();
    window.addEventListener('scroll', update, { passive: true });
    window.addEventListener('keydown', close);
    return () => {
      window.removeEventListener('scroll', update);
      window.removeEventListener('keydown', close);
    };
  }, []);

  const select = () => {
    setOpen(false);
    sound.click();
  };

  return (
    <header className="modern-header">
      <div className="container-md">
        <a href="#home" className="modern-brand" onClick={select}>
          <img src="/favicon-96x96.png" width="42" height="42" alt="" />
          Kami Likhith
        </a>
        <nav id="modern-links" className={open ? 'expanded' : ''} aria-label="Main">
          {sections.map(label => (
            <a key={label} href={'#' + label.toLowerCase()} onClick={select}
              aria-current={current === label.toLowerCase() ? 'location' : undefined}>{label}</a>
          ))}
        </nav>
        <div className="modern-tools">
          <button aria-label="Search or run command" aria-keyshortcuts="Control+k Meta+k" title="Search (Ctrl / ⌘ K)" onClick={() => { select(); window.__openCommandPalette?.(); }}><FiSearch /></button>
          <button aria-label="Toggle theme" onClick={onToggleTheme}><FiSun className="hidden dark:block" /><FiMoon className="dark:hidden" /></button>
          <button className="modern-contact" onClick={() => { select(); window.__openContactModal?.(); }}>Get in touch <FiArrowUpRight /></button>
          <button aria-controls="modern-links" aria-expanded={open} aria-label={open ? 'Close menu' : 'Open menu'}
            onClick={() => setOpen(!open)}>{open ? <FiX /> : <FiMenu />}</button>
        </div>
      </div>
    </header>
  );
}
