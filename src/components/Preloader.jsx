import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import gsap from 'gsap';
import './Preloader.css';

function createGlowTexture() {
  const size = 128;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const grad = ctx.createRadialGradient(size / 2, size / 2, 0, size / 2, size / 2, size / 2);
  grad.addColorStop(0, 'rgba(255, 255, 255, 1)');
  grad.addColorStop(0.22, 'rgba(245, 245, 245, 0.85)');
  grad.addColorStop(0.5, 'rgba(192, 192, 192, 0.24)');
  grad.addColorStop(1, 'rgba(0, 0, 0, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

function sampleLogoTargets(count, worldWidth) {
  const canvas = document.createElement('canvas');
  canvas.width = 640;
  canvas.height = 160;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#000';
  ctx.fillRect(0, 0, canvas.width, canvas.height);
  ctx.fillStyle = '#fff';
  ctx.font = '700 84px Inter, -apple-system, BlinkMacSystemFont, sans-serif';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  ctx.fillText('C L A R I O', canvas.width / 2, canvas.height / 2);

  const imgData = ctx.getImageData(0, 0, canvas.width, canvas.height).data;
  const points = [];
  const step = 3;
  for (let y = 0; y < canvas.height; y += step) {
    for (let x = 0; x < canvas.width; x += step) {
      const alpha = imgData[(y * canvas.width + x) * 4];
      if (alpha > 128) {
        const nx = (x / canvas.width - 0.5) * worldWidth;
        const ny = -(y / canvas.height - 0.5) * (worldWidth * 0.25);
        points.push([nx, ny, (Math.random() - 0.5) * 0.16]);
      }
    }
  }

  const targets = new Float32Array(count * 3);
  for (let i = 0; i < count; i++) {
    const pt = points.length ? points[i % points.length] : [0, 0, 0];
    targets[i * 3] = pt[0] + (Math.random() - 0.5) * 0.04;
    targets[i * 3 + 1] = pt[1] + (Math.random() - 0.5) * 0.04;
    targets[i * 3 + 2] = pt[2];
  }
  return targets;
}

export default function Preloader() {
  const containerRef = useRef(null);
  const flashRef = useRef(null);
  const waveRef = useRef(null);
  const logoRef = useRef(null);

  const [isExiting, setIsExiting] = useState(false);
  const [isMounted, setIsMounted] = useState(true);
  const [soundEnabled, setSoundEnabled] = useState(false);
  const audioCtxRef = useRef(null);

  const toggleSound = () => {
    setSoundEnabled((prev) => {
      const next = !prev;
      if (next && !audioCtxRef.current && typeof window !== 'undefined') {
        try {
          const AudioCtx = window.AudioContext || window.webkitAudioContext;
          if (AudioCtx) {
            const ctx = new AudioCtx();
            const osc = ctx.createOscillator();
            const gain = ctx.createGain();
            osc.type = 'sine';
            osc.frequency.setValueAtTime(64, ctx.currentTime);
            gain.gain.setValueAtTime(0.03, ctx.currentTime);
            osc.connect(gain);
            gain.connect(ctx.destination);
            osc.start();
            audioCtxRef.current = { ctx, osc, gain };
          }
        } catch {
          // ignore audio failure
        }
      } else if (!next && audioCtxRef.current) {
        try {
          audioCtxRef.current.osc.stop();
          audioCtxRef.current.ctx.close();
          audioCtxRef.current = null;
        } catch {
          // ignore
        }
      }
      return next;
    });
  };

  useEffect(() => {
    const previousOverflow = document.body.style.overflow;
    document.body.style.overflow = 'hidden';

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let unmountTimer;
    const finishPreloader = () => {
      setIsExiting(true);
      document.body.style.overflow = previousOverflow;
      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.osc.stop();
          audioCtxRef.current.ctx.close();
          audioCtxRef.current = null;
        } catch {
          // ignore
        }
      }
      unmountTimer = setTimeout(() => setIsMounted(false), 680);
    };

    if (prefersReducedMotion) {
      const t = setTimeout(finishPreloader, 350);
      return () => {
        clearTimeout(t);
        clearTimeout(unmountTimer);
        document.body.style.overflow = previousOverflow;
      };
    }

    const container = containerRef.current;
    if (!container) return;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance',
      });
    } catch {
      const t = setTimeout(finishPreloader, 900);
      return () => {
        clearTimeout(t);
        clearTimeout(unmountTimer);
        document.body.style.overflow = previousOverflow;
      };
    }

    const isMobile = window.innerWidth < 768;
    const width = window.innerWidth;
    const height = window.innerHeight;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.setClearColor(0x000000, 1);
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(50, width / height, 0.1, 100);
    camera.position.set(0, 0, 11.5);

    const glowTexture = createGlowTexture();

    // 1. Multi-depth cosmic starfield
    const starCount = isMobile ? 950 : 2200;
    const starPos = new Float32Array(starCount * 3);
    for (let i = 0; i < starCount; i++) {
      starPos[i * 3] = (Math.random() - 0.5) * 34;
      starPos[i * 3 + 1] = (Math.random() - 0.5) * 24;
      starPos[i * 3 + 2] = -32 + Math.random() * 36;
    }
    const starGeo = new THREE.BufferGeometry();
    starGeo.setAttribute('position', new THREE.BufferAttribute(starPos, 3));
    const starMat = new THREE.PointsMaterial({
      color: 0xf5f5f5,
      size: isMobile ? 0.08 : 0.065,
      map: glowTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const starField = new THREE.Points(starGeo, starMat);
    scene.add(starField);

    // 2. Central awakening core light
    const coreSpriteMat = new THREE.SpriteMaterial({
      map: glowTexture,
      color: 0xffffff,
      transparent: true,
      opacity: 0.25,
      blending: THREE.AdditiveBlending,
    });
    const coreSprite = new THREE.Sprite(coreSpriteMat);
    coreSprite.scale.set(0.5, 0.5, 1);
    scene.add(coreSprite);

    // 3. Five major orbiting stars + silver light trails
    const majorCount = 5;
    const trailLength = 26;
    const majorStars = [];
    for (let i = 0; i < majorCount; i++) {
      const spriteMat = new THREE.SpriteMaterial({
        map: glowTexture,
        color: 0xffffff,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const sprite = new THREE.Sprite(spriteMat);
      sprite.scale.set(0.85, 0.85, 1);
      scene.add(sprite);

      const trailPositions = new Float32Array(trailLength * 3);
      const trailGeo = new THREE.BufferGeometry();
      trailGeo.setAttribute('position', new THREE.BufferAttribute(trailPositions, 3));
      const trailMat = new THREE.LineBasicMaterial({
        color: 0xc0c0c0,
        transparent: true,
        opacity: 0,
        blending: THREE.AdditiveBlending,
      });
      const trail = new THREE.Line(trailGeo, trailMat);
      scene.add(trail);

      majorStars.push({
        sprite,
        spriteMat,
        trail,
        trailGeo,
        trailMat,
        trailPositions,
        baseAngle: (i / majorCount) * Math.PI * 2,
        orbitRadius: 3.4 + (i % 3) * 0.85,
        speed: 1.05 + (i % 2) * 0.35,
        zTilt: (i - 2) * 0.35,
      });
    }

    // 4. Radial shockwave ring
    const shockGeo = new THREE.RingGeometry(0.18, 0.28, 96);
    const shockMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      side: THREE.DoubleSide,
      transparent: true,
      opacity: 0,
      blending: THREE.AdditiveBlending,
    });
    const shockwave = new THREE.Mesh(shockGeo, shockMat);
    scene.add(shockwave);

    // 5. Explosion & CLARIO logo morphing particle system
    const morphCount = isMobile ? 900 : 1800;
    const morphPos = new Float32Array(morphCount * 3);
    const explodeDirs = new Float32Array(morphCount * 3);
    const explodeSpeeds = new Float32Array(morphCount);

    for (let i = 0; i < morphCount; i++) {
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      explodeDirs[i * 3] = Math.sin(phi) * Math.cos(theta);
      explodeDirs[i * 3 + 1] = Math.sin(phi) * Math.sin(theta);
      explodeDirs[i * 3 + 2] = Math.cos(phi);
      explodeSpeeds[i] = 2.6 + Math.random() * 4.8;
    }

    const logoTargets = sampleLogoTargets(morphCount, isMobile ? 5.6 : 7.6);
    const morphGeo = new THREE.BufferGeometry();
    morphGeo.setAttribute('position', new THREE.BufferAttribute(morphPos, 3));
    const morphMat = new THREE.PointsMaterial({
      color: 0xf5f5f5,
      size: isMobile ? 0.11 : 0.085,
      map: glowTexture,
      transparent: true,
      opacity: 0,
      depthWrite: false,
      blending: THREE.AdditiveBlending,
    });
    const morphPoints = new THREE.Points(morphGeo, morphMat);
    scene.add(morphPoints);

    // GSAP-driven state object for exact 6-scene timing (0s -> 4.8s)
    const animState = {
      camZ: 11.5,
      starOpacity: 0,
      coreScale: 0.45,
      coreOpacity: 0.25,
      orbitFactor: 0,
      orbitSpeedMult: 1,
      gravityPull: 0, // 0 = full orbit, 1 = collapsed at center
      majorOpacity: 0,
      trailOpacity: 0,
      explosionProgress: 0, // 0 -> 1 outward burst
      morphProgress: 0, // 0 -> 1 pull into CLARIO
      morphOpacity: 0,
      shockScale: 0.2,
      shockOpacity: 0,
    };

    const tl = gsap.timeline();

    // Scene 1 (0 - 0.8s): Awakening the Universe
    tl.to(animState, {
      starOpacity: 0.85,
      coreScale: 1.35,
      coreOpacity: 0.85,
      camZ: 10.6,
      duration: 0.8,
      ease: 'power2.out',
    }, 0);

    // Scene 2 (0.8 - 1.8s): Stellar Formation
    tl.to(animState, {
      majorOpacity: 1,
      trailOpacity: 0.55,
      orbitFactor: 1,
      duration: 1.0,
      ease: 'power2.inOut',
    }, 0.8);

    // Scene 3 (1.8 - 2.7s): Gravitational Attraction
    tl.to(animState, {
      gravityPull: 1,
      orbitSpeedMult: 3.4,
      trailOpacity: 0.9,
      camZ: 8.6,
      coreScale: 2.2,
      duration: 0.9,
      ease: 'power3.in',
    }, 1.8);

    // Scene 4 (2.7 - 3.2s): The Ultimate Collision
    tl.set(animState, { majorOpacity: 0, trailOpacity: 0, coreOpacity: 0 }, 2.7);
    if (flashRef.current) {
      tl.to(flashRef.current, { opacity: 0.95, duration: 0.08, ease: 'power4.out' }, 2.7)
        .to(flashRef.current, { opacity: 0, duration: 0.42, ease: 'power2.out' }, 2.78);
    }
    tl.to(animState, {
      shockOpacity: 0.9,
      shockScale: 22,
      duration: 0.55,
      ease: 'power3.out',
    }, 2.7)
      .to(animState, { shockOpacity: 0, duration: 0.3, ease: 'power2.out' }, 2.95)
      .to(animState, {
        morphOpacity: 1,
        explosionProgress: 1,
        camZ: 9.8,
        duration: 0.5,
        ease: 'power3.out',
      }, 2.7);

    // Scene 5 (3.2 - 4.2s): Formation of CLARIO
    tl.to(animState, {
      morphProgress: 1,
      duration: 0.9,
      ease: 'power3.inOut',
    }, 3.2);
    if (logoRef.current) {
      tl.to(logoRef.current, {
        opacity: 1,
        scale: 1,
        duration: 0.65,
        ease: 'power2.out',
      }, 3.55);
    }

    // Scene 6 (4.2 - 4.8s): Cinematic Website Reveal
    if (waveRef.current) {
      tl.to(waveRef.current, {
        opacity: 0.8,
        scale: 18,
        duration: 0.6,
        ease: 'power2.out',
      }, 4.2)
        .to(waveRef.current, { opacity: 0, duration: 0.25 }, 4.55);
    }
    tl.to(animState, {
      starOpacity: 0,
      morphOpacity: 0,
      duration: 0.5,
      ease: 'power2.inOut',
    }, 4.25)
      .call(finishPreloader, null, 4.75);

    // Hard safety cap so preloader never blocks indefinitely
    const safetyTimer = setTimeout(finishPreloader, 5600);

    const clock = new THREE.Clock();
    let rafId;

    const renderLoop = () => {
      rafId = requestAnimationFrame(renderLoop);
      const t = clock.getElapsedTime();

      camera.position.z = animState.camZ;
      starMat.opacity = animState.starOpacity;
      starField.rotation.z = t * 0.015;

      coreSpriteMat.opacity = animState.coreOpacity;
      coreSprite.scale.setScalar(animState.coreScale + Math.sin(t * 5) * 0.08);

      // Update orbiting stars & trails
      majorStars.forEach((s) => {
        s.spriteMat.opacity = animState.majorOpacity;
        s.trailMat.opacity = animState.trailOpacity;

        const r = s.orbitRadius * animState.orbitFactor * (1 - animState.gravityPull);
        const angle = s.baseAngle + t * s.speed * animState.orbitSpeedMult;
        const x = Math.cos(angle) * r;
        const y = Math.sin(angle) * r * 0.68;
        const z = Math.sin(angle * 0.7) * s.zTilt * (1 - animState.gravityPull);

        s.sprite.position.set(x, y, z);

        // Shift trail positions
        for (let k = trailLength - 1; k > 0; k--) {
          s.trailPositions[k * 3] = s.trailPositions[(k - 1) * 3];
          s.trailPositions[k * 3 + 1] = s.trailPositions[(k - 1) * 3 + 1];
          s.trailPositions[k * 3 + 2] = s.trailPositions[(k - 1) * 3 + 2];
        }
        s.trailPositions[0] = x;
        s.trailPositions[1] = y;
        s.trailPositions[2] = z;
        s.trailGeo.attributes.position.needsUpdate = true;
      });

      // Update shockwave
      shockMat.opacity = animState.shockOpacity;
      shockwave.scale.setScalar(animState.shockScale);

      // Update explosion -> logo morph particles
      morphMat.opacity = animState.morphOpacity;
      if (animState.morphOpacity > 0.01) {
        const exp = animState.explosionProgress;
        const m = animState.morphProgress;
        for (let i = 0; i < morphCount; i++) {
          const ex = explodeDirs[i * 3] * explodeSpeeds[i] * exp;
          const ey = explodeDirs[i * 3 + 1] * explodeSpeeds[i] * exp;
          const ez = explodeDirs[i * 3 + 2] * explodeSpeeds[i] * exp;

          const tx = logoTargets[i * 3];
          const ty = logoTargets[i * 3 + 1];
          const tz = logoTargets[i * 3 + 2];

          morphPos[i * 3] = ex + (tx - ex) * m;
          morphPos[i * 3 + 1] = ey + (ty - ey) * m;
          morphPos[i * 3 + 2] = ez + (tz - ez) * m;
        }
        morphGeo.attributes.position.needsUpdate = true;
      }

      renderer.render(scene, camera);
    };

    renderLoop();

    const handleResize = () => {
      const w = window.innerWidth;
      const h = window.innerHeight;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    return () => {
      cancelAnimationFrame(rafId);
      clearTimeout(safetyTimer);
      clearTimeout(unmountTimer);
      tl.kill();
      window.removeEventListener('resize', handleResize);
      document.body.style.overflow = previousOverflow;

      if (audioCtxRef.current) {
        try {
          audioCtxRef.current.osc.stop();
          audioCtxRef.current.ctx.close();
          audioCtxRef.current = null;
        } catch {
          // ignore
        }
      }

      starGeo.dispose();
      starMat.dispose();
      coreSpriteMat.dispose();
      shockGeo.dispose();
      shockMat.dispose();
      morphGeo.dispose();
      morphMat.dispose();
      majorStars.forEach((s) => {
        s.spriteMat.dispose();
        s.trailGeo.dispose();
        s.trailMat.dispose();
      });
      glowTexture.dispose();
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (!isMounted) return null;

  return (
    <div
      className={`clario-stellar-preloader ${isExiting ? 'clario-stellar-preloader--exit' : ''}`}
      role="status"
      aria-live="polite"
      aria-label="Loading Clario"
    >
      <div ref={containerRef} className="clario-stellar-preloader__canvas" />
      <div ref={flashRef} className="clario-stellar-preloader__flash" aria-hidden="true" />
      <div ref={waveRef} className="clario-stellar-preloader__reveal-wave" aria-hidden="true" />

      <div ref={logoRef} className="clario-stellar-preloader__logo-layer">
        <div className="clario-stellar-preloader__logo-glow" aria-hidden="true" />
        <div className="clario-stellar-preloader__brand">CLARIO</div>
        <div className="clario-stellar-preloader__tagline">DISCOVER YOUR VOICE.</div>
      </div>

      <div className="clario-stellar-preloader__controls">
        <button
          type="button"
          onClick={toggleSound}
          className="clario-stellar-preloader__btn"
        >
          Sound: {soundEnabled ? 'On' : 'Muted'}
        </button>
      </div>
    </div>
  );
}
