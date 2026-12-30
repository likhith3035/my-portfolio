import { SKILL_CATEGORIES } from '../data/skills';
import { previewProps } from '../utils/previews';
import { useState, useImperativeHandle } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import {
  FaGithub,
  FaImages,
  FaExternalLinkAlt,
} from 'react-icons/fa';
import { HiArrowUpRight } from 'react-icons/hi2';
import MobilePhoneCarousel from './MobilePhoneCarousel';
import ProjectScreenshotModal from './ProjectScreenshotModal';
import { sound } from '../utils/sound';
import { PROJECTS } from '../data/projects';

/* ─── Flagship Spotlight Hero (AuraMusic / OwnDocs) ─── */
function FlagshipSpotlight({ project, onOpenGallery, kicker = 'Music player', dotClass = 'bg-sky-500', textClass = 'text-sky-600 dark:text-sky-400', summary }) {
  if (!project) return null;

  return (
    <motion.article
      initial={{ opacity: 0, y: 18 }}
      whileInView={{ opacity: 1, y: 0 }}
      viewport={{ once: true, margin: '-60px' }}
      transition={{ duration: 0.45, ease: [0.16, 1, 0.3, 1] }}
      className="rounded-3xl border border-zinc-200 dark:border-zinc-800 bg-zinc-50/70 dark:bg-[#111114] p-6 sm:p-8 lg:p-10"
    >
      <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">
        {/* Narrative */}
        <div className="lg:col-span-6 space-y-6">
          <div className="flex items-center gap-2.5 flex-wrap">
            <span className={`inline-flex items-center gap-1.5 text-[11px] font-bold uppercase tracking-wider ${textClass}`}>
              <span className={`w-1.5 h-1.5 rounded-full ${dotClass}`} />
              {kicker}
            </span>
            <span className="text-zinc-300 dark:text-zinc-700">·</span>
            <span className="text-[11px] font-semibold text-zinc-500 dark:text-zinc-400">
              {project.badge}
            </span>
          </div>

          <div className="space-y-2">
            <h3 className="text-3xl sm:text-4xl font-black text-zinc-900 dark:text-white tracking-tight leading-tight">
              {project.title}
            </h3>
            <p className="text-sm sm:text-base text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
              {summary}
            </p>
          </div>

          {/* Hairline stat row (no nested boxes) */}
          <div className="grid gap-3 sm:gap-0 sm:grid-cols-3 sm:divide-x divide-zinc-200 dark:divide-zinc-800 py-3 border-y border-zinc-200 dark:border-zinc-800">
            {project.impactMetrics?.map((m, i) => (
              <div key={i} className={'flex justify-between items-center sm:block ' + (i === 0 ? 'sm:pr-3' : 'sm:px-3')}>
                <div className="text-[10px] font-bold uppercase tracking-wider text-zinc-400">
                  {m.label}
                </div>
                <div className="text-xs sm:text-sm font-extrabold text-zinc-900 dark:text-white mt-0.5 break-words">
                  {m.val}
                </div>
              </div>
            ))}
          </div>

          {/* Minimal stack list */}
          <div className="flex flex-wrap gap-2">
            {project.stack?.slice(0, 5).map((s) => (
              <span
                key={s}
                className="px-2.5 py-1 rounded-md bg-white dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 text-[11px] font-semibold text-zinc-700 dark:text-zinc-300"
              >
                {s}
              </span>
            ))}
          </div>

          {/* Crisp CTAs */}
          <div className="flex flex-wrap items-center gap-3 pt-1">
            {project.liveLink && (
              <a
                href={project.liveLink}
                target="_blank"
                rel="noreferrer"
                onClick={() => sound.click()}
                className="btn-primary text-xs py-2.5 px-5 inline-flex items-center gap-1.5"
              >
                <span>Visit {project.title}</span>
                <HiArrowUpRight size={14} />
              </a>
            )}
            <a
              href={project.link}
              target="_blank"
              rel="noreferrer"
              onClick={() => sound.click()}
              className="btn-secondary text-xs py-2.5 px-4 inline-flex items-center gap-1.5"
            >
              <FaGithub size={13} />
              <span>Source</span>
            </a>
            {project.screenshots?.length > 0 && (
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onOpenGallery(project, 0);
                }}
                className="text-xs font-bold text-zinc-600 dark:text-zinc-400 hover:text-[var(--accent)] px-2 py-2 inline-flex items-center gap-1.5 transition-colors cursor-pointer"
              >
                <FaImages size={12} />
                <span>{project.screenshots.length} Screens</span>
              </button>
            )}
          </div>
        </div>

        {/* Interactive Swipeable Phone Carousel */}
        <div className="lg:col-span-6">
          <MobilePhoneCarousel project={project} onOpenGallery={onOpenGallery} />
        </div>
      </div>
    </motion.article>
  );
}

/* ─── Clean Visual Project Card ─── */
function ProjectCard({ project, onOpenGallery, large = false }) {
  const hasGallery = project.screenshots && project.screenshots.length > 0;

  const handlePreviewClick = () => {
    sound.click();
    if (hasGallery) {
      onOpenGallery(project, 0);
    } else if (project.liveLink) {
      window.open(project.liveLink, '_blank', 'noopener,noreferrer');
    } else if (project.link) {
      window.open(project.link, '_blank', 'noopener,noreferrer');
    }
  };

  return (
    <motion.article
      id={'project-' + project.id}
      layout
      initial={{ opacity: 0, y: 16 }}
      animate={{ opacity: 1, y: 0 }}
      exit={{ opacity: 0, scale: 0.97 }}
      transition={{ duration: 0.3, ease: [0.16, 1, 0.3, 1] }}
      className="group flex flex-col overflow-hidden rounded-2xl border border-zinc-200 dark:border-zinc-800 bg-white dark:bg-[#111114] hover:border-zinc-300 dark:hover:border-zinc-700 transition-all duration-300 hover:shadow-[0_12px_36px_rgba(0,0,0,0.08)] dark:hover:shadow-[0_16px_44px_rgba(0,0,0,0.5)]"
    >
      {/* Visual Cover Preview */}
      <button
        type="button"
        onClick={handlePreviewClick}
        aria-label={hasGallery ? `Open ${project.title} screenshots` : `Open ${project.title}`}
        className={`relative w-full overflow-hidden bg-zinc-100 dark:bg-zinc-900 cursor-pointer block ${
          large ? 'aspect-[16/9]' : 'aspect-[16/10]'
        }`}
      >
        <img
          {...previewProps(project.coverImage, large ? '(min-width: 768px) 50vw, 100vw' : '(min-width: 768px) 33vw, 100vw')}
          src={project.coverImage || project.screenshots?.[0]?.src}
          alt={`${project.title} preview`}
          loading="lazy"
          decoding="async"
          className="w-full h-full object-cover object-top transition-transform duration-500 group-hover:scale-[1.04]"
        />
        <div className="pointer-events-none absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex items-end justify-end p-3">
          <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-zinc-900 text-[10px] font-bold shadow">
            {hasGallery ? (
              <>
                <FaImages size={10} />
                <span>View {project.screenshots.length} screens</span>
              </>
            ) : (
              <>
                <FaExternalLinkAlt size={9} />
                <span>{project.liveLink ? 'Open live' : 'View repo'}</span>
              </>
            )}
          </span>
        </div>
      </button>

      {/* Card Body */}
      <div className="flex-1 flex flex-col justify-between p-5 gap-4">
        <div className="space-y-2">
          <div className="flex items-center justify-between gap-2">
            <span className="text-[10px] font-bold uppercase tracking-wider text-zinc-400 truncate">
              {project.badge}
            </span>
            {project.liveLink && (
              <span className="w-1.5 h-1.5 rounded-full bg-emerald-500 flex-shrink-0" title="Live" />
            )}
          </div>

          <h4
            className={`font-black text-zinc-900 dark:text-white tracking-tight leading-snug ${
              large ? 'text-xl sm:text-2xl' : 'text-lg'
            }`}
          >
            {project.title}
          </h4>

          <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed line-clamp-2">
            {project.shortDesc}
          </p>
        </div>

        <div className="space-y-4">
          {/* Max 3 minimal tags */}
          <div className="flex flex-wrap gap-1.5">
            {project.stack?.slice(0, large ? 4 : 3).map((s) => (
              <span
                key={s}
                className="px-2 py-0.5 rounded bg-zinc-100 dark:bg-zinc-900 text-[10px] font-semibold text-zinc-600 dark:text-zinc-400"
              >
                {s}
              </span>
            ))}
          </div>

          {/* Clean Action Footer */}
          <div className="flex items-center justify-between gap-3 pt-3 border-t border-zinc-100 dark:border-zinc-800/80 text-xs font-bold">
            <div className="flex items-center gap-4">
              {project.liveLink && (
                <a
                  href={project.liveLink}
                  target="_blank"
                  rel="noreferrer"
                  onClick={() => sound.click()}
                  className="inline-flex items-center gap-1 text-[var(--accent)] hover:underline"
                >
                  <span>Live</span>
                  <HiArrowUpRight size={12} />
                </a>
              )}
              <a
                href={project.link}
                target="_blank"
                rel="noreferrer"
                onClick={() => sound.click()}
                className="inline-flex items-center gap-1.5 text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white transition-colors"
              >
                <FaGithub size={12} />
                <span>Code</span>
              </a>
            </div>

            {hasGallery && (
              <button
                type="button"
                onClick={() => {
                  sound.click();
                  onOpenGallery(project, 0);
                }}
                className="inline-flex items-center gap-1 text-zinc-500 dark:text-zinc-400 hover:text-[var(--accent)] transition-colors cursor-pointer"
              >
                <FaImages size={11} />
                <span>{project.screenshots.length}</span>
              </button>
            )}
          </div>
        </div>
      </div>
    </motion.article>
  );
}

/* ─── Main Projects Section ─── */
export default function Projects({ ref }) {
  const [activeFilter, setActiveFilter] = useState('All');
  const [galleryModal, setGalleryModal] = useState({
    isOpen: false,
    project: null,
    currentIndex: 0,
  });

  const filters = [
    { label: 'All', count: PROJECTS.length },
    { label: 'Web', count: PROJECTS.filter((p) => p.categories.includes('Web')).length },
    { label: 'AI', count: PROJECTS.filter((p) => p.categories.includes('AI')).length },
    { label: 'Mobile', count: PROJECTS.filter((p) => p.categories.includes('Mobile')).length },
    { label: 'Security', count: PROJECTS.filter((p) => p.categories.includes('Security')).length },
  ];

  const auramusic = PROJECTS.find((p) => p.id === 'auramusic');
  const owndocs = PROJECTS.find((p) => p.id === 'owndocs');
  const showAllLayout = activeFilter === 'All';

  const gridProjects = showAllLayout
    ? PROJECTS.filter((p) => p.id !== 'auramusic' && p.id !== 'owndocs')
    : PROJECTS.filter((p) => p.categories.includes(activeFilter));

  const featuredPair = showAllLayout
    ? gridProjects.filter((p) => p.id === 'campusiq' || p.id === 'svcare')
    : [];
  const middleRow = showAllLayout
    ? gridProjects.filter(
        (p) => p.id === 'studenthub' || p.id === 'secure-vault' || p.id === 'incog-talkk'
      )
    : [];
  const closingRow = showAllLayout
    ? gridProjects.filter((p) => p.id === 'kiosk-vision' || p.id === 'dept-ai' || p.id === 'hostel-portal')
    : [];

  const handleOpenGallery = (project, index = 0) => {
    setGalleryModal({ isOpen: true, project, currentIndex: index });
  };

  useImperativeHandle(ref, () => ({
    reveal(project) {
      if (project.screenshots?.length) {
        setActiveFilter('All');
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
        handleOpenGallery(project);
      } else {
        setActiveFilter('All');
        requestAnimationFrame(() => {
          const card = document.getElementById('project-' + project.id);
          card?.querySelector('button')?.focus({ preventScroll: true });
          card?.scrollIntoView({ behavior: 'smooth', block: 'center' });
        });
      }
    },
    filter(category) {
      setActiveFilter(category);
      requestAnimationFrame(() => {
        document.getElementById('projects')?.scrollIntoView({ behavior: 'smooth', block: 'start' });
      });
    },
  }));

  const handleCloseGallery = () => {
    setGalleryModal((prev) => ({ ...prev, isOpen: false }));
  };

  const handleSelectIndex = (indexOrFn) => {
    setGalleryModal((prev) => ({
      ...prev,
      currentIndex:
        typeof indexOrFn === 'function' ? indexOrFn(prev.currentIndex) : indexOrFn,
    }));
  };

  return (
    <section
      id="projects"
      className="py-20 md:py-28 bg-white dark:bg-[#0B0B0C] border-t border-zinc-100 dark:border-zinc-900 transition-colors duration-300"
    >
      <div className="container-md space-y-12 md:space-y-14">
        {/* Header + Single Clean Filter Bar */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6">
          <motion.div
            initial={{ opacity: 0, y: 16 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: '-60px' }}
            transition={{ duration: 0.5 }}
            className="space-y-2"
          >
            <p className="section-label">Portfolio</p>
            <h2 className="section-heading">Selected projects</h2>
            <p className="text-sm text-zinc-600 dark:text-zinc-400 font-medium max-w-md">
              My work as a full-stack developer spans mobile apps, AI tools and web platforms.
            </p>
          </motion.div>

          {/* Single Filter Bar */}
          <div className="flex items-center gap-1 p-1 rounded-full bg-zinc-100 dark:bg-zinc-900 border border-zinc-200/80 dark:border-zinc-800 overflow-x-auto max-w-full self-start md:self-auto">
            {filters.map((f) => {
              const isActive = activeFilter === f.label;
              return (
                <button
                  key={f.label}
                  aria-pressed={isActive}
                  type="button"
                  onClick={() => {
                    sound.click();
                    setActiveFilter(f.label);
                  }}
                  className={`relative px-3.5 py-1.5 rounded-full text-xs font-bold transition-colors whitespace-nowrap cursor-pointer ${
                    isActive
                      ? 'text-white'
                      : 'text-zinc-600 dark:text-zinc-400 hover:text-zinc-900 dark:hover:text-white'
                  }`}
                >
                  {isActive && (
                    <motion.span
                      layoutId="activeProjectFilterPill"
                      transition={{ type: 'spring', stiffness: 420, damping: 32 }}
                      className="absolute inset-0 bg-[var(--accent)] rounded-full z-0"
                    />
                  )}
                  <span className="relative z-10 flex items-center gap-1.5">
                    <span>{f.label}</span>
                    <span
                      className={`text-[10px] ${
                        isActive ? 'text-white/80' : 'text-zinc-400'
                      }`}
                    >
                      {f.count}
                    </span>
                  </span>
                </button>
              );
            })}
          </div>
        </div>

        {/* All View: Editorial 1 + 1 + 2 + 3 + 3 Balanced Layout (Zero Orphan Slots) */}
        {showAllLayout ? (
          <div className="space-y-6">
            <FlagshipSpotlight
              project={auramusic}
              onOpenGallery={handleOpenGallery}
              kicker="Music player"
              dotClass="bg-sky-500"
              textClass="text-sky-600 dark:text-sky-400"
              summary="Listeners can mix two tracks, follow bilingual lyrics offline and listen together in synced rooms. I built the player for Android, desktop and Android TV with Kotlin Multiplatform."
            />

            <FlagshipSpotlight
              project={owndocs}
              onOpenGallery={handleOpenGallery}
              kicker="Document studio"
              dotClass="bg-emerald-500"
              textClass="text-emerald-600 dark:text-emerald-400"
              summary="Scan certificates, compress PDFs to exact KB, edit real .docx files, build 2/4/6/8 passport photo sheets offline and send via WhatsApp Direct — zero ads, zero watermarks and zero cloud uploads."
            />

            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {featuredPair.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenGallery={handleOpenGallery}
                  large
                />
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {middleRow.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenGallery={handleOpenGallery}
                />
              ))}
            </div>

            <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
              {closingRow.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenGallery={handleOpenGallery}
                />
              ))}
            </div>
          </div>
        ) : (
          /* Filtered View: Clean Responsive Grid */
          <div
            className={`grid grid-cols-1 gap-6 ${
              gridProjects.length === 1
                ? 'max-w-2xl'
                : gridProjects.length === 2
                  ? 'md:grid-cols-2'
                  : 'md:grid-cols-2 lg:grid-cols-3'
            }`}
          >
            <AnimatePresence mode="popLayout">
              {gridProjects.map((project) => (
                <ProjectCard
                  key={project.id}
                  project={project}
                  onOpenGallery={handleOpenGallery}
                  large={gridProjects.length <= 2}
                />
              ))}
            </AnimatePresence>
          </div>
        )}

        {/* Compact Editorial Tech Stack Strip (No Heavy Box Clutter) */}
        <div className="pt-12 border-t border-zinc-200 dark:border-zinc-800/80 space-y-8">
          <div className="space-y-1">
            <p className="section-label">Toolkit</p>
            <h3 className="text-xl sm:text-2xl font-black text-zinc-900 dark:text-white tracking-tight">
              Technical Skills
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-x-10 gap-y-7">
            {SKILL_CATEGORIES.map((cat) => (
              <div key={cat.label} id={cat === SKILL_CATEGORIES[0] ? "skills" : undefined} className="space-y-2.5">
                <div className="flex items-center gap-2 text-xs font-extrabold uppercase tracking-wider text-zinc-900 dark:text-white">
                  <span className="text-[var(--accent)]">{cat.icon}</span>
                  <span>{cat.label}</span>
                </div>
                <p className="text-xs sm:text-[13px] text-zinc-600 dark:text-zinc-400 font-medium leading-relaxed">
                  {cat.skills.map((skill, index) => (
                    <span key={skill}>{index > 0 && ' · '}<span tabIndex={-1} id={'skill-' + encodeURIComponent(skill)}>{skill}</span></span>
                  ))}
                </p>
              </div>
            ))}
          </div>
        </div>
      </div>

      {/* Interactive Fullscreen Screenshot Lightbox Modal */}
      <ProjectScreenshotModal
        isOpen={galleryModal.isOpen}
        onClose={handleCloseGallery}
        project={galleryModal.project}
        currentIndex={galleryModal.currentIndex}
        onSelectIndex={handleSelectIndex}
      />
    </section>
  );
}
