import React, { useEffect, useState } from 'react';
import './Preloader.css';

export default function Preloader() {
  const [isExiting, setIsExiting] = useState(false);
  const [isMounted, setIsMounted] = useState(true);

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    let exitTimer;
    let unmountTimer;

    const triggerExit = () => {
      setIsExiting(true);
      document.body.style.overflow = previousOverflow;
      unmountTimer = setTimeout(() => {
        setIsMounted(false);
      }, 580);
    };

    const scheduleExitAfterLoad = () => {
      exitTimer = setTimeout(triggerExit, 900);
    };

    if (document.readyState === 'complete') {
      scheduleExitAfterLoad();
    } else {
      window.addEventListener('load', scheduleExitAfterLoad, { once: true });
    }

    // Safety fallback so preloader never gets stuck indefinitely
    const safetyTimer = setTimeout(triggerExit, 2200);

    return () => {
      window.removeEventListener('load', scheduleExitAfterLoad);
      clearTimeout(exitTimer);
      clearTimeout(unmountTimer);
      clearTimeout(safetyTimer);
      document.body.style.overflow = previousOverflow;
    };
  }, []);

  if (!isMounted) {
    return null;
  }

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
      </div>

      <div className="claura-preloader__content">
        <div className="claura-preloader__ring-wrap">
          <div className="claura-preloader__ring-glow" aria-hidden="true" />
          <div className="claura-preloader__ring" aria-hidden="true" />
          <div className="claura-preloader__ring-inner">
            <span className="claura-preloader__brand">CLAURA</span>
          </div>
        </div>

        <div className="claura-preloader__status">
          <div className="claura-preloader__bar-track" aria-hidden="true">
            <div className="claura-preloader__bar-fill" />
          </div>
          <p className="claura-preloader__text">Crafting your experience...</p>
        </div>
      </div>
    </div>
  );
}
