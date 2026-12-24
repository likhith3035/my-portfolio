import { useEffect, useLayoutEffect, useRef, useState } from 'react';
import { FiArrowLeft, FiArrowRight, FiArrowUpRight, FiGithub, FiX, FiZoomIn, FiZoomOut } from 'react-icons/fi';
import './project-gallery.css';

const number = value => String(value).padStart(2, '0');

export default function ProjectScreenshotModal({ isOpen, ...props }) {
  if (!isOpen || !props.project?.screenshots?.length) return null;
  return <Gallery {...props} />;
}

function Gallery({ project, currentIndex, onSelectIndex, onClose }) {
  const { screenshots, isMobileApp } = project;
  const current = screenshots[currentIndex];
  const dialog = useRef(null);
  const strip = useRef(null);
  const viewport = useRef(null);
  const touch = useRef(null);
  const [zoom, setZoom] = useState(null);
  const [failed, setFailed] = useState(false);

  useLayoutEffect(() => {
    const panel = dialog.current;
    const previous = document.body.style.overflow;
    panel.showModal();
    document.body.style.overflow = 'hidden';
    return () => {
      panel.close();
      document.body.style.overflow = previous;
    };
  }, []);

  useEffect(() => {
    const row = strip.current;
    const active = row.children[currentIndex];
    row.scrollTo({ left: active.offsetLeft - (row.clientWidth - active.offsetWidth) / 2 });
  }, [currentIndex, zoom]);

  useLayoutEffect(() => {
    const el = viewport.current;
    if (zoom) {
      el.scrollLeft = zoom.x * el.scrollWidth - el.clientWidth / 2;
      el.scrollTop = zoom.y * el.scrollHeight - el.clientHeight / 2;
    } else {
      el.scrollTo(0, 0);
    }
  }, [zoom]);

  const select = index => {
    setZoom(null);
    setFailed(false);
    onSelectIndex((index + screenshots.length) % screenshots.length);
  };

  const toggleZoom = event => {
    if (zoom) return setZoom(null);
    const rect = event.currentTarget.getBoundingClientRect();
    const clicked = event.detail && event.currentTarget.tagName === 'IMG';
    setZoom(clicked
      ? { x: (event.clientX - rect.left) / rect.width, y: (event.clientY - rect.top) / rect.height }
      : { x: 0.5, y: 0.5 });
  };

  const handleKey = event => {
    if (zoom || event.altKey || event.metaKey || event.ctrlKey) return;
    if (event.key === 'ArrowLeft' || event.key === 'ArrowRight') {
      event.preventDefault();
      select(currentIndex + (event.key === 'ArrowRight' ? 1 : -1));
    }
  };

  const swipe = event => {
    const start = touch.current;
    touch.current = null;
    if (!start || zoom) return;
    const end = event.changedTouches[0];
    const distance = end.clientX - start.clientX;
    if (Math.abs(distance) > 45 && Math.abs(distance) > Math.abs(end.clientY - start.clientY) * 1.5) {
      select(currentIndex + (distance < 0 ? 1 : -1));
    }
  };

  return (
    <dialog
      ref={dialog}
      className="project-gallery"
      data-portrait={!!isMobileApp}
      data-zoom={!!zoom}
      aria-labelledby="gallery-title"
      onCancel={event => {
        event.preventDefault();
        if (zoom) setZoom(null);
        else onClose();
      }}
      onKeyDown={handleKey}
      onClick={event => { if (event.target === dialog.current) onClose(); }}
    >
      <div className="gallery-layout">
        <header className="gallery-header">
          <h2 id="gallery-title">{project.title}<span>.</span></h2>
          <button className="gallery-circle" onClick={onClose} aria-label="Close gallery" title="Close (Esc)"><FiX /></button>
        </header>

        <div className="gallery-stage">
          <div ref={viewport} className="gallery-viewport"
            tabIndex={zoom ? 0 : -1}
            onTouchStart={event => { touch.current = event.touches.length === 1 ? event.touches[0] : null; }}
            onTouchCancel={() => { touch.current = null; }}
            onTouchEnd={swipe}
          >
            {failed ? <a href={current.src} target="_blank" rel="noreferrer">Open original image <FiArrowUpRight /></a> : (
              <img key={current.src} src={current.src} alt={current.title} draggable="false"
                onClick={toggleZoom} onError={() => { setZoom(null); setFailed(true); }} />
            )}
          </div>
          {!failed && (
            <button className="gallery-circle gallery-zoom" onClick={toggleZoom}
              aria-label={zoom ? 'Zoom out' : 'Zoom in'} title={zoom ? 'Zoom out' : 'Zoom in'}>
              {zoom ? <FiZoomOut /> : <FiZoomIn />}
            </button>
          )}
        </div>

        <section className="gallery-info" key={current.src} aria-live="polite" aria-atomic="true">
          <div className="gallery-category">{current.category}</div>
          <h3>{current.title}</h3>
          <p>{current.desc}</p>
        </section>

        <div className="gallery-browser">
          <div className="gallery-navigation">
            <span aria-label={'Screenshot ' + (currentIndex + 1) + ' of ' + screenshots.length}>
              <strong>{number(currentIndex + 1)}</strong> / {number(screenshots.length)}
            </span>
            <button className="gallery-circle" onClick={() => select(currentIndex - 1)} aria-label="Previous screen"><FiArrowLeft /></button>
            <button className="gallery-circle" onClick={() => select(currentIndex + 1)} aria-label="Next screen"><FiArrowRight /></button>
          </div>
          <div className="gallery-strip" ref={strip} role="group" aria-label="Screenshots">
            {screenshots.map((item, index) => (
              <button key={item.src} onClick={() => select(index)} title={item.title}
                aria-label={'Show ' + item.title} aria-current={currentIndex === index ? 'true' : undefined}>
                <img src={import.meta.env.PROD ? '/previews/' + item.src.split('/').pop() + '-thumb.webp' : item.src}
                  alt="" loading="lazy" decoding="async" />
              </button>
            ))}
          </div>
        </div>

        <footer className="gallery-links">
          {project.liveLink && <a href={project.liveLink} target="_blank" rel="noreferrer">View live <FiArrowUpRight /></a>}
          {project.link && <a href={project.link} target="_blank" rel="noreferrer"><FiGithub /> GitHub</a>}
        </footer>
      </div>
    </dialog>
  );
}
