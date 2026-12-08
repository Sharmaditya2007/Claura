import React, { useRef, useState } from 'react';

/**
 * Smoked-glass & brushed-chrome 3D perspective tilt card with
 * multi-layer specular lighting, silver top bevel, and Z-axis elevation.
 */
export default function TiltCard({ children, className = '', onClick, maxTilt = 6 }) {
  const cardRef = useRef(null);
  const [style, setStyle] = useState({});
  const [sheen, setSheen] = useState({ x: 50, y: 50, opacity: 0 });

  const handleMouseMove = (e) => {
    if (
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches
    ) {
      return;
    }
    const el = cardRef.current;
    if (!el) return;
    const rect = el.getBoundingClientRect();
    const px = (e.clientX - rect.left) / rect.width;
    const py = (e.clientY - rect.top) / rect.height;

    const rotateY = (px - 0.5) * maxTilt * 2;
    const rotateX = (0.5 - py) * maxTilt * 2;

    setStyle({
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(10px) scale3d(1.01, 1.01, 1.01)`,
      transition: 'transform 0.12s ease-out',
    });
    setSheen({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px) scale3d(1, 1, 1)',
      transition: 'transform 0.55s cubic-bezier(0.22, 1, 0.36, 1)',
    });
    setSheen((prev) => ({ ...prev, opacity: 0 }));
  };

  const Tag = onClick ? 'button' : 'div';

  return (
    <Tag
      ref={cardRef}
      onClick={onClick}
      onMouseMove={handleMouseMove}
      onMouseLeave={handleMouseLeave}
      style={{ ...style, transformStyle: 'preserve-3d' }}
      className={`relative overflow-hidden backdrop-blur-2xl will-change-transform shadow-[inset_0_1px_0_0_rgba(255,255,255,0.14),0_24px_60px_rgba(0,0,0,0.85)] ${className}`}
    >
      {/* Dynamic mouse-tracking chrome sheen */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: sheen.opacity,
          background: `radial-gradient(360px circle at ${sheen.x}% ${sheen.y}%, rgba(255,255,255,0.14), transparent 60%)`,
        }}
      />
      {/* Subtle top-edge metallic rim highlight */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-x-0 top-0 h-px bg-gradient-to-r from-transparent via-white/30 to-transparent"
      />
      {children}
    </Tag>
  );
}
