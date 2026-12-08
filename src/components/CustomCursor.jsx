import React, { useEffect, useRef, useState } from 'react';

/**
 * Minimal desktop custom cursor: crisp central point + smooth trailing ring
 * with contextual hover expansion. Never blocks clicks or text selection.
 */
export default function CustomCursor() {
  const dotRef = useRef(null);
  const ringRef = useRef(null);
  const [enabled, setEnabled] = useState(false);

  useEffect(() => {
    const isTouch = window.matchMedia('(pointer: coarse)').matches;
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (isTouch || reduced) return;

    setEnabled(true);

    const pos = { x: -100, y: -100 };
    const ring = { x: -100, y: -100, scale: 1, targetScale: 1 };
    let animId;

    const onMove = (e) => {
      pos.x = e.clientX;
      pos.y = e.clientY;
      const target = e.target;
      const interactive =
        target &&
        typeof target.closest === 'function' &&
        target.closest('button, a, select, input, textarea, [role="button"]');
      ring.targetScale = interactive ? 1.65 : 1;
    };

    const tick = () => {
      ring.x += (pos.x - ring.x) * 0.16;
      ring.y += (pos.y - ring.y) * 0.16;
      ring.scale += (ring.targetScale - ring.scale) * 0.18;

      if (dotRef.current) {
        dotRef.current.style.transform = `translate3d(${pos.x - 3}px, ${pos.y - 3}px, 0)`;
      }
      if (ringRef.current) {
        ringRef.current.style.transform = `translate3d(${ring.x - 16}px, ${ring.y - 16}px, 0) scale(${ring.scale.toFixed(3)})`;
      }
      animId = requestAnimationFrame(tick);
    };

    window.addEventListener('pointermove', onMove, { passive: true });
    animId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(animId);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  if (!enabled) return null;

  return (
    <>
      <div
        ref={dotRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9998] w-1.5 h-1.5 rounded-full bg-white mix-blend-difference"
      />
      <div
        ref={ringRef}
        aria-hidden="true"
        className="pointer-events-none fixed top-0 left-0 z-[9997] w-8 h-8 rounded-full border border-white/40 transition-opacity duration-200"
      />
    </>
  );
}
