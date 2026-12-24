import React, { useEffect, useState, lazy, Suspense } from 'react';
import Navbar from './components/Navbar';
import Hero from './components/Hero';
import About from './components/About';
import Experience from './components/Experience';
import Projects from './components/Projects';
import Support from './components/Support';
import Footer from './components/Footer';
import ScrollToTop from './components/ScrollToTop';
import { Analytics } from '@vercel/analytics/react';
import { FaStickyNote } from 'react-icons/fa';
import { sound } from './utils/sound';

// Code-split modals, alternate views, and secondary overlays
const ContactModal = lazy(() => import('./components/ContactModal'));
const ChatBot = lazy(() => import('./components/ChatBot'));
const CommandPalette = lazy(() => import('./components/CommandPalette'));
const ResumeModal = lazy(() => import('./components/ResumeModal'));
const CredentialModal = lazy(() => import('./components/CredentialModal'));
const PaperfolioView = lazy(() => import('./components/PaperfolioView'));

export default function App() {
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

  const [viewMode, setViewMode] = useState(() => {
    try {
      return localStorage.getItem('portfolio_view_mode') === 'paper' ? 'paper' : 'modern';
    } catch {
      return 'modern';
    }
  });

  useEffect(() => {
    try { localStorage.setItem('portfolio_view_mode', viewMode); } catch (e) { console.warn(e); }
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
  }, [viewMode]);

  useEffect(() => {
    if ('scrollRestoration' in history) history.scrollRestoration = 'manual';
    window.scrollTo({ top: 0, left: 0, behavior: 'instant' });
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
    window.__openContactModal = () => setContactOpen(true);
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
          <PaperfolioView onSwitchToModern={() => setViewMode('modern')} />
        </Suspense>
      ) : (
        <>
          <Navbar theme={theme} onToggleTheme={toggleTheme} introFinished={true} />
          <main>
            <Hero theme={theme} introFinished={true} />
            <About />
            <Experience />
            <Projects />
            <Support />
          </main>
          <Footer />
          <ScrollToTop />

          {/* Switch to Paperfolio Interactive Deck */}
          <button
            type="button"
            onClick={() => {
              sound.click();
              setViewMode('paper');
            }}
            aria-label="Switch to Paperfolio interactive card deck view"
            className="fixed bottom-20 left-4 md:bottom-5 md:left-5 z-[85] inline-flex items-center gap-2 px-3.5 py-2.5 rounded-full bg-[#2d59b8] hover:bg-[#1e4099] text-[#f7f2e7] border border-white/20 shadow-[0_8px_24px_rgba(45,89,184,0.4)] text-xs font-bold tracking-tight transition-all hover:scale-105 active:scale-95 cursor-pointer"
          >
            <FaStickyNote size={12} className="text-[#fde047]" />
            <span>Paper View</span>
          </button>
        </>
      )}

      <Suspense fallback={null}>
        {contactOpen && <ContactModal isOpen={contactOpen} onClose={() => setContactOpen(false)} />}
        {resumeOpen && <ResumeModal isOpen={resumeOpen} onClose={() => setResumeOpen(false)} />}
        {activeCredential && (
          <CredentialModal
            isOpen={!!activeCredential}
            credential={activeCredential}
            onClose={() => setActiveCredential(null)}
          />
        )}
        <ChatBot />
        {commandPaletteOpen && (
          <CommandPalette
            isOpen={commandPaletteOpen}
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
