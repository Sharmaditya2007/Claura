import React, { useEffect, useState } from 'react';
import './Preloader.css';

export default function Preloader() {
  const [progress, setProgress] = useState(0);
  const [isExiting, setIsExiting] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    const duration = prefersReducedMotion ? 400 : 3500; // ~3.5s cinematic intro
    const start = performance.now();
    let rafId;
    let unmountTimer;

    const triggerExit = () => {
      setProgress(100);
      setIsExiting(true);
      document.body.style.overflow = previousOverflow;
      unmountTimer = setTimeout(() => {
        setIsMounted(false);
      }, 680);
    };

    const tick = (now) => {
      const elapsed = now - start;
      const t = Math.min(1, elapsed / duration);
      // Smooth ease-out cubic curve
      const eased = 1 - Math.pow(1 - t, 3);
      setProgress(Math.round(eased * 100));

      if (t < 1) {
        rafId = requestAnimationFrame(tick);
      } else {
        triggerExit();
      }
    };

    rafId = requestAnimationFrame(tick);

    // Hard safety cap at 4.8s so it can never get stuck
    const safetyTimer = setTimeout(triggerExit, 4800);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(unmountTimer);
      clearTimeout(safetyTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (!isMounted) {
    return null;
  }

  const statusText =
    progress < 35
      ? 'Initializing studio environment...'
      : progress < 75
      ? 'Calibrating 3D reflections...'
      : 'Crafting your experience...';

  return (
    <div
      className={`claura-preloader ${isExiting ? 'claura-preloader--exit' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Claura"
    >
      <div className="claura-preloader__particles" aria-hidden="true">
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
        <span className="claura-preloader__particle" />
      </div>

      <div className="claura-preloader__content">
        <div className="claura-preloader__ring-wrap">
          <div className="claura-preloader__ring-glow" aria-hidden="true" />
          <div className="claura-preloader__ring-outer" aria-hidden="true" />
          <div className="claura-preloader__ring" aria-hidden="true" />
          <div className="claura-preloader__ring-inner">
            <span className="claura-preloader__brand">CLAURA</span>
            <span className="claura-preloader__sub">Studio</span>
          </div>
        </div>

        <div className="claura-preloader__status">
          <div className="claura-preloader__bar-track" aria-hidden="true">
            <div
              className="claura-preloader__bar-fill"
              style={{ width: `${progress}%` }}
            />
          </div>
          <div className="claura-preloader__meta">
            <p className="claura-preloader__text">{statusText}</p>
            <span className="claura-preloader__percent">{progress}%</span>
          </div>
        </div>
      </div>
    </div>
  );
}
