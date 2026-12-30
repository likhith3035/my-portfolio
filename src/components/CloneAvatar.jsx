import { useEffect, useState } from 'react';

// Plug-and-play pose map: drop matching 3D renders in public/clone/ later and set USE_CUSTOM_POSES = true.
const DEFAULT_AVATAR = '/likhith-avatar.webp';
const USE_CUSTOM_POSES = false;
const CLONE_POSES = {
  idle: '/clone/idle.webp',
  wave: '/clone/wave.webp',
  think: '/clone/think.webp',
  talk: '/clone/talk.webp',
  listen: '/clone/idle.webp',
  celebrate: '/clone/celebrate.webp',
};

export default function CloneAvatar({ state = 'idle', size = 44, trackCursor = true }) {
  const [tilt, setTilt] = useState({ x: 0, y: 0 });
  const [imgSrc, setImgSrc] = useState(
    USE_CUSTOM_POSES ? CLONE_POSES[state] || DEFAULT_AVATAR : DEFAULT_AVATAR
  );

  useEffect(() => {
    setImgSrc(USE_CUSTOM_POSES ? CLONE_POSES[state] || DEFAULT_AVATAR : DEFAULT_AVATAR);
  }, [state]);

  useEffect(() => {
    if (!trackCursor || typeof window === 'undefined') return;
    const fine = window.matchMedia?.('(pointer: fine)').matches;
    const reduce = window.matchMedia?.('(prefers-reduced-motion: reduce)').matches;
    if (!fine || reduce) return;

    let raf = 0;
    const onMove = (e) => {
      if (raf) return;
      raf = window.requestAnimationFrame(() => {
        const nx = (e.clientX / window.innerWidth - 0.5) * 2;
        const ny = (e.clientY / window.innerHeight - 0.5) * 2;
        setTilt({
          x: Math.max(-10, Math.min(10, -ny * 8)),
          y: Math.max(-12, Math.min(12, nx * 10)),
        });
        raf = 0;
      });
    };
    window.addEventListener('mousemove', onMove, { passive: true });
    return () => {
      window.removeEventListener('mousemove', onMove);
      if (raf) window.cancelAnimationFrame(raf);
    };
  }, [trackCursor]);

  const badge =
    state === 'wave'
      ? '👋'
      : state === 'think'
        ? '💭'
        : state === 'celebrate'
          ? '✨'
          : state === 'listen'
            ? '🎙️'
            : null;

  return (
    <div
      className={`clone-avatar clone-state-${state}`}
      style={{ width: size, height: size, perspective: '420px' }}
      aria-hidden="true"
    >
      <div
        className="clone-avatar-inner"
        style={{
          transform: `rotateX(${tilt.x}deg) rotateY(${tilt.y}deg)`,
        }}
      >
        <img
          src={imgSrc}
          width={size}
          height={size}
          alt="Kami Likhith"
          onError={() => setImgSrc(DEFAULT_AVATAR)}
        />
      </div>

      {/* Live audio-reactive / status rings */}
      {(state === 'talk' || state === 'listen' || state === 'think') && (
        <span className={`clone-ring clone-ring-${state}`} />
      )}

      {/* Expressive floating badge */}
      {badge && (
        <span className={`clone-badge clone-badge-${state}`}>
          {badge}
        </span>
      )}
    </div>
  );
}
