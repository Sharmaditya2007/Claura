import React, { useRef, useState } from 'react';

/**
 * 3D perspective tilt card with subtle mouse-tracking specular sheen.
 * Preserves all existing children, click handlers, and accessibility.
 */
export default function TiltCard({ children, className = '', onClick, maxTilt = 5 }) {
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
      transform: `perspective(1000px) rotateX(${rotateX.toFixed(2)}deg) rotateY(${rotateY.toFixed(2)}deg) translateZ(4px)`,
      transition: 'transform 0.12s ease-out',
    });
    setSheen({ x: px * 100, y: py * 100, opacity: 1 });
  };

  const handleMouseLeave = () => {
    setStyle({
      transform: 'perspective(1000px) rotateX(0deg) rotateY(0deg) translateZ(0px)',
      transition: 'transform 0.45s cubic-bezier(0.22, 1, 0.36, 1)',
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
      style={style}
      className={`relative overflow-hidden will-change-transform ${className}`}
    >
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 transition-opacity duration-300"
        style={{
          opacity: sheen.opacity,
          background: `radial-gradient(360px circle at ${sheen.x}% ${sheen.y}%, rgba(255,255,255,0.07), transparent 60%)`,
        }}
      />
      {children}
    </Tag>
  );
}
