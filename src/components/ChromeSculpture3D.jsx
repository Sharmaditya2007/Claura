import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * WebGL Three.js metallic chrome & glossy white abstract 3D sculpture
 * with procedural studio reflections, floating geometry, particles,
 * mouse-responsive parallax, and reduced-motion / offscreen optimization.
 */
export default function ChromeSculpture3D({ className = '' }) {
  const containerRef = useRef(null);
  const [webglFailed, setWebglFailed] = useState(false);

  useEffect(() => {
    const container = containerRef.current;
    if (!container) return;

    const prefersReducedMotion =
      typeof window !== 'undefined' &&
      window.matchMedia('(prefers-reduced-motion: reduce)').matches;

    let renderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 400;
    const height = container.clientHeight || 400;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.25;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(42, width / height, 0.1, 100);
    camera.position.set(0, 0, 5.8);

    // Procedural studio lightboxes for authentic chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x050505);

    const panelGeo = new THREE.PlaneGeometry(10, 10);
    const brightMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const softMat = new THREE.MeshBasicMaterial({ color: 0x999999, side: THREE.DoubleSide });

    const topPanel = new THREE.Mesh(panelGeo, brightMat);
    topPanel.position.set(0, 6, 0);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const leftPanel = new THREE.Mesh(panelGeo, brightMat);
    leftPanel.position.set(-7, 2, 3);
    leftPanel.lookAt(0, 0, 0);
    envScene.add(leftPanel);

    const rightPanel = new THREE.Mesh(panelGeo, softMat);
    rightPanel.position.set(7, -2, 2);
    rightPanel.lookAt(0, 0, 0);
    envScene.add(rightPanel);

    const envRT = pmremGenerator.fromScene(envScene, 0.04);
    scene.environment = envRT.texture;

    // Studio key & rim lights
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.4);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xd4d4d8, 1.6);
    rimLight.position.set(-5, -3, -2);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0xffffff, 1.2, 18);
    fillLight.position.set(0, 2, 4);
    scene.add(fillLight);

    // Materials
    const chromeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.96,
      roughness: 0.08,
      envMapIntensity: 1.5,
    });

    const glossyWhiteMat = new THREE.MeshPhysicalMaterial({
      color: 0xf4f4f5,
      metalness: 0.15,
      roughness: 0.12,
      clearcoat: 1.0,
      clearcoatRoughness: 0.08,
    });

    const darkChromeMat = new THREE.MeshStandardMaterial({
      color: 0x3f3f46,
      metalness: 0.92,
      roughness: 0.18,
      envMapIntensity: 1.3,
    });

    // Root group for mouse parallax
    const root = new THREE.Group();
    scene.add(root);

    // Central abstract liquid-chrome torus-knot sculpture
    const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.34, 180, 32, 2, 3);
    const knotMesh = new THREE.Mesh(knotGeo, chromeMat);
    root.add(knotMesh);

    // Sleek orbital rings
    const ringGeo1 = new THREE.TorusGeometry(2.05, 0.018, 16, 120);
    const ring1 = new THREE.Mesh(ringGeo1, darkChromeMat);
    ring1.rotation.x = Math.PI * 0.38;
    ring1.rotation.y = Math.PI * 0.15;
    root.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.35, 0.012, 16, 120);
    const ring2 = new THREE.Mesh(ringGeo2, chromeMat);
    ring2.rotation.x = -Math.PI * 0.32;
    ring2.rotation.y = -Math.PI * 0.22;
    root.add(ring2);

    // Floating geometric satellites
    const floaters = [];
    const floaterGeos = [
      new THREE.OctahedronGeometry(0.18, 0),
      new THREE.IcosahedronGeometry(0.15, 0),
      new THREE.TetrahedronGeometry(0.16, 0),
      new THREE.OctahedronGeometry(0.12, 0),
    ];
    const floaterPositions = [
      [-2.1, 1.15, 0.6],
      [2.2, -0.95, 0.8],
      [-1.7, -1.35, -0.4],
      [1.85, 1.35, -0.5],
    ];

    floaterGeos.forEach((geo, idx) => {
      const mat = idx % 2 === 0 ? glossyWhiteMat : chromeMat;
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set(...floaterPositions[idx]);
      root.add(mesh);
      floaters.push({
        mesh,
        baseY: floaterPositions[idx][1],
        speed: 0.8 + idx * 0.25,
        phase: idx * 1.4,
      });
    });

    // Subtle particle field
    const particleCount = 90;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 8;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 6;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 5;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xffffff,
      size: 0.03,
      transparent: true,
      opacity: 0.45,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Mouse tracking
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    window.addEventListener('pointermove', onPointerMove, { passive: true });

    // Resize observer
    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 400;
      const h = container.clientHeight || 400;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Pause when offscreen for performance
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.05 }
    );
    observer.observe(container);

    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      pointer.x += (pointer.targetX - pointer.x) * 0.05;
      pointer.y += (pointer.targetY - pointer.y) * 0.05;

      if (!prefersReducedMotion) {
        knotMesh.rotation.y = t * 0.28 + pointer.x * 0.55;
        knotMesh.rotation.x = t * 0.16 + pointer.y * 0.45;
        ring1.rotation.z = t * 0.18;
        ring2.rotation.z = -t * 0.14;
        particles.rotation.y = t * 0.03;

        floaters.forEach((f) => {
          f.mesh.position.y = f.baseY + Math.sin(t * f.speed + f.phase) * 0.18;
          f.mesh.rotation.x = t * 0.5;
          f.mesh.rotation.y = t * 0.6;
        });
      }

      root.rotation.y = pointer.x * 0.28;
      root.rotation.x = pointer.y * 0.2;

      renderer.render(scene, camera);
    };

    if (prefersReducedMotion) {
      renderer.render(scene, camera);
    } else {
      animate();
    }

    return () => {
      cancelAnimationFrame(animId);
      observer.disconnect();
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('resize', handleResize);

      knotGeo.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      floaterGeos.forEach((g) => g.dispose());
      particleGeo.dispose();
      panelGeo.dispose();
      chromeMat.dispose();
      glossyWhiteMat.dispose();
      darkChromeMat.dispose();
      particleMat.dispose();
      brightMat.dispose();
      softMat.dispose();
      envRT.dispose();
      pmremGenerator.dispose();
      renderer.dispose();

      if (renderer.domElement && renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  if (webglFailed) {
    return (
      <div
        aria-hidden="true"
        className={`flex items-center justify-center ${className}`}
      >
        <div className="w-40 h-40 rounded-full border border-white/25 bg-gradient-to-br from-white/15 via-zinc-900 to-black shadow-[0_0_60px_rgba(255,255,255,0.12)]" />
      </div>
    );
  }

  return (
    <div
      ref={containerRef}
      aria-hidden="true"
      className={`w-full h-full pointer-events-none select-none ${className}`}
    />
  );
}
