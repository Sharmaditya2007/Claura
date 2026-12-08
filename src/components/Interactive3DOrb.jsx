import React, { useEffect, useRef } from 'react';

/**
 * Interactive 3D monochromatic geodesic orb + orbital rings rendered with
 * real-time 3D perspective projection on a high-DPI HTML5 canvas.
 */
export default function Interactive3DOrb({ className = '' }) {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let animationId;
    let width = 0;
    let height = 0;
    let dpr = Math.min(window.devicePixelRatio || 1, 2);

    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };

    const resize = () => {
      const rect = canvas.getBoundingClientRect();
      width = rect.width;
      height = rect.height;
      dpr = Math.min(window.devicePixelRatio || 1, 2);
      canvas.width = Math.max(1, Math.floor(width * dpr));
      canvas.height = Math.max(1, Math.floor(height * dpr));
      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
    };

    resize();
    window.addEventListener('resize', resize);

    const onPointerMove = (e) => {
      const rect = canvas.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      pointer.targetX = Math.max(-1, Math.min(1, (e.clientX - cx) / 260));
      pointer.targetY = Math.max(-1, Math.min(1, (e.clientY - cy) / 260));
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Build icosahedron vertices & edges
    const phi = (1 + Math.sqrt(5)) / 2;
    const rawVerts = [
      [-1, phi, 0], [1, phi, 0], [-1, -phi, 0], [1, -phi, 0],
      [0, -1, phi], [0, 1, phi], [0, -1, -phi], [0, 1, -phi],
      [phi, 0, -1], [phi, 0, 1], [-phi, 0, -1], [-phi, 0, 1],
    ];
    const vertices = rawVerts.map(([x, y, z]) => {
      const len = Math.hypot(x, y, z);
      return [x / len, y / len, z / len];
    });

    const edges = [];
    for (let i = 0; i < vertices.length; i++) {
      for (let j = i + 1; j < vertices.length; j++) {
        const dist = Math.hypot(
          vertices[i][0] - vertices[j][0],
          vertices[i][1] - vertices[j][1],
          vertices[i][2] - vertices[j][2]
        );
        if (dist < 1.15) edges.push([i, j]);
      }
    }

    // Floating 3D particles
    const particles = Array.from({ length: 36 }, (_, idx) => {
      const theta = (idx / 36) * Math.PI * 2;
      const y = ((idx % 9) - 4) * 0.28;
      const r = 1.35 + (idx % 4) * 0.18;
      return {
        x: Math.cos(theta) * r,
        y,
        z: Math.sin(theta) * r,
        size: 1 + (idx % 3) * 0.6,
      };
    });

    let angleY = 0.4;
    let angleX = 0.25;

    const project = ([x, y, z], ax, ay, scale) => {
      // Rotate Y
      const cosY = Math.cos(ay);
      const sinY = Math.sin(ay);
      const x1 = x * cosY - z * sinY;
      const z1 = x * sinY + z * cosY;
      // Rotate X
      const cosX = Math.cos(ax);
      const sinX = Math.sin(ax);
      const y2 = y * cosX - z1 * sinX;
      const z2 = y * sinX + z1 * cosX;

      const fov = 3.6;
      const factor = fov / (fov + z2);
      return {
        x: width / 2 + x1 * scale * factor,
        y: height / 2 + y2 * scale * factor,
        z: z2,
        factor,
      };
    };

    const draw = () => {
      ctx.clearRect(0, 0, width, height);

      pointer.x += (pointer.targetX - pointer.x) * 0.06;
      pointer.y += (pointer.targetY - pointer.y) * 0.06;

      if (!prefersReducedMotion) {
        angleY += 0.0045;
        angleX += 0.0018;
      }

      const ax = angleX + pointer.y * 0.55;
      const ay = angleY + pointer.x * 0.75;
      const radius = Math.min(width, height) * 0.31;

      // Subtle core glow
      const glow = ctx.createRadialGradient(
        width / 2,
        height / 2,
        radius * 0.1,
        width / 2,
        height / 2,
        radius * 1.45
      );
      glow.addColorStop(0, 'rgba(255, 255, 255, 0.12)');
      glow.addColorStop(0.55, 'rgba(255, 255, 255, 0.03)');
      glow.addColorStop(1, 'rgba(0, 0, 0, 0)');
      ctx.fillStyle = glow;
      ctx.fillRect(0, 0, width, height);

      // Orbital ring
      ctx.save();
      ctx.translate(width / 2, height / 2);
      ctx.rotate(ax * 0.5);
      ctx.scale(1, 0.34);
      ctx.beginPath();
      ctx.arc(0, 0, radius * 1.38, 0, Math.PI * 2);
      ctx.strokeStyle = 'rgba(255, 255, 255, 0.16)';
      ctx.lineWidth = 1;
      ctx.stroke();
      ctx.restore();

      // Project vertices
      const projected = vertices.map((v) => project(v, ax, ay, radius));

      // Draw edges with depth-based opacity
      edges.forEach(([i, j]) => {
        const a = projected[i];
        const b = projected[j];
        const depth = (a.z + b.z) / 2;
        const alpha = Math.max(0.08, Math.min(0.65, 0.38 - depth * 0.24));
        ctx.beginPath();
        ctx.moveTo(a.x, a.y);
        ctx.lineTo(b.x, b.y);
        ctx.strokeStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.lineWidth = 1.1;
        ctx.stroke();
      });

      // Draw vertices
      projected.forEach((p) => {
        const alpha = Math.max(0.2, Math.min(0.95, 0.65 - p.z * 0.35));
        ctx.beginPath();
        ctx.arc(p.x, p.y, 2.2 * p.factor, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      // Draw floating particles
      particles.forEach((pt) => {
        const p = project([pt.x, pt.y, pt.z], ax * 0.6, ay * 1.15, radius);
        const alpha = Math.max(0.08, Math.min(0.6, 0.35 - p.z * 0.2));
        ctx.beginPath();
        ctx.arc(p.x, p.y, pt.size * p.factor, 0, Math.PI * 2);
        ctx.fillStyle = `rgba(255, 255, 255, ${alpha.toFixed(3)})`;
        ctx.fill();
      });

      if (!prefersReducedMotion) {
        animationId = requestAnimationFrame(draw);
      }
    };

    draw();

    return () => {
      cancelAnimationFrame(animationId);
      window.removeEventListener('resize', resize);
      window.removeEventListener('pointermove', onPointerMove);
    };
  }, []);

  return (
    <canvas
      ref={canvasRef}
      aria-hidden="true"
      className={`w-full h-full pointer-events-none select-none ${className}`}
    />
  );
}
