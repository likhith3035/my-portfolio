import { previewProps } from '../utils/previews';
import { FiArrowRight, FiArrowLeft, FiArrowUpRight } from 'react-icons/fi';
import { PROJECTS } from '../data/projects';
import { sound } from '../utils/sound';
import { useState, useEffect, useRef, useImperativeHandle } from 'react';
import { motion, AnimatePresence, useReducedMotion, useScroll, useTransform } from 'framer-motion';
import {
  FaDownload,
  FaFire,
  FaGraduationCap,
  FaMapMarkerAlt,
  FaClock,
  FaSun,
  FaMoon,
  FaCheck,
  FaCube,
} from 'react-icons/fa';
import GlintCard from './GlintCard';
import { EDUCATION } from '../data/education';

const showcases = [
  ['auramusic', 'Android, desktop & TV'],
  ['owndocs', 'Offline document studio'],
  ['svcare', 'Clinical lab booking'],
  ['studenthub', 'Campus platform'],
  ['campusiq', 'Student analytics'],
].map(([id, caption]) => ({ ...PROJECTS.find(project => project.id === id), caption }));

function Showcase() {
  const [index, setIndex] = useState(0);
  const project = showcases[index];
  const step = delta => {
    sound.click();
    setIndex(i => (i + delta + showcases.length) % showcases.length);
  };

  return (
    <aside className="showcase" aria-label="Featured product previews">
      <a className="showcase-art" href={project.liveLink} target="_blank" rel="noreferrer"
        aria-label={'Open ' + project.title + ' website'}>
        <div key={project.id} className="showcase-images">
          {project.id === 'auramusic' || project.id === 'owndocs' ? (
            <>
              <img loading="lazy" decoding="async" className="device rear" {...previewProps(project.screenshots[0].src, '(max-width: 760px) 90vw, 450px')} src={project.screenshots[0].src} alt={project.id === 'owndocs' ? 'OwnDocs home dashboard' : 'AuraMusic library'} />
              <img loading="lazy" decoding="async" className="device front" {...previewProps(project.screenshots[project.id === 'owndocs' ? 2 : 1].src, '(max-width: 760px) 90vw, 450px')} src={project.screenshots[project.id === 'owndocs' ? 2 : 1].src} alt={project.id === 'owndocs' ? 'OwnDocs passport photo sheet' : 'AuraMusic playback screen'} />
            </>
          ) : (
            <img loading="lazy" decoding="async" className="showcase-web" {...previewProps(project.coverImage, '(max-width: 760px) 90vw, 450px')} src={project.coverImage} alt={project.title} />
          )}
        </div>
      </a>
      <div className="showcase-controls">
        <button aria-label="Previous product" onClick={() => step(-1)}><FiArrowLeft /></button>
        <div aria-live="polite">
          <a href={project.liveLink} target="_blank" rel="noreferrer">{project.title} <FiArrowUpRight /></a>
          <p>{project.caption}</p>
        </div>
        <button aria-label="Next product" onClick={() => step(1)}><FiArrowRight /></button>
      </div>
    </aside>
  );
}


const INTERACTIVE_TECH = [
  { name: 'Kotlin', color: '#A855F7' },
  { name: 'Go', color: '#38BDF8' },
  { name: 'React', color: '#61DBFB' },
  { name: 'Python', color: '#38BDF8' },
  { name: 'LangChain', color: '#A855F7' },
  { name: 'FastAPI', color: '#10B981' },
  { name: 'Supabase', color: '#3ECF8E' },
  { name: 'Firebase', color: '#FFA000' },
  { name: 'Tailwind CSS', color: '#38BDF8' },
  { name: 'Metasploit', color: '#EF4444' },
  { name: 'Vite', color: '#BD34FE' },
  { name: 'Docker', color: '#2496ED' },
  { name: 'PostgreSQL', color: '#336791' },
  { name: 'Framer Motion', color: '#F43F5E' },
];

const CURRENTLY_LEARNING = [
  'LangGraph & Multi-Agent RAG',
  'Next.js 15 App Router',
  'Distributed Systems & Backend Scaling',
  'Vector DBs (Pinecone / Chroma)',
  'Rust Systems Programming',
];

function SignedName() {
  const name = useRef(null);
  const reducedMotion = useReducedMotion();
  const { scrollYProgress } = useScroll({ target: name, offset: ['start 98%', 'start 67%'] });
  // Slow briefly as the pen changes direction for the return stroke.
  const offset = useTransform(scrollYProgress, [0, 0.6, 0.72, 1], [1, 0.39, 0.32, 0]);
  return (
    <strong ref={name} className="ink-name">
      Kami Likhith
      <motion.svg aria-hidden="true" style={{ '--pen-offset': reducedMotion ? 0 : offset }} viewBox="0 0 148 13" preserveAspectRatio="none">
        <path pathLength="1"
          d="M2 8.8 C23 4 52 3.4 73 3.2 S123 1.4 145 4.8 C143 5.7 128 5.5 113 6.1 Q72 7 35 11" />
      </motion.svg>
    </strong>
  );
}

export default function About({ ref }) {
  const [openEdu, setOpenEdu] = useState(0);
  useImperativeHandle(ref, () => ({
    revealEducation(index) {
      setOpenEdu(index);
      requestAnimationFrame(() => document.getElementById('education-' + index)?.scrollIntoView({ block: 'center' }));
    },
  }), []);
  const [learnIdx, setLearnIdx] = useState(0);
  const [copiedTech, setCopiedTech] = useState(null);
  const [istTime, setIstTime] = useState('');
  const [isDayTime, setIsDayTime] = useState(true);

  /* Live IST Clock */
  useEffect(() => {
    const updateTime = () => {
      const now = new Date();
      const options = {
        timeZone: 'Asia/Kolkata',
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit',
        hour12: true,
      };
      const timeString = new Intl.DateTimeFormat('en-US', options).format(now);
      setIstTime(timeString);

      // Check if day or night in IST
      const istHour = parseInt(
        new Intl.DateTimeFormat('en-US', {
          timeZone: 'Asia/Kolkata',
          hour: 'numeric',
          hour12: false,
        }).format(now),
        10
      );
      setIsDayTime(istHour >= 6 && istHour < 18);
    };

    updateTime();
    const interval = setInterval(updateTime, 1000);
    return () => clearInterval(interval);
  }, []);

  /* Auto-cycle "currently learning" ticker */
  useEffect(() => {
    const t = setInterval(() => setLearnIdx((i) => (i + 1) % CURRENTLY_LEARNING.length), 2600);
    return () => clearInterval(t);
  }, []);

  const handleCopyTech = (tech) => {
    navigator.clipboard.writeText(tech);
    setCopiedTech(tech);
    setTimeout(() => setCopiedTech(null), 1400);
  };

  return (
    <section
      id="about"
      className="py-20 md:py-32 bg-white dark:bg-[#0B0B0C] border-t border-zinc-100 dark:border-zinc-900 transition-colors duration-300 relative overflow-hidden"
    >
      <div className="container-md space-y-16">
        <div className="modern-story">
          <div>
            <p className="section-label">About me</p>
            <h2 className="section-heading">I love seeing people use what I build<span>.</span></h2>
            <p>I’m <SignedName />, an AI and Data Science student at NBKRIST in Andhra Pradesh. The part of building software I enjoy most is seeing an idea become part of someone’s day.</p>
            <p>That might mean two friends listening to the same song in sync on AuraMusic, or a patient booking a home visit in Telugu through SV Care. Those small moments are why I keep building.</p>
            <p>As an AI developer, I built a department assistant with Python and LangChain to help students find answers in course documents. Whether I’m building an app, a website or a browser extension, I start with the person who needs it and think about how it will work as more people use it.</p>
            <button onClick={() => window.__openContactModal?.()}>Let’s build together <FiArrowUpRight /></button>
          </div>
          <Showcase />
        </div>
        <div className="grid grid-cols-12 gap-5 md:gap-6">
          <GlintCard
            className="col-span-12 p-7 sm:p-8 border border-zinc-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121216]/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div>
              <div className="flex items-center justify-between mb-4">
                <div className="flex items-center gap-2">
                  <FaCube className="text-[var(--accent)]" size={16} />
                  <h4 className="text-base font-extrabold text-zinc-900 dark:text-white uppercase tracking-wider">
                    Technologies I use
                  </h4>
                </div>

              </div>
              <p className="text-xs text-zinc-500 dark:text-zinc-400 font-medium mb-5">
                Select a technology to copy its name.
              </p>

              {/* Interactive Floating Drag Pills */}
              <div className="flex flex-wrap gap-2">
                {INTERACTIVE_TECH.map((t) => (
                  <motion.button
                    key={t.name}
                    drag
                    dragConstraints={{ left: 0, right: 0, top: 0, bottom: 0 }}
                    dragElastic={0.4}
                    whileHover={{ scale: 1.08, y: -2 }}
                    whileTap={{ scale: 0.95 }}
                    onClick={() => handleCopyTech(t.name)}
                    className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-xs font-black transition-all cursor-grab active:cursor-grabbing border shadow-xs select-none ${
                      copiedTech === t.name
                        ? 'bg-emerald-500 text-white border-emerald-600 shadow-md'
                        : 'bg-zinc-100/90 dark:bg-zinc-900/80 border-zinc-200 dark:border-white/10 text-zinc-800 dark:text-zinc-200 hover:border-[var(--accent)] hover:text-[var(--accent)]'
                    }`}
                  >
                    {copiedTech === t.name ? (
                      <>
                        <FaCheck size={10} /> Copied!
                      </>
                    ) : (
                      <>
                        <span className="w-2 h-2 rounded-full" style={{ backgroundColor: t.color }} />
                        {t.name}
                      </>
                    )}
                  </motion.button>
                ))}
              </div>
            </div>

            {/* Resume Button */}
            <div className="pt-6 mt-6 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between gap-3">
              <span className="text-xs font-bold text-zinc-400">Education and experience</span>
              <button
                onClick={(e) => {
                  e.preventDefault();
                  window.__openResumeModal?.();
                }}
                className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-zinc-100 hover:bg-zinc-200 dark:bg-zinc-800 dark:hover:bg-zinc-700 text-zinc-900 dark:text-white text-xs font-black transition-all active:scale-[0.98] cursor-pointer"
              >
                <FaDownload size={11} /> View Resume
              </button>
            </div>
          </GlintCard>

          {/* ── Bento Tile 3: Live Learning & Equalizer Pill (Span 4) ── */}
          <GlintCard
            className="col-span-12 sm:col-span-6 lg:col-span-4 p-6 sm:p-7 border border-zinc-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121216]/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <FaFire className="text-[#E67E22]" size={15} />
                  <span className="text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                    Currently learning
                  </span>
                </div>

                {/* Animated Audio Equalizer Bars */}
                <div className="flex items-end gap-1 h-4">
                  <span className="w-1 bg-[var(--accent)] rounded-full animate-[pulse_0.8s_ease-in-out_infinite] h-3" />
                  <span className="w-1 bg-[var(--accent)] rounded-full animate-[pulse_0.5s_ease-in-out_infinite_0.2s] h-4" />
                  <span className="w-1 bg-[var(--accent)] rounded-full animate-[pulse_0.9s_ease-in-out_infinite_0.4s] h-2" />
                  <span className="w-1 bg-[var(--accent)] rounded-full animate-[pulse_0.6s_ease-in-out_infinite_0.1s] h-3.5" />
                </div>
              </div>

              <div className="h-12 flex items-center">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={learnIdx}
                    initial={{ opacity: 0, y: 12 }}
                    animate={{ opacity: 1, y: 0 }}
                    exit={{ opacity: 0, y: -12 }}
                    transition={{ duration: 0.35 }}
                    className="text-base sm:text-lg font-black text-zinc-900 dark:text-white leading-tight"
                  >
                    {CURRENTLY_LEARNING[learnIdx]}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center gap-2 text-xs font-bold text-zinc-400">
              <span className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
              <span>Sprint Focus: Scalable AI Automations</span>
            </div>
          </GlintCard>

          {/* ── Bento Tile 4: Live Location & Timezone Clock (Span 4) ── */}
          <GlintCard
            className="col-span-12 sm:col-span-6 lg:col-span-4 p-6 sm:p-7 border border-zinc-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121216]/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <FaMapMarkerAlt className="text-[var(--accent)]" /> Location
                </div>
                <div className="flex items-center gap-1.5 text-xs font-black text-[var(--accent)]">
                  {isDayTime ? <FaSun className="text-amber-500 animate-spin-slow" /> : <FaMoon className="text-indigo-400" />}
                  <span>{isDayTime ? 'Daytime' : 'Night'}</span>
                </div>
              </div>

              <div>
                <h4 className="text-lg font-black text-zinc-900 dark:text-white tracking-tight">
                  Srikalahasti, AP
                </h4>
                <p className="text-xs font-bold text-zinc-400">
                  Andhra Pradesh, India · IST
                </p>
              </div>

              {/* Digital Clock Display */}
              <div className="p-3 rounded-2xl bg-zinc-100/90 dark:bg-zinc-900/90 border border-zinc-200/80 dark:border-zinc-800 flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-bold text-zinc-500 dark:text-zinc-400">
                  <FaClock size={12} className="text-[var(--accent)]" /> Timezone
                </div>
                <div className="text-sm font-black font-mono text-zinc-900 dark:text-white tracking-wider">
                  {istTime || 'Loading...'}
                </div>
              </div>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 text-[11px] font-bold text-zinc-400 flex items-center justify-between">
              <span>UTC +05:30</span>
              <span className="text-emerald-500 font-extrabold">Active for Remote Work</span>
            </div>
          </GlintCard>

          {/* ── Bento Tile 5: Education Overview Card (Span 4) ── */}
          <GlintCard
            className="col-span-12 lg:col-span-4 p-6 sm:p-7 border border-zinc-200/80 dark:border-white/10 bg-white/80 dark:bg-[#121216]/80 backdrop-blur-xl shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_16px_40px_rgba(0,0,0,0.06)] dark:shadow-[inset_0_1px_0_rgba(255,255,255,0.08),0_20px_50px_rgba(0,0,0,0.4)] flex flex-col justify-between"
          >
            <div className="space-y-3">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2 text-xs font-black uppercase tracking-wider text-zinc-500 dark:text-zinc-400">
                  <FaGraduationCap className="text-[var(--accent)]" size={15} /> Academic Track
                </div>
                <span className="text-[11px] font-black px-2 py-0.5 rounded-full bg-blue-500/10 text-blue-500 border border-blue-500/20">
                  2023 – 2027
                </span>
              </div>

              <div>
                <h4 className="text-base font-black text-zinc-900 dark:text-white">
                  B.Tech AI & Data Science
                </h4>
                <p className="text-xs font-extrabold text-[var(--accent)] mt-0.5">
                  NBKR Institute of Science & Tech
                </p>
              </div>

              <p className="text-xs text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                Studying machine learning, data structures, network security, and modern web application development.
              </p>
            </div>

            <div className="pt-4 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
              <span className="text-xs font-black text-zinc-700 dark:text-zinc-300">CGPA: 7.5 / 10</span>
              <span className="text-[11px] font-extrabold text-[var(--accent)]">Junior Year</span>
            </div>
          </GlintCard>
        </div>

        {/* ═══════════════ DETAILED EDUCATION TIMELINE ═══════════════ */}
        <div className="pt-8 space-y-6">
          <div className="text-center space-y-1">
            <h3 className="text-xl font-black text-zinc-900 dark:text-white uppercase tracking-tight">
              Formal Education History
            </h3>
            <p className="text-xs font-bold text-zinc-400 uppercase tracking-widest">
              Verified Academic Milestones
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-5">
            {EDUCATION.map((edu, i) => (
              <motion.div id={'education-' + i}
                key={i}
                initial={{ opacity: 0, y: 20 }}
                whileInView={{ opacity: 1, y: 0 }}
                viewport={{ once: true }}
                transition={{ duration: 0.5, delay: i * 0.1 }}
                onClick={() => setOpenEdu(openEdu === i ? null : i)}
                className={`p-5 sm:p-6 rounded-3xl border transition-all duration-300 cursor-pointer active:scale-[0.98] ${
                  openEdu === i
                    ? 'border-[var(--accent)] bg-zinc-50/90 dark:bg-[#15151a] shadow-[inset_0_1px_0_rgba(255,255,255,0.1),0_12px_36px_rgba(var(--accent-rgb,230,126,34),0.12)] scale-[1.01]'
                    : 'border-zinc-200/80 dark:border-white/10 bg-white/60 dark:bg-[#121216]/60 hover:border-zinc-300 dark:hover:border-white/20'
                }`}
              >
                <div className="flex items-center justify-between gap-2 mb-3">
                  <div
                    className="w-9 h-9 rounded-xl flex items-center justify-center text-white shadow-xs"
                    style={{ backgroundColor: edu.color }}
                  >
                    {edu.icon}
                  </div>
                  <span className="text-[11px] font-black px-2.5 py-1 rounded-full bg-zinc-100 dark:bg-zinc-800 text-zinc-600 dark:text-zinc-300 border border-zinc-200/60 dark:border-zinc-700">
                    {edu.period}
                  </span>
                </div>

                <h4 className="text-base font-black text-zinc-900 dark:text-white leading-tight">
                  {edu.degree}
                </h4>
                <p className="text-xs font-bold text-zinc-500 dark:text-zinc-400 mt-1">
                  {edu.school}
                </p>

                <div className="mt-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 flex items-center justify-between">
                  <span className="text-xs font-black text-[var(--accent)]">
                    {edu.grade}
                  </span>
                  <span className="text-[11px] font-bold text-zinc-400">
                    {openEdu === i ? '▲ Close' : '▼ Details'}
                  </span>
                </div>

                <AnimatePresence>
                  {openEdu === i && (
                    <motion.p
                      initial={{ opacity: 0, height: 0 }}
                      animate={{ opacity: 1, height: 'auto' }}
                      exit={{ opacity: 0, height: 0 }}
                      className="text-xs font-medium text-zinc-600 dark:text-zinc-400 leading-relaxed mt-3 pt-2 border-t border-dashed border-zinc-200 dark:border-zinc-800 overflow-hidden"
                    >
                      {edu.detail}
                    </motion.p>
                  )}
                </AnimatePresence>
              </motion.div>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
