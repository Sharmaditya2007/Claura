import React, { useEffect, useRef } from 'react';

/**
 * Global 3D spatial backdrop:
 * - Volumetric top studio spotlight
 * - Interactive mouse-parallax 3D floating silver particle field
 * - Receding 3D perspective horizon grid
 */
export default function SpatialBackdrop3D() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    if (prefersReducedMotion) return;

    let width = window.innerWidth;
    let height = window.innerHeight;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const resize = () => {
      width = window.innerWidth;
      height = window.innerHeight;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.floor(width * dpr);
      canvas.height = Math.floor(height * dpr);
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };
    resize();
    window.addEventListener('resize', resize);

    const pointer = { x: 0, y: 0, tx: 0, ty: 0 };
    const onMove = (e) => {
      pointer.tx = (e.clientX / width - 0.5) * 2;
      pointer.ty = (e.clientY / height - 0.5) * 2;
    };
    window.addEventListener('pointermove', onMove, { passive: true });

    const count = width < 768 ? 40 : 85;
    const particles = Array.from({ length: count }, () => ({
      x: Math.random() * width,
      y: Math.random() * height,
      z: 0.2 + Math.random() * 0.8,
      vy: -(0.12 + Math.random() * 0.25),
      size: 0.8 + Math.random() * 1.4,
    }));

    let rafId;
    const draw = () => {
      ctx.clearRect(0, 0, width, height);
      pointer.x += (pointer.tx - pointer.x) * 0.04;
      pointer.y += (pointer.ty - pointer.y) * 0.04;

      particles.forEach((p) => {
        p.y += p.vy;
        if (p.y < -10) {
          p.y = height + 10;
          p.x = Math.random() * width;
        }
        const px = p.x - pointer.x * 24 * p.z;
        const py = p.y - pointer.y * 18 * p.z;
        const alpha = 0.12 + p.z * 0.28;
        ctx.beginPath();
        ctx.arc(px, py, p.size * p.z, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      rafId = requestAnimationFrame(draw);
    };
    draw();

    return () => {
      cancelAnimationFrame(rafId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onMove);
    };
  }, []);

  return (
    <div
      aria-hidden="true"
      className="pointer-events-none fixed inset-0 z-0 overflow-hidden bg-black"
    >
      {/* Top volumetric studio spotlight */}
      <div
        className="absolute -top-48 left-1/2 -translate-x-1/2 w-[900px] h-[500px] rounded-full opacity-45 blur-3xl"
        style={{
          background:
            'radial-gradient(ellipse at center, rgba(255,255,255,0.12) 0%, rgba(191,195,200,0.03) 45%, transparent 75%)',
        }}
      />

      {/* Interactive 3D parallax floating silver dust */}
      <canvas ref={canvasRef} className="absolute inset-0 w-full h-full" />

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
