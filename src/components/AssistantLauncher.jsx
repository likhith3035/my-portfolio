import { useEffect, useState } from 'react';
import { FiArrowRight, FiX } from 'react-icons/fi';

const greetingKey = 'portfolio.guide.greeted';

function markSeen() {
  try { sessionStorage.setItem(greetingKey, '1'); } catch { /* Storage is optional. */ }
}

function GuideMark() {
  return <svg className="guide-mark" viewBox="0 0 48 48" aria-hidden="true">
    <path fill="currentColor" d="M23 6C11 6 4 13 4 23c0 5.7 2.6 10.1 7 13l-1 6c-.2 1.1.8 1.7 1.8 1.2l8-3.8c1.5.3 3.1.4 4.7.4C36.5 39.8 44 33 44 23S36 6 23 6Z"/>
    <g className="guide-eyes" fill="var(--guide-ink)">
      <rect x="15.8" y="17" width="3.8" height="6.4" rx="1.9"/>
      <rect x="28.4" y="17" width="3.8" height="6.4" rx="1.9"/>
    </g>
    <path d="M18 28q6 5.5 12 0" fill="none" stroke="var(--guide-ink)" strokeWidth="2.8" strokeLinecap="round"/>
  </svg>;
}

export default function AssistantLauncher({ open, blocked, fresh, triggerRef, toggle, startTour }) {
  const [visible,setVisible] = useState(false);
  const [paused,setPaused] = useState(false);
  useEffect(() => {
    if (open) {
      markSeen();
      setVisible(false);
      return;
    }
    if (blocked || !fresh) return;
    try { if (sessionStorage.getItem(greetingKey)) return; } catch { /* Keep working in private mode. */ }
    const timer = setTimeout(() => {
      if (document.hidden || window.scrollY > 80 || document.querySelector('dialog[open], [aria-modal="true"]') ||
          document.activeElement?.matches('input,textarea,[contenteditable=true]')) return;
      markSeen();
      setVisible(true);
    }, 1500);
    return () => clearTimeout(timer);
  }, [open,blocked,fresh]);

  useEffect(() => {
    if (!visible) return;
    const hide = () => setVisible(false);
    const escape = e => { if (e.key === 'Escape') hide(); };
    const scroll = () => { if (window.scrollY > 120) hide(); };
    const timer = paused ? undefined : setTimeout(hide, 8000);
    window.addEventListener('keydown',escape);
    window.addEventListener('scroll',scroll,{passive:true});
    return () => {
      clearTimeout(timer);
      window.removeEventListener('keydown',escape);
      window.removeEventListener('scroll',scroll);
    };
  }, [visible,paused]);

  return <div className="guide-dock">
    {visible && !blocked && !open && fresh && (
      <div className="guide-hello" onMouseEnter={() => setPaused(true)} onMouseLeave={() => setPaused(false)}
        onFocus={() => setPaused(true)} onBlur={e => { if (!e.currentTarget.contains(e.relatedTarget)) setPaused(false); }}>
        <div role="status">Hi, I’m Likhith’s assistant.</div>
        <button className="guide-tour" onClick={startTour}>Take a quick tour <FiArrowRight /></button>
        <button className="guide-dismiss" aria-label="Dismiss greeting" onClick={e => {
          setVisible(false);
          if (!e.detail) triggerRef.current?.focus({preventScroll:true});
        }}><FiX /></button>
      </div>
    )}
    <button ref={triggerRef} className="portfolio-assistant-toggle" aria-expanded={open}
      aria-controls={open ? 'portfolio-chat' : undefined}
      aria-label={open ? 'Close portfolio assistant' : 'Open portfolio assistant'}
      onClick={toggle}>
      {open ? <FiX size={24} /> : <GuideMark />}
    </button>
  </div>;
}
