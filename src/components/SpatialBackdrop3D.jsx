import React from 'react';

/**
 * Pure-CSS 3D spatial backdrop: volumetric top studio light + receding 3D perspective floor grid
 * so every page sits inside a cohesive dark 3D environment.
 */
export default function SpatialBackdrop3D() {
  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
    >
      {/* Top volumetric studio spotlight */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-40 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.11) 0%, rgba(191,195,200,0.03) 45%, transparent 75%)',
        }}
      />

      {/* Bottom 3D perspective horizon grid */}
      <div
        className="absolute inset-x-0 bottom-0 h-[45vh] opacity-[0.16]"
        style={{
          backgroundImage:
            'linear-gradient(to right, rgba(255,255,255,0.18) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.18) 1px, transparent 1px)',
          backgroundSize: '56px 56px',
          transform: 'perspective(540px) rotateX(70deg) scale(1.5)',
          transformOrigin: 'bottom center',
          maskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, transparent 90%)',
          WebkitMaskImage: 'linear-gradient(to top, rgba(0,0,0,1) 0%, transparent 90%)',
        }}
      />
    </div>
  );
}
