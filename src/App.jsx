import { isPaperUrl } from './utils/viewMode';
import React, { useEffect, useState, useRef, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Support from './components/Support';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import { Analytics } from '@vercel/analytics/react';

// Code-split modals, alternate views, and secondary overlays
const ContactModal = lazy(() => import('./components/ContactModal'));
const ChatBot = lazy(() => import('./components/ChatBot'));
const MatrixRain = lazy(() => import('./components/MatrixRain'));
const ConfettiOverlay = lazy(() => import('./components/ConfettiOverlay'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));
const CredentialModal = lazy(() => import('./components/CredentialModal'));
const PaperfolioView = lazy(() => import('./components/PaperfolioView'));

export default function App() {
  const projectsRef = useRef(null);
  const aboutRef = useRef(null);
  const [matrix, setMatrix] = useState(false);
  const [confetti, setConfetti] = useState(0);
  const [contactDraft, setContactDraft] = useState('');
  const [contactOpen, setContactOpen] = useState(false);
  const [resumeOpen, setResumeOpen] = useState(false);
  const [activeCredential, setActiveCredential] = useState(null);
  const [commandPaletteOpen, setCommandPaletteOpen] = useState(false);
  const [theme, setTheme] = useState(() => {
    try { return localStorage.getItem('theme') || 'dark'; }
    catch { return 'dark'; }
  });

  const [accentTheme, setAccentTheme] = useState(() => {
    try {
      const saved = localStorage.getItem('portfolio_accent_theme');
      return saved && saved !== 'love' ? saved : 'orange';
    } catch {
      return 'orange';
    }
  });

  const [viewMode, setViewMode] = useState(() => (isPaperUrl() ? 'paper' : 'modern'));

  useEffect(() => {
    const syncFromUrl = () => setViewMode(isPaperUrl() ? 'paper' : 'modern');
    window.addEventListener('popstate', syncFromUrl);
    window.addEventListener('hashchange', syncFromUrl);
    return () => {
      window.removeEventListener('popstate', syncFromUrl);
      window.removeEventListener('hashchange', syncFromUrl);
    };
  }, []);

  useEffect(() => {
    const section = document.getElementById(window.location.hash.slice(1));
    if (section) section.scrollIntoView({ behavior: 'instant' });
    else window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [viewMode]);

  const switchToModern = () => {
    if (window.location.pathname !== '/' || window.location.search || window.location.hash) {
      window.history.pushState({}, '', '/');
    }
    setViewMode('modern');
  };

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
  }, []);

  useEffect(() => {
    const root = window.document.documentElement;
    theme === 'dark' ? root.classList.add('dark') : root.classList.remove('dark');
    try { localStorage.setItem('theme', theme); } catch (e) { console.warn(e); }
  }, [theme]);

  useEffect(() => {
    const root = window.document.documentElement;
    root.setAttribute('data-accent', accentTheme);
    try { localStorage.setItem('portfolio_accent_theme', accentTheme); } catch (e) { console.warn(e); }
  }, [accentTheme]);

  useEffect(() => {
    window.__openContactModal = () => { setContactDraft(''); setContactOpen(true); };
    window.__openResumeModal = () => setResumeOpen(true);
    window.__openCredentialModal = (cred) => setActiveCredential(cred);
    window.__openCommandPalette = () => setCommandPaletteOpen(true);
    return () => {
      delete window.__openContactModal;
      delete window.__openResumeModal;
      delete window.__openCredentialModal;
      delete window.__openCommandPalette;
    };
  }, []);

  useEffect(() => {
    if (viewMode !== 'modern' || contactOpen || resumeOpen || activeCredential || matrix) return;
    function toggleSearch(event) {
      if (!(event.metaKey || event.ctrlKey) || event.key.toLowerCase() !== 'k') return;
      if (document.querySelector('dialog[open]:not(.portfolio-search)')) return;
      event.preventDefault();
      if (!event.repeat) setCommandPaletteOpen(open => !open);
    }
    window.addEventListener('keydown', toggleSearch);
    return () => window.removeEventListener('keydown', toggleSearch);
  }, [viewMode, contactOpen, resumeOpen, activeCredential, matrix]);

  const toggleTheme = () => setTheme((t) => (t === 'light' ? 'dark' : 'light'));

  return (
    <div className="overflow-x-hidden bg-[#FAF9F6] text-zinc-900 dark:bg-[#0B0B0C] dark:text-zinc-100 transition-colors duration-300 selection:bg-[var(--accent)] selection:text-white">
      {viewMode === 'paper' ? (
        <Suspense
          fallback={
            <div className="min-h-screen w-full bg-[#2d59b8] flex items-center justify-center font-mono text-sm font-bold text-[#f7f2e7]">
              Loading Paperfolio…
            </div>
          }
        >
          <PaperfolioView onSwitchToModern={switchToModern} />
        </Suspense>
      ) : (
        <>
          <Navbar onToggleTheme={toggleTheme} />
          <main className="modern-page">
            <Hero />
            <Projects ref={projectsRef} />
            <Experience />
            <About ref={aboutRef} />
            <Support />
          </main>
          <Footer />
          <ScrollToTop />
        </>
      )}

      <Suspense fallback={null}>
        {contactOpen && <ContactModal initialMessage={contactDraft} isOpen={contactOpen} onClose={() => setContactOpen(false)} />}
        {resumeOpen && <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />}
        {activeCredential && (
          <CredentialModal
            isOpen={!!activeCredential}
            credential={activeCredential}
            onClose={() => setActiveCredential(null)}
          />
        )}
        <ChatBot
          blocked={!!(commandPaletteOpen || contactOpen || resumeOpen || activeCredential || matrix)}
          theme={theme}
          viewMode={viewMode}
          onSetTheme={(nextTheme) => {
            if (nextTheme === 'toggle') toggleTheme();
            else if (nextTheme === 'dark' || nextTheme === 'light') setTheme(nextTheme);
          }}
          onOpenPaper={() => {
            if (window.location.pathname !== '/paper') {
              window.history.pushState({}, '', '/paper');
            }
            setViewMode('paper');
          }}
          onOpenModern={switchToModern}
          onFilterProjects={(category) => {
            if (viewMode !== 'modern') switchToModern();
            requestAnimationFrame(() => projectsRef.current?.filter(category));
          }}
          onEducation={index => aboutRef.current?.revealEducation(index)}
          onProject={project => {
            if (viewMode !== 'modern') switchToModern();
            requestAnimationFrame(() => projectsRef.current?.reveal(project));
          }}
          onContact={message => { setContactDraft(message); setContactOpen(true); }}
        />
      </Suspense>
      <Suspense fallback={null}>
        {matrix && <MatrixRain active onClose={() => setMatrix(false)} />}
        {confetti > 0 && <ConfettiOverlay triggerCount={confetti} />}
        {commandPaletteOpen && (
          <CommandPalette
            theme={theme}
            onProject={project => projectsRef.current?.reveal(project)}
            onEducation={index => aboutRef.current?.revealEducation(index)}
            onTriggerMatrix={() => setMatrix(true)}
            onTriggerConfetti={() => setConfetti(count => count + 1)}
            onClose={() => setCommandPaletteOpen(false)}
            onToggleTheme={toggleTheme}
            accentTheme={accentTheme}
            onSelectAccent={(accent) => setAccentTheme(accent === 'love' ? 'orange' : accent)}
          />
        )}
      </Suspense>

      <Analytics />
    </div>
  );
}
