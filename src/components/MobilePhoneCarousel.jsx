import { previewProps } from '../utils/previews';
import { useState, useCallback } from 'react';
import { motion, AnimatePresence } from 'framer-motion';
import { FaChevronLeft, FaChevronRight, FaExpand } from 'react-icons/fa';
import { sound } from '../utils/sound';

export default function MobilePhoneCarousel({ project, onOpenGallery }) {
  const screens = project?.screenshots || [];
  const total = screens.length;
  const [activeIndex, setActiveIndex] = useState(1 < total ? 1 : 0);
  const [direction, setDirection] = useState(0);

  const goTo = useCallback(
    (nextIdx, dir = 0) => {
      if (total === 0) return;
      const wrapped = ((nextIdx % total) + total) % total;
      setDirection(dir);
      setActiveIndex(wrapped);
    },
    [total],
  );

  const handlePrev = useCallback(() => {
    sound.click();
    goTo(activeIndex - 1, -1);
  }, [activeIndex, goTo]);

  const handleNext = useCallback(() => {
    sound.click();
    goTo(activeIndex + 1, 1);
  }, [activeIndex, goTo]);

  if (total === 0) return null;

  const prevIdx = (activeIndex - 1 + total) % total;
  const nextIdx = (activeIndex + 1) % total;
  const current = screens[activeIndex];
  const prevScreen = screens[prevIdx];
  const nextScreen = screens[nextIdx];

  const handleDragEnd = (_, info) => {
    if (info.offset.x < -45 || info.velocity.x < -280) {
      handleNext();
    } else if (info.offset.x > 45 || info.velocity.x > 280) {
      handlePrev();
    }
  };

  return (
    <div className="flex flex-col items-center gap-4 select-none">
      {/* Carousel Stage */}
      <div className="relative w-full max-w-[460px] h-[360px] sm:h-[420px] flex items-center justify-center">
        {/* Left Navigation Arrow */}
        <button
          type="button"
          onClick={handlePrev}
          aria-label="Previous screenshot"
          className="absolute -left-1 sm:left-0 z-30 w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-200 hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <FaChevronLeft size={12} />
        </button>

        {/* Left Preview Phone (tap to bring forward) */}
        {total > 1 && (
          <button
            type="button"
            onClick={handlePrev}
            title={`Show ${prevScreen.title}`}
            className="absolute left-5 sm:left-7 top-9 sm:top-10 w-[132px] sm:w-[164px] aspect-[9/19.5] rounded-[22px] sm:rounded-[26px] border-2 border-zinc-300 dark:border-zinc-800 bg-zinc-950 shadow-lg overflow-hidden -rotate-6 opacity-65 hover:opacity-95 hover:-rotate-3 transition-all duration-300 cursor-pointer"
          >
            <img
              loading="lazy" decoding="async" {...previewProps(prevScreen.src, '205px')}
              src={prevScreen.src}
              alt={prevScreen.title}
              draggable={false}
              className="w-full h-full object-cover"
            />
          </button>
        )}

        {/* Right Preview Phone (tap to bring forward) */}
        {total > 2 && (
          <button
            type="button"
            onClick={handleNext}
            title={`Show ${nextScreen.title}`}
            className="absolute right-5 sm:right-7 top-9 sm:top-10 w-[132px] sm:w-[164px] aspect-[9/19.5] rounded-[22px] sm:rounded-[26px] border-2 border-zinc-300 dark:border-zinc-800 bg-zinc-950 shadow-lg overflow-hidden rotate-6 opacity-65 hover:opacity-95 hover:rotate-3 transition-all duration-300 cursor-pointer"
          >
            <img
              loading="lazy" decoding="async" {...previewProps(nextScreen.src, '205px')}
              src={nextScreen.src}
              alt={nextScreen.title}
              draggable={false}
              className="w-full h-full object-cover"
            />
          </button>
        )}

        {/* Center Swipeable Hero Phone */}
        <motion.button
          type="button"
          aria-label={`Open ${project.title} screenshots`}
          drag="x"
          dragConstraints={{ left: 0, right: 0 }}
          dragElastic={0.22}
          onDragEnd={handleDragEnd}
          whileTap={{ scale: 0.985 }}
          onClick={() => {
            sound.click();
            onOpenGallery(project, activeIndex);
          }}
          className="group relative z-20 w-[166px] sm:w-[202px] aspect-[9/19.5] rounded-[28px] sm:rounded-[32px] border-[3px] border-zinc-700 dark:border-zinc-600 bg-zinc-950 shadow-[0_24px_56px_rgba(0,0,0,0.42)] dark:shadow-[0_24px_64px_rgba(0,0,0,0.75)] overflow-hidden cursor-grab active:cursor-grabbing"
          title="Swipe left/right or tap to zoom"
        >
          <AnimatePresence mode="wait" initial={false}>
            <motion.img
              key={current.src}
              loading="lazy" decoding="async" {...previewProps(current.src, '205px')}
              src={current.src}
              alt={current.title}
              draggable={false}
              initial={{ opacity: 0.25, x: direction >= 0 ? 28 : -28 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0.25, x: direction >= 0 ? -28 : 28 }}
              transition={{ duration: 0.2, ease: 'easeOut' }}
              className="w-full h-full object-cover pointer-events-none"
            />
          </AnimatePresence>

          {/* Subtle Zoom Pill on Hover */}
          <span className="pointer-events-none absolute inset-x-0 bottom-0 p-2.5 bg-gradient-to-t from-black/75 via-black/25 to-transparent opacity-0 group-hover:opacity-100 transition-opacity flex justify-center">
            <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-white/95 text-zinc-900 text-[10px] font-bold shadow">
              <FaExpand size={9} />
              <span>Full view</span>
            </span>
          </span>
        </motion.button>

        {/* Right Navigation Arrow */}
        <button
          type="button"
          onClick={handleNext}
          aria-label="Next screenshot"
          className="absolute -right-1 sm:right-0 z-30 w-9 h-9 rounded-full bg-white/90 dark:bg-zinc-900/95 border border-zinc-200 dark:border-zinc-700/80 text-zinc-700 dark:text-zinc-200 hover:border-[var(--accent)] hover:text-[var(--accent)] flex items-center justify-center shadow-md transition-colors cursor-pointer"
        >
          <FaChevronRight size={12} />
        </button>
      </div>

      {/* Caption & Dot Pagination */}
      <div className="w-full max-w-[360px] flex flex-col items-center gap-2.5 text-center">
        <div className="flex items-center gap-2 text-xs">
          <span className="font-mono text-[11px] font-bold text-zinc-500 dark:text-zinc-400">
            {activeIndex + 1}/{total}
          </span>
          <span className="text-zinc-300 dark:text-zinc-700">·</span>
          <span className="font-semibold text-zinc-800 dark:text-zinc-200 truncate max-w-[260px]">
            {current.title}
          </span>
        </div>

        <div className="flex items-center gap-1.5" role="tablist" aria-label="App screenshots">
          {screens.map((screen, idx) => {
            const isActive = idx === activeIndex;
            return (
              <button
                key={screen.src}
                type="button"
                role="tab"
                aria-selected={isActive}
                aria-label={`View ${screen.title}`}
                onClick={() => {
                  sound.click();
                  goTo(idx, idx > activeIndex ? 1 : -1);
                }}
                className={`h-1.5 rounded-full transition-all duration-200 cursor-pointer ${
                  isActive
                    ? 'w-5 bg-[var(--accent)]'
                    : 'w-1.5 bg-zinc-300 dark:bg-zinc-700 hover:bg-zinc-400 dark:hover:bg-zinc-500'
                }`}
              />
            );
          })}
        </div>
      </div>
    </div>
  );
}
