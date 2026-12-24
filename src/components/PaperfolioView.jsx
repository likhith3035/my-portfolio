import { useState, useEffect, useCallback, useMemo } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaChevronLeft,
  FaChevronRight,
  FaGithub,
  FaExternalLinkAlt,
  FaDownload,
  FaEnvelope,
  FaLayerGroup,
  FaVolumeUp,
  FaVolumeMute,
} from 'react-icons/fa';
import { PROJECTS } from '../data/projects';
import { ACHIEVEMENTS, SUPRAJA_CREDENTIAL } from '../data/experience';
import { sound } from '../utils/sound';

const RECEIPT_ROWS = [
  { label: 'LANGUAGES', value: 'Kotlin, Python, Go, Java, C/C++, JS, SQL' },
  { label: 'MOBILE', value: 'Jetpack Compose, KMP, Media3, Audio DSP' },
  { label: 'FRONTEND', value: 'React, Next.js, Vite, Tailwind, PWA' },
  { label: 'BACKEND', value: 'Go WebSockets, Firebase, Supabase, Node' },
  { label: 'AI / ML', value: 'RAG, LangChain, Sarvam AI, scikit-learn' },
  { label: 'SECURITY', value: 'Metasploit, AES-256, Pentesting, OWASP' },
];

const BARCODE_WIDTHS = [2, 1, 3, 1, 2, 2, 1, 3, 1, 1, 2, 3, 1, 2, 1, 3, 2, 1, 2, 1, 3, 1, 2, 2, 1, 3, 1, 2, 1, 1, 3, 2, 1, 2];

const STICKY_TABS = [
  { id: 'about', label: 'About', bg: '#f7b267', ink: '#1e1b18', rotate: '-1.5deg', target: 1 },
  { id: 'projects', label: 'Projects', bg: '#f4a9c4', ink: '#1e1b18', rotate: '1.2deg', target: 2 },
  { id: 'skills', label: 'Skills', bg: '#b8d8f8', ink: '#1e1b18', rotate: '-1deg', target: 3 + PROJECTS.length },
  { id: 'achievements', label: 'Awards', bg: '#c6f1d6', ink: '#1e1b18', rotate: '1.5deg', target: 4 + PROJECTS.length },
  { id: 'contact', label: 'Contact', bg: '#fef08a', ink: '#1e1b18', rotate: '-1.2deg', target: 5 + PROJECTS.length },
];

/* Silver Paperclip SVG pinned at top-center */
function Paperclip() {
  return (
    <svg
      viewBox="0 0 64 140"
      aria-hidden="true"
      className="pointer-events-none absolute -top-6 sm:-top-9 left-1/2 -translate-x-1/2 w-8 sm:w-12 h-16 sm:h-28 z-40 drop-shadow-[0_6px_8px_rgba(0,0,0,0.35)]"
    >
      <defs>
        <linearGradient id="clipMetal" x1="0%" y1="0%" x2="100%" y2="0%">
          <stop offset="0%" stopColor="#8b95a5" />
          <stop offset="35%" stopColor="#f1f5f9" />
          <stop offset="65%" stopColor="#cbd5e1" />
          <stop offset="100%" stopColor="#64748b" />
        </linearGradient>
      </defs>
      <path
        d="M22 108V34c0-13.2 10.8-24 24-24s24 10.8 24 24v72c0 16.5-13.5 30-30 30S10 122.5 10 106V46"
        transform="translate(-8 -6) scale(0.92)"
        fill="none"
        stroke="url(#clipMetal)"
        strokeWidth="7.5"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M22 108V34c0-13.2 10.8-24 24-24s24 10.8 24 24v72c0 16.5-13.5 30-30 30S10 122.5 10 106V46"
        transform="translate(-8 -6) scale(0.92)"
        fill="none"
        stroke="rgba(15,23,42,0.2)"
        strokeWidth="1"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Subtle Washi / Masking Tape Strip */
function WashiTape({ className = '', color = 'rgba(255, 248, 220, 0.78)' }) {
  return (
    <span
      aria-hidden="true"
      style={{ backgroundColor: color }}
      className={`pointer-events-none block h-4 w-14 shadow-[0_1px_3px_rgba(0,0,0,0.16)] border-x border-dashed border-black/15 backdrop-blur-[1px] ${className}`}
    />
  );
}

/* Tilted Polaroid screenshot stack inside Project cards */
function PolaroidStack({ project }) {
  const images = useMemo(() => {
    if (project.screenshots?.length) {
      return project.screenshots.map((s) => ({ src: s.src, title: s.title }));
    }
    if (project.coverImage) {
      return [{ src: project.coverImage, title: project.title }];
    }
    return [];
  }, [project]);

  const [idx, setIdx] = useState(0);
  const [zoomed, setZoomed] = useState(false);

  useEffect(() => {
    setIdx(0);
    setZoomed(false);
  }, [project.id]);

  if (images.length === 0) return null;

  const current = images[idx % images.length];
  const prev = () => {
    sound.paperTap();
    setIdx((i) => (i - 1 + images.length) % images.length);
  };
  const next = () => {
    sound.paperTap();
    setIdx((i) => (i + 1) % images.length);
  };

  return (
    <div className="relative flex flex-col items-center gap-3 select-none">
      <div className="relative w-full max-w-[290px] sm:max-w-[360px]">
        {/* Back tilted card */}
        {images.length > 1 && (
          <div className="absolute inset-0 bg-white rounded-md shadow-md border border-zinc-200 -rotate-2 sm:-rotate-3 translate-x-1 translate-y-1 pointer-events-none" />
        )}
        {/* Front Polaroid frame */}
        <div
          className={`relative bg-white p-2 pb-3 sm:p-2.5 sm:pb-4 rounded-md shadow-[0_12px_28px_rgba(15,23,42,0.22)] border border-zinc-200 transition-transform duration-300 ${
            project.isMobileApp ? 'rotate-1 sm:rotate-2 hover:rotate-0' : 'rotate-0 sm:rotate-1 hover:rotate-0'
          }`}
        >
          <button
            type="button"
            onClick={() => {
              sound.paperTap();
              setZoomed(true);
            }}
            aria-label={`Zoom ${current.title}`}
            className={`relative w-full block overflow-hidden rounded-sm bg-zinc-100 cursor-zoom-in ${
              project.isMobileApp ? 'aspect-[9/16] max-h-[210px] sm:max-h-[270px] mx-auto' : 'aspect-[16/10]'
            }`}
          >
            <AnimatePresence mode="wait">
              <motion.img
                key={current.src}
                src={current.src}
                alt={current.title}
                initial={{ opacity: 0.2, scale: 0.98 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0.2 }}
                transition={{ duration: 0.18 }}
                className="w-full h-full object-cover object-top"
              />
            </AnimatePresence>
          </button>
          <div className="mt-2.5 flex items-center justify-between gap-2 px-0.5">
            <span className="font-mono text-[10px] text-zinc-600 truncate">{current.title}</span>
            {images.length > 1 && (
              <div className="flex items-center gap-1 flex-shrink-0">
                <span className="font-mono text-[10px] font-bold text-zinc-500 mr-1">
                  {idx + 1}/{images.length}
                </span>
                <button
                  type="button"
                  onClick={prev}
                  aria-label="Previous screenshot"
                  className="w-6 h-6 rounded-full border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer"
                >
                  <FaChevronLeft size={9} />
                </button>
                <button
                  type="button"
                  onClick={next}
                  aria-label="Next screenshot"
                  className="w-6 h-6 rounded-full border border-zinc-300 flex items-center justify-center text-zinc-700 hover:bg-zinc-900 hover:text-white transition-colors cursor-pointer"
                >
                  <FaChevronRight size={9} />
                </button>
              </div>
            )}
          </div>
        </div>
      </div>

      {/* Polaroid Lightbox Zoom */}
      <AnimatePresence>
        {zoomed && (
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={() => setZoomed(false)}
            className="fixed inset-0 z-[120] bg-black/80 backdrop-blur-sm flex items-center justify-center p-4 cursor-zoom-out"
          >
            <motion.div
              initial={{ scale: 0.92, opacity: 0 }}
              animate={{ scale: 1, opacity: 1 }}
              exit={{ scale: 0.94, opacity: 0 }}
              onClick={(e) => e.stopPropagation()}
              className="bg-white p-3 pb-4 rounded-md shadow-2xl max-w-4xl w-full max-h-[88vh] flex flex-col gap-2 cursor-default"
            >
              <img
                src={current.src}
                alt={current.title}
                className="w-full max-h-[76vh] object-contain rounded-sm bg-zinc-100"
              />
              <div className="flex items-center justify-between text-xs font-mono text-zinc-700 px-1">
                <span className="font-bold truncate">{current.title}</span>
                <button
                  type="button"
                  onClick={() => setZoomed(false)}
                  className="px-2.5 py-1 rounded bg-zinc-900 text-white text-[10px] font-bold uppercase cursor-pointer"
                >
                  Close
                </button>
              </div>
            </motion.div>
          </motion.div>
        )}
      </AnimatePresence>
    </div>
  );
}

export default function PaperfolioView({ onSwitchToModern }) {
  // Card order: 0=Cover, 1=About, 2=Project Index, 3..3+n-1=Projects, next=Skills, next=Awards, last=Contact
  const cards = useMemo(() => {
    const list = [
      { id: 'cover', section: 'cover', bg: '#f7f2e7', lineColor: 'rgba(59,130,246,0.16)' },
      { id: 'about', section: 'about', bg: '#fce17a', lineColor: 'rgba(180,120,0,0.15)' },
      { id: 'project-index', section: 'projects', bg: '#f4b6c8', lineColor: 'rgba(150,40,80,0.12)' },
    ];
    PROJECTS.forEach((project, idx) => {
      list.push({
        id: `project-${project.id}`,
        section: 'projects',
        project,
        projectIndex: idx + 1,
        bg: idx % 2 === 0 ? '#cfe4fa' : '#f7f2e7',
        lineColor: 'rgba(30,64,175,0.13)',
      });
    });
    list.push({ id: 'skills', section: 'skills', bg: '#c8def6', lineColor: 'rgba(30,64,175,0.12)' });
    list.push({ id: 'achievements', section: 'achievements', bg: '#f8d2df', lineColor: 'rgba(150,40,80,0.12)' });
    list.push({ id: 'contact', section: 'contact', bg: '#f7f2e7', lineColor: 'rgba(59,130,246,0.14)' });
    return list;
  }, []);

  const [currentIdx, setCurrentIdx] = useState(0);
  const [direction, setDirection] = useState(1);
  const [soundOn, setSoundOn] = useState(sound.enabled);
  const total = cards.length;
  const activeCard = cards[currentIdx];

  const goTo = useCallback(
    (next) => {
      const clamped = Math.max(0, Math.min(total - 1, next));
      if (clamped === currentIdx) return;
      const dir = clamped > currentIdx ? 1 : -1;
      sound.paperFlip(dir);
      setDirection(dir);
      setCurrentIdx(clamped);
    },
    [currentIdx, total]
  );

  const toggleSound = () => {
    const nextState = sound.toggle();
    setSoundOn(nextState);
    if (nextState) sound.paperFlip(1);
  };

  const handleCardDragEnd = (_, info) => {
    if (info.offset.x < -75 || info.velocity.x < -420) {
      goTo(currentIdx + 1);
    } else if (info.offset.x > 75 || info.velocity.x > 420) {
      goTo(currentIdx - 1);
    }
  };

  const wheelLockRef = useMemo(() => ({ until: 0 }), []);
  const twoFingerStartRef = useMemo(() => ({ x: null }), []);

  useEffect(() => {
    const onKey = (e) => {
      if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
      if (e.key === 'ArrowRight' || e.key === 'ArrowDown') goTo(currentIdx + 1);
      if (e.key === 'ArrowLeft' || e.key === 'ArrowUp') goTo(currentIdx - 1);
    };

    // Trackpad two-finger swipe (horizontal deltaX or vertical deltaY)
    const onWheel = (e) => {
      if (e.target.closest('[role="dialog"]')) return;
      const absX = Math.abs(e.deltaX);
      const absY = Math.abs(e.deltaY);
      const isHorizontal = absX >= absY && absX >= 22;
      const isVertical = absY > absX && absY >= 28;
      if (!isHorizontal && !isVertical) return;

      // Prevent browser back/forward gesture on horizontal trackpad swipe
      if (isHorizontal) e.preventDefault();

      const now = Date.now();
      if (now < wheelLockRef.until) return;
      wheelLockRef.until = now + 420;

      const delta = isHorizontal ? e.deltaX : e.deltaY;
      goTo(delta > 0 ? currentIdx + 1 : currentIdx - 1);
    };

    // Touchscreen two-finger swipe left/right
    const onTouchStart = (e) => {
      if (e.touches.length === 2) {
        twoFingerStartRef.x = (e.touches[0].clientX + e.touches[1].clientX) / 2;
      } else {
        twoFingerStartRef.x = null;
      }
    };
    const onTouchEnd = (e) => {
      if (twoFingerStartRef.x === null || e.changedTouches.length === 0) return;
      const endX = e.changedTouches[0].clientX;
      const diff = endX - twoFingerStartRef.x;
      twoFingerStartRef.x = null;
      if (Math.abs(diff) > 55) {
        goTo(diff < 0 ? currentIdx + 1 : currentIdx - 1);
      }
    };

    window.addEventListener('keydown', onKey);
    window.addEventListener('wheel', onWheel, { passive: false });
    window.addEventListener('touchstart', onTouchStart, { passive: true });
    window.addEventListener('touchend', onTouchEnd, { passive: true });
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('wheel', onWheel);
      window.removeEventListener('touchstart', onTouchStart);
      window.removeEventListener('touchend', onTouchEnd);
    };
  }, [currentIdx, goTo, wheelLockRef, twoFingerStartRef]);

  return (
    <div
      className="min-h-[100dvh] w-full relative overflow-x-hidden flex flex-col items-center justify-start lg:justify-center px-3 sm:px-6 pt-4 sm:pt-12 pb-28 sm:pb-24 text-[#1b2232]"
      style={{
        backgroundColor: '#2952ad',
        backgroundImage:
          'radial-gradient(ellipse at 25% 18%, rgba(255,255,255,0.16), transparent 55%), radial-gradient(ellipse at 85% 88%, rgba(5,12,35,0.42), transparent 52%), linear-gradient(rgba(255,255,255,0.085) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.085) 1px, transparent 1px), linear-gradient(rgba(255,255,255,0.16) 1px, transparent 1px), linear-gradient(90deg, rgba(255,255,255,0.16) 1px, transparent 1px)',
        backgroundSize: '100% 100%, 100% 100%, 24px 24px, 24px 24px, 120px 120px, 120px 120px',
      }}
    >
      {/* Mobile / Tablet Sticky Tab Strip */}
      <div className="lg:hidden w-full flex items-center gap-1.5 overflow-x-auto pb-2 mb-7 px-0.5 [scrollbar-width:none] [&::-webkit-scrollbar]:hidden">
        <button
          type="button"
          onClick={() => goTo(0)}
          className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold shadow cursor-pointer flex-shrink-0 ${
            currentIdx === 0 ? 'bg-[#1b2232] text-white' : 'bg-[#f7f2e7] text-[#1b2232]'
          }`}
        >
          Cover
        </button>
        {STICKY_TABS.map((tab) => {
          const active = activeCard.section === tab.id;
          return (
            <button
              key={tab.id}
              type="button"
              onClick={() => goTo(tab.target)}
              style={{ backgroundColor: tab.bg }}
              className={`px-3 py-1.5 rounded-md text-xs font-mono font-bold text-[#1e1b18] shadow cursor-pointer flex-shrink-0 transition-transform ${
                active ? 'ring-2 ring-white -translate-y-0.5' : 'opacity-85'
              }`}
            >
              {tab.label}
            </button>
          );
        })}
      </div>

      {/* Main Stacked Deck Container with real 3D perspective */}
      <div className="relative w-full max-w-[960px] mx-auto" style={{ perspective: '1400px' }}>
        {/* Tight physical deck thickness: real fan of colored paper edges */}
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-0 rounded-[4px] pointer-events-none"
          style={{
            transform: 'translate(-14px, 16px) rotate(-0.8deg)',
            background: '#b8d8f8',
            boxShadow:
              '2px -2px 0 #f4b6c8, 4px -4px 0 #fce17a, 6px -6px 0 #f7f2e7, 8px -8px 0 #c6f1d6, 10px -10px 0 #b8d8f8, 12px -12px 0 #f4b6c8, 0 32px 60px rgba(5,12,35,0.55)',
          }}
        />
        <div
          aria-hidden="true"
          className="hidden sm:block absolute inset-0 rounded-[4px] bg-[#fce17a] shadow-md -translate-x-1 translate-y-1.5 rotate-[0.25deg] pointer-events-none"
        />

        {/* Desktop Right-Edge Sticky Index Tabs */}
        <nav
          aria-label="Paperfolio sections"
          className="hidden lg:flex flex-col gap-2.5 absolute -right-[108px] top-10 z-30 w-[114px]"
        >
          {STICKY_TABS.map((tab) => {
            const active = activeCard.section === tab.id;
            return (
              <button
                key={tab.id}
                type="button"
                onClick={() => goTo(tab.target)}
                style={{
                  backgroundColor: tab.bg,
                  transform: `rotate(${tab.rotate}) ${active ? 'translateX(8px)' : 'translateX(0px)'}`,
                }}
                className={`text-left pl-4 pr-3 py-2 rounded-r-md font-serif italic text-[15px] font-bold text-[#1e1b18] shadow-[4px_6px_14px_rgba(0,0,0,0.28)] border border-black/10 transition-all duration-200 hover:translate-x-2 cursor-pointer ${
                  active ? 'ring-2 ring-white/90' : 'opacity-95'
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </nav>

        {/* Silver Paperclip */}
        <Paperclip />

        {/* Active Flippable Index Card (Drag left/right to flip!) */}
        <AnimatePresence mode="wait" initial={false}>
          <motion.section
            key={activeCard.id}
            drag="x"
            dragDirectionLock
            dragConstraints={{ left: 0, right: 0 }}
            dragElastic={0.14}
            onDragEnd={handleCardDragEnd}
            initial={{
              opacity: 0,
              x: direction >= 0 ? 84 : -84,
              rotateZ: direction >= 0 ? 2.6 : -2.6,
              rotateY: direction >= 0 ? -10 : 10,
            }}
            animate={{ opacity: 1, x: 0, rotateZ: 0, rotateY: 0 }}
            exit={{
              opacity: 0,
              x: direction >= 0 ? -108 : 108,
              rotateZ: direction >= 0 ? -4.5 : 4.5,
              rotateY: direction >= 0 ? 14 : -14,
            }}
            transition={{ duration: 0.36, ease: [0.22, 1, 0.36, 1] }}
            className="relative z-20 rounded-[4px] min-h-[430px] sm:min-h-[520px] p-4 pt-9 sm:p-10 md:p-12 shadow-[0_28px_60px_rgba(10,20,50,0.45),inset_0_1px_0_rgba(255,255,255,0.65)] border border-black/10 flex flex-col justify-between overflow-hidden cursor-grab active:cursor-grabbing"
            style={{
              backgroundColor: activeCard.bg,
              backgroundImage: `repeating-linear-gradient(to bottom, transparent, transparent 29px, ${activeCard.lineColor} 30px)`,
              backgroundPosition: '0 46px',
              transformStyle: 'preserve-3d',
            }}
          >
            {/* Classic red notebook vertical margin line */}
            <span
              aria-hidden="true"
              className="pointer-events-none hidden sm:block absolute inset-y-0 left-9 w-px bg-rose-500/20 z-0"
            />
            {/* Subtle corner dog-ear fold shadow at bottom-right */}
            <span
              aria-hidden="true"
              style={{
                background:
                  'linear-gradient(135deg, rgba(255,255,255,0.65) 0%, rgba(0,0,0,0.12) 100%)',
              }}
              className="pointer-events-none absolute bottom-0 right-0 w-7 h-7 [clip-path:polygon(100%_0,0_100%,100%_100%)] opacity-60 z-10"
            />
            {/* Subtle page-edge sheen highlight */}
            <span
              aria-hidden="true"
              className="pointer-events-none absolute inset-y-0 right-0 w-8 bg-gradient-to-l from-black/[0.045] to-transparent z-0"
            />
            {/* Subtle real paper fiber grain overlay */}
            <svg
              aria-hidden="true"
              className="pointer-events-none absolute inset-0 w-full h-full opacity-[0.06] mix-blend-multiply z-0"
            >
              <filter id="paperGrain">
                <feTurbulence type="fractalNoise" baseFrequency="0.85" numOctaves="3" stitchTiles="stitch" />
                <feColorMatrix type="saturate" values="0" />
              </filter>
              <rect width="100%" height="100%" filter="url(#paperGrain)" />
            </svg>
            {/* Card Top Bar */}
            <div className="relative z-10 flex items-center justify-between gap-2 mb-4 sm:mb-6">
              <div className="font-mono text-[9px] sm:text-[11px] uppercase tracking-[0.12em] sm:tracking-[0.14em] text-[#1b2232]/70 font-bold truncate max-w-[46%] sm:max-w-none">
                {activeCard.id === 'cover'
                  ? '[ SRIKALAHASTI, IN ]'
                  : activeCard.project
                    ? `${String(activeCard.projectIndex).padStart(2, '0')}/${String(PROJECTS.length).padStart(2, '0')} · ${activeCard.project.categories[0]}`
                    : `[ ${activeCard.section.toUpperCase()} ]`}
              </div>

              <div className="flex items-center gap-1.5 sm:gap-2 flex-shrink-0">
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    onSwitchToModern();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-[3px] border border-[#1b2232]/30 bg-white/80 hover:bg-white text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider text-[#1b2232] transition-colors cursor-pointer"
                >
                  <FaLayerGroup size={9} />
                  <span>Modern</span>
                </button>
                <button
                  type="button"
                  onClick={() => {
                    sound.click();
                    window.__openContactModal?.();
                  }}
                  className="inline-flex items-center gap-1 px-2.5 sm:px-3 py-1 rounded-[3px] bg-[#1b2232] text-[#f7f2e7] hover:bg-[#E67E22] text-[9px] sm:text-[10px] font-mono font-bold uppercase tracking-wider transition-colors cursor-pointer"
                >
                  <span>Email →</span>
                </button>
              </div>
            </div>

            {/* ── Card Content Switch ── */}
            <div className="flex-1 flex flex-col justify-center">
              {/* COVER CARD */}
              {activeCard.id === 'cover' && (
                <div className="flex flex-col items-center text-center py-6 sm:py-10 space-y-6 relative">
                  <div className="relative inline-block">
                    <h1
                      className="text-5xl sm:text-7xl md:text-8xl font-bold tracking-tight text-[#142552] leading-[0.95]"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                    >
                      Kami
                      <br />
                      Likhith
                    </h1>
                    <span className="absolute -top-2 -right-7 sm:-right-10 text-4xl sm:text-6xl font-black text-[#e65120] select-none">
                      *
                    </span>
                  </div>

                  <div className="flex items-center gap-4 text-[11px] font-mono font-bold uppercase tracking-[0.2em] text-[#1b2232]/80">
                    <span className="w-8 sm:w-12 h-px bg-[#1b2232]/40" />
                    <span>Mobile · AI · Full-Stack</span>
                    <span className="w-8 sm:w-12 h-px bg-[#1b2232]/40" />
                  </div>

                  <p className="text-xs sm:text-sm font-mono text-[#1b2232]/75 max-w-md">
                    Creator of AuraMusic (v3.5.0, 150+ downloads), SV Care Diagnostics & CampusIQ.
                  </p>

                  {/* Circular Rubber Stamp */}
                  <div className="hidden sm:flex absolute bottom-0 left-2 w-24 h-24 rounded-full border-2 border-dashed border-[#1e3a8a]/70 text-[#1e3a8a] items-center justify-center text-center rotate-[-12deg] opacity-80 select-none pointer-events-none">
                    <span className="font-mono text-[9px] font-bold uppercase leading-tight tracking-wider">
                      ★ NBKRIST ★
                      <br />
                      K. LIKHITH
                      <br />
                      DEV · 2026
                    </span>
                  </div>

                  <button
                    type="button"
                    onClick={() => goTo(1)}
                    className="mt-2 inline-flex items-center gap-2 font-mono text-xs font-bold uppercase tracking-widest text-[#1b2232] hover:text-[#e65120] transition-colors cursor-pointer"
                  >
                    <span>Flip to explore</span>
                    <FaChevronRight size={10} />
                  </button>
                </div>
              )}

              {/* ABOUT CARD */}
              {activeCard.id === 'about' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-7 md:gap-10 items-center py-2">
                  {/* Left: Taped Polaroid Portrait + Social Stickers */}
                  <div className="md:col-span-5 flex flex-col items-center gap-4">
                    <div className="relative bg-white p-2.5 pb-4 rounded-[3px] shadow-[0_14px_30px_rgba(0,0,0,0.22)] border border-black/10 -rotate-2 hover:rotate-0 transition-transform w-full max-w-[210px] sm:max-w-[235px]">
                      <WashiTape className="absolute -top-2.5 left-1/2 -translate-x-1/2 rotate-2 z-10" />
                      <div className="aspect-[4/4.4] w-full overflow-hidden rounded-[2px] bg-zinc-200">
                        <img
                          src="/likhith.webp"
                          onError={(e) => {
                            e.currentTarget.src = '/likhith.jpg';
                          }}
                          alt="Kami Likhith"
                          className="w-full h-full object-cover object-top"
                        />
                      </div>
                      <div className="mt-2.5 text-center font-mono text-[10px] font-bold text-[#1b2232]/80 tracking-wide">
                        Kami Likhith · IN
                      </div>
                    </div>

                    <div className="flex items-center justify-center flex-wrap gap-2">
                      <a
                        href="https://github.com/likhith3035"
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 bg-[#14171f] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded-[2px] shadow hover:bg-[#e65120] transition-colors"
                      >
                        GitHub ↗
                      </a>
                      <a
                        href="https://linkedin.com/in/likhith-kami"
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 bg-[#0a66c2] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded-[2px] shadow hover:bg-[#14171f] transition-colors"
                      >
                        LinkedIn ↗
                      </a>
                      <a
                        href="https://www.instagram.com/lucky__likhith/"
                        target="_blank"
                        rel="noreferrer"
                        className="px-3 py-1 bg-gradient-to-r from-[#f09433] via-[#dc2743] to-[#bc1888] text-white font-mono text-[10px] font-bold uppercase tracking-wider rounded-[2px] shadow hover:opacity-90 transition-opacity"
                      >
                        Instagram ↗
                      </a>
                    </div>
                  </div>

                  {/* Right: Clean Editorial Story + Mini Stat Stamps */}
                  <div className="md:col-span-7 space-y-5">
                    <div className="space-y-1.5">
                      <h2
                        className="text-4xl sm:text-5xl font-bold text-[#142552] leading-none"
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                      >
                        About me <span className="text-[#e65120]">*</span>
                      </h2>
                      <p className="text-xs sm:text-sm font-medium text-[#1b2232]/90 leading-relaxed pt-1">
                        I&apos;m <span className="font-bold text-[#142552]">Kami Likhith</span>, a
                        B.Tech AI &amp; Data Science student at NBKRIST who ships real software —
                        from multiplatform Android apps to production web platforms and AI tools.
                      </p>
                    </div>

                    {/* 3 Crisp Stat Stamps */}
                    <div className="grid grid-cols-3 gap-2 border-y border-dashed border-[#1b2232]/25 py-3 font-mono">
                      <div>
                        <div className="text-sm sm:text-base font-black text-[#142552]">2023–27</div>
                        <div className="text-[9px] uppercase tracking-wider text-[#1b2232]/65 font-bold">
                          B.Tech AI&amp;DS
                        </div>
                      </div>
                      <div>
                        <div className="text-sm sm:text-base font-black text-[#142552]">{PROJECTS.length}</div>
                        <div className="text-[9px] uppercase tracking-wider text-[#1b2232]/65 font-bold">
                          Projects
                        </div>
                      </div>
                      <div>
                        <div className="text-sm sm:text-base font-black text-[#e65120]">150+</div>
                        <div className="text-[9px] uppercase tracking-wider text-[#1b2232]/65 font-bold">
                          App Installs
                        </div>
                      </div>
                    </div>

                    {/* 3 Crisp Focus Lines */}
                    <ul className="space-y-2 text-xs sm:text-[13px] font-medium text-[#1b2232]/90">
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-[10px] font-black text-[#e65120] mt-0.5">01</span>
                        <span>Kotlin, Jetpack Compose, Media3 &amp; Go backends (AuraMusic v3.5.0).</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-[10px] font-black text-[#e65120] mt-0.5">02</span>
                        <span>React, Next.js, RAG/LangChain, Sarvam AI &amp; AES-256 security.</span>
                      </li>
                      <li className="flex items-start gap-2.5">
                        <span className="font-mono text-[10px] font-black text-[#e65120] mt-0.5">03</span>
                        <span>Based in Srikalahasti, IN · Open to internships &amp; freelance work.</span>
                      </li>
                    </ul>
                  </div>
                </div>
              )}

              {/* PROJECT INDEX CARD */}
              {activeCard.id === 'project-index' && (
                <div className="flex flex-col items-center text-center space-y-8 py-4">
                  <div className="relative inline-block">
                    <h2
                      className="text-5xl sm:text-6xl md:text-7xl font-bold text-[#142552] leading-none"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                    >
                      Project
                      <br />
                      index
                    </h2>
                    <span className="absolute -top-1 -right-7 text-4xl sm:text-5xl font-black text-[#e65120]">
                      *
                    </span>
                  </div>

                  {/* Dymo Label-Maker Project Buttons */}
                  <div className="flex flex-wrap justify-center gap-2.5 max-w-2xl">
                    {PROJECTS.map((proj, i) => (
                      <button
                        key={proj.id}
                        type="button"
                        onClick={() => goTo(3 + i)}
                        className="px-3.5 py-2 bg-[#14171f] text-white font-mono text-[11px] font-bold uppercase tracking-wider rounded-[2px] shadow-[0_4px_10px_rgba(0,0,0,0.25)] hover:bg-[#e65120] hover:-translate-y-0.5 transition-all cursor-pointer"
                        style={{ transform: `rotate(${i % 2 === 0 ? -1 : 1}deg)` }}
                      >
                        {String(i + 1).padStart(2, '0')}. {proj.title}
                      </button>
                    ))}
                  </div>
                  <p className="font-mono text-[11px] text-[#1b2232]/70 uppercase tracking-wider">
                    Tap any label to jump straight to that project card
                  </p>
                </div>
              )}

              {/* INDIVIDUAL PROJECT CARD */}
              {activeCard.project && (
                <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 items-center py-2">
                  <div className="lg:col-span-6 space-y-4">
                    <h2
                      className="text-3xl sm:text-5xl font-bold text-[#142552] tracking-tight leading-tight"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                    >
                      {activeCard.project.title}
                    </h2>
                    {/* Ink Stamp */}
                    <span className="inline-block px-2.5 py-0.5 rounded-sm border-2 border-dashed border-[#c2410c]/75 text-[#c2410c] font-mono text-[10px] font-black uppercase tracking-widest -rotate-2 select-none">
                      {activeCard.project.liveLink ? '✓ LIVE DEPLOYED' : '★ OPEN SOURCE'}
                    </span>
                    <p className="text-xs sm:text-sm text-[#1b2232]/85 leading-relaxed font-medium">
                      {activeCard.project.shortDesc}
                    </p>
                    <p className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#142552]/70">
                      {activeCard.project.stack?.slice(0, 5).join(' · ')}
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      {activeCard.project.liveLink && (
                        <a
                          href={activeCard.project.liveLink}
                          target="_blank"
                          rel="noreferrer"
                          className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#e65120] text-white font-mono text-[11px] font-bold uppercase tracking-wider rounded-[2px] shadow hover:bg-[#142552] transition-colors"
                        >
                          <span>Live Demo</span>
                          <FaExternalLinkAlt size={9} />
                        </a>
                      )}
                      <a
                        href={activeCard.project.link}
                        target="_blank"
                        rel="noreferrer"
                        className="inline-flex items-center gap-1.5 px-4 py-2 bg-[#14171f] text-white font-mono text-[11px] font-bold uppercase tracking-wider rounded-[2px] shadow hover:bg-[#142552] transition-colors"
                      >
                        <FaGithub size={12} />
                        <span>View on GitHub</span>
                      </a>
                    </div>
                  </div>
                  <div className="lg:col-span-6">
                    <PolaroidStack project={activeCard.project} />
                  </div>
                </div>
              )}

              {/* SKILLS — VINTAGE RECEIPT CARD */}
              {activeCard.id === 'skills' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center py-2">
                  <div className="md:col-span-5 text-center md:text-left space-y-2">
                    <span className="text-4xl font-black text-[#e65120]">*</span>
                    <h2
                      className="text-5xl sm:text-6xl font-bold text-[#142552]"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                    >
                      Skills
                    </h2>
                    <p className="font-mono text-xs text-[#1b2232]/70">
                      Everything I ship with daily.
                    </p>
                  </div>

                  {/* Thermal Receipt with Torn Zigzag Bottom Edge */}
                  <div
                    className="md:col-span-7 bg-[#fffef9] text-[#14171f] p-5 sm:p-6 pb-8 shadow-[0_14px_30px_rgba(0,0,0,0.22)] border-x border-t border-zinc-300 font-mono rotate-[0.8deg] max-w-lg mx-auto w-full"
                    style={{
                      clipPath:
                        'polygon(0 0, 100% 0, 100% 96%, 96% 100%, 92% 96%, 88% 100%, 84% 96%, 80% 100%, 76% 96%, 72% 100%, 68% 96%, 64% 100%, 60% 96%, 56% 100%, 52% 96%, 48% 100%, 44% 96%, 40% 100%, 36% 96%, 32% 100%, 28% 96%, 24% 100%, 20% 96%, 16% 100%, 12% 96%, 8% 100%, 4% 96%, 0 100%)',
                    }}
                  >
                    <div className="text-center border-b border-dashed border-zinc-400 pb-3 mb-3">
                      <div className="text-sm font-black tracking-[0.2em]">SKILL MARKET</div>
                      <div className="text-[10px] text-zinc-500 mt-0.5">Paid in coffee and commits.</div>
                    </div>
                    <div className="space-y-2.5 text-[11px]">
                      {RECEIPT_ROWS.map((row) => (
                        <div key={row.label} className="grid grid-cols-12 gap-2 items-baseline">
                          <span className="col-span-4 font-bold text-zinc-600">{row.label}</span>
                          <span className="col-span-8 text-right font-semibold leading-snug">
                            {row.value}
                          </span>
                        </div>
                      ))}
                    </div>
                    {/* Barcode */}
                    <div className="border-t border-dashed border-zinc-400 mt-4 pt-3 flex flex-col items-center">
                      <div className="flex items-stretch gap-[2px] h-9">
                        {BARCODE_WIDTHS.map((w, i) => (
                          <span
                            key={i}
                            style={{ width: `${w}px` }}
                            className="bg-[#14171f] block"
                          />
                        ))}
                      </div>
                      <span className="text-[9px] text-zinc-500 tracking-[0.25em] mt-1">
                        LIKHITH-2026-DEV
                      </span>
                    </div>
                  </div>
                </div>
              )}

              {/* ACHIEVEMENTS & EXPERIENCE CARD */}
              {activeCard.id === 'achievements' && (
                <div className="space-y-5 py-2">
                  <h2
                    className="text-4xl sm:text-5xl font-bold text-[#142552]"
                    style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                  >
                    Achievements
                  </h2>
                  <div className="divide-y divide-[#1b2232]/20">
                    <div className="py-3">
                      <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#e65120]">
                        Jun – Jul 2025 · On-Site Internship
                      </div>
                      <div className="text-base sm:text-lg font-bold text-[#142552]">
                        {SUPRAJA_CREDENTIAL.title}
                      </div>
                      <p className="text-xs text-[#1b2232]/80 mt-0.5">{SUPRAJA_CREDENTIAL.desc}</p>
                    </div>
                    {ACHIEVEMENTS.map((a) => (
                      <div key={a.id} className="py-3">
                        <div className="font-mono text-[10px] uppercase tracking-wider font-bold text-[#142552]/70">
                          {a.year} · {a.standing}
                        </div>
                        <div className="text-base sm:text-lg font-bold text-[#142552]">{a.title}</div>
                        <p className="text-xs text-[#1b2232]/80 mt-0.5">{a.desc}</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* CONTACT CARD */}
              {activeCard.id === 'contact' && (
                <div className="grid grid-cols-1 md:grid-cols-12 gap-8 items-center py-4">
                  <div className="md:col-span-6 space-y-4">
                    <h2
                      className="text-5xl sm:text-6xl font-bold text-[#142552] leading-none"
                      style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                    >
                      Let&apos;s talk <span className="text-[#e65120]">*</span>
                    </h2>
                    <p className="text-xs sm:text-sm text-[#1b2232]/80 max-w-sm">
                      Open to internships, freelance projects, and full-time software engineering
                      roles.
                    </p>
                    <div className="flex flex-wrap gap-2.5 pt-2">
                      <button
                        type="button"
                        onClick={() => {
                          sound.click();
                          window.__openResumeModal?.();
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-[#14171f] text-white font-mono text-xs font-bold uppercase tracking-wider rounded-[3px] shadow hover:bg-[#e65120] transition-colors cursor-pointer"
                      >
                        <FaDownload size={11} />
                        <span>Download Résumé</span>
                      </button>
                      <button
                        type="button"
                        onClick={() => {
                          sound.click();
                          window.__openContactModal?.();
                        }}
                        className="inline-flex items-center gap-2 px-4 py-2.5 bg-white border border-[#14171f] text-[#14171f] font-mono text-xs font-bold uppercase tracking-wider rounded-[3px] shadow hover:bg-[#fce17a] transition-colors cursor-pointer"
                      >
                        <FaEnvelope size={11} />
                        <span>Send Message</span>
                      </button>
                    </div>
                  </div>

                  {/* Tilted Yellow Sticky Note */}
                  <div className="md:col-span-6 flex justify-center">
                    <div className="relative w-full max-w-[300px] bg-[#fde047] p-6 shadow-[0_18px_36px_rgba(0,0,0,0.22)] rotate-[3deg] hover:rotate-0 transition-transform border border-amber-400/50 space-y-4">
                      <WashiTape className="absolute -top-2.5 left-1/2 -translate-x-1/2 rotate-2 z-10" />
                      <h3
                        className="text-2xl font-bold text-[#142552]"
                        style={{ fontFamily: 'Georgia, "Times New Roman", serif', fontStyle: 'italic' }}
                      >
                        Contact me
                      </h3>
                      <div className="space-y-3 text-xs font-mono text-[#14171f]">
                        <a
                          href="mailto:kamilikhith@gmail.com"
                          className="block border-b border-black/15 pb-1.5 hover:text-[#e65120]"
                        >
                          <div className="text-[9px] uppercase opacity-60">Email</div>
                          <div className="font-bold">kamilikhith@gmail.com</div>
                        </a>
                        <a
                          href="tel:+918885426155"
                          className="block border-b border-black/15 pb-1.5 hover:text-[#e65120]"
                        >
                          <div className="text-[9px] uppercase opacity-60">Phone</div>
                          <div className="font-bold">+91 88854 26155</div>
                        </a>
                        <a
                          href="https://github.com/likhith3035"
                          target="_blank"
                          rel="noreferrer"
                          className="block border-b border-black/15 pb-1.5 hover:text-[#e65120]"
                        >
                          <div className="text-[9px] uppercase opacity-60">GitHub</div>
                          <div className="font-bold">github.com/likhith3035</div>
                        </a>
                        <a
                          href="https://linkedin.com/in/likhith-kami"
                          target="_blank"
                          rel="noreferrer"
                          className="block border-b border-black/15 pb-1.5 hover:text-[#e65120]"
                        >
                          <div className="text-[9px] uppercase opacity-60">LinkedIn</div>
                          <div className="font-bold">linkedin.com/in/likhith-kami</div>
                        </a>
                        <a
                          href="https://www.instagram.com/lucky__likhith/"
                          target="_blank"
                          rel="noreferrer"
                          className="block hover:text-[#e65120]"
                        >
                          <div className="text-[9px] uppercase opacity-60">Instagram</div>
                          <div className="font-bold">@lucky__likhith</div>
                        </a>
                      </div>
                    </div>
                  </div>
                </div>
              )}
            </div>

            {/* Card Bottom Navigation */}
            <div className="flex items-center justify-between pt-5 mt-4 border-t border-black/10">
              <button
                type="button"
                onClick={() => goTo(currentIdx - 1)}
                disabled={currentIdx === 0}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#1b2232] disabled:opacity-30 hover:text-[#e65120] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <FaChevronLeft size={10} />
                <span>Prev</span>
              </button>

              <span className="font-mono text-[11px] font-bold text-[#1b2232]/65">
                {String(currentIdx + 1).padStart(2, '0')} / {String(total).padStart(2, '0')}
              </span>

              <button
                type="button"
                onClick={() => goTo(currentIdx + 1)}
                disabled={currentIdx === total - 1}
                className="inline-flex items-center gap-1.5 font-mono text-xs font-bold uppercase tracking-wider text-[#1b2232] disabled:opacity-30 hover:text-[#e65120] transition-colors cursor-pointer disabled:cursor-not-allowed"
              >
                <span>Next</span>
                <FaChevronRight size={10} />
              </button>
            </div>
          </motion.section>
        </AnimatePresence>
      </div>

      {/* Bottom Slim Progress Scrubber + Sound Toggle (Left-shifted on mobile to clear ChatBot FAB) */}
      <div className="fixed bottom-4 left-3 sm:left-1/2 sm:-translate-x-1/2 z-40 flex items-center gap-2.5 sm:gap-3 px-3 sm:px-4 py-2 rounded-full bg-[#142552]/85 backdrop-blur-md border border-white/15 shadow-lg">
        <button
          type="button"
          onClick={toggleSound}
          aria-label={soundOn ? 'Mute paper sounds' : 'Unmute paper sounds'}
          title={soundOn ? 'Paper sound ON' : 'Paper sound OFF'}
          className="text-white/85 hover:text-[#fde047] transition-colors cursor-pointer"
        >
          {soundOn ? <FaVolumeUp size={12} /> : <FaVolumeMute size={12} />}
        </button>
        <span className="w-px h-3.5 bg-white/20" aria-hidden="true" />
        <span className="font-mono text-[10px] font-bold text-white/85">
          {String(currentIdx + 1).padStart(2, '0')}
        </span>
        <input
          type="range"
          min={0}
          max={total - 1}
          value={currentIdx}
          onChange={(e) => goTo(Number(e.target.value))}
          aria-label="Jump to portfolio card"
          className="w-24 sm:w-52 accent-[#f7f2e7] cursor-pointer"
        />
        <span className="font-mono text-[10px] font-bold text-white/85">
          {String(total).padStart(2, '0')}
        </span>
      </div>
    </div>
  );
}
