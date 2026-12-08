import React, { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Signature WebGL Three.js liquid-chrome & glass 3D environment:
 * - Organic liquid-chrome sculpted torus-knot + reflective metallic spheres
 * - Translucent physical glass icosahedron + dual chrome orbital rings
 * - Cursor-following dynamic lighting + camera/sculpture parallax
 * - Scroll-driven 3D transformation + particle field
 * - Reduced-motion, offscreen pause, and WebGL fallback support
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

    const width = container.clientWidth || 500;
    const height = container.clientHeight || 500;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
    renderer.setSize(width, height);
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.3;
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0, 7.2);

    // Procedural studio lightboxes for liquid-chrome reflections
    const pmremGenerator = new THREE.PMREMGenerator(renderer);
    const envScene = new THREE.Scene();
    envScene.background = new THREE.Color(0x030303);

    const panelGeo = new THREE.PlaneGeometry(12, 12);
    const brightMat = new THREE.MeshBasicMaterial({ color: 0xffffff, side: THREE.DoubleSide });
    const silverMat = new THREE.MeshBasicMaterial({ color: 0xbfc3c8, side: THREE.DoubleSide });
    const dimMat = new THREE.MeshBasicMaterial({ color: 0x3f3f46, side: THREE.DoubleSide });

    const topPanel = new THREE.Mesh(panelGeo, brightMat);
    topPanel.position.set(0, 7, 1);
    topPanel.rotation.x = Math.PI / 2;
    envScene.add(topPanel);

    const leftPanel = new THREE.Mesh(panelGeo, brightMat);
    leftPanel.position.set(-7, 2, 4);
    leftPanel.lookAt(0, 0, 0);
    envScene.add(leftPanel);

    const rightPanel = new THREE.Mesh(panelGeo, silverMat);
    rightPanel.position.set(7, -2, 3);
    rightPanel.lookAt(0, 0, 0);
    envScene.add(rightPanel);

    const backPanel = new THREE.Mesh(panelGeo, dimMat);
    backPanel.position.set(0, -5, -6);
    backPanel.lookAt(0, 0, 0);
    envScene.add(backPanel);

    const envRT = pmremGenerator.fromScene(envScene, 0.035);
    scene.environment = envRT.texture;

    // Studio key, rim, and cursor-following dynamic light
    const keyLight = new THREE.DirectionalLight(0xffffff, 2.5);
    keyLight.position.set(4, 5, 5);
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0xbfc3c8, 1.8);
    rimLight.position.set(-5, -3, -2);
    scene.add(rimLight);

    const cursorLight = new THREE.PointLight(0xffffff, 2.4, 16);
    cursorLight.position.set(0, 1, 4.5);
    scene.add(cursorLight);

    // Materials
    const liquidChromeMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.98,
      roughness: 0.06,
      envMapIntensity: 1.65,
    });

    const brushedSilverMat = new THREE.MeshStandardMaterial({
      color: 0xbfc3c8,
      metalness: 0.9,
      roughness: 0.22,
      envMapIntensity: 1.3,
    });

    const glassMat = new THREE.MeshPhysicalMaterial({
      color: 0xf5f5f5,
      metalness: 0.05,
      roughness: 0.05,
      transmission: 0.88,
      ior: 1.5,
      thickness: 0.7,
      transparent: true,
      opacity: 0.92,
      clearcoat: 1.0,
    });

    const root = new THREE.Group();
    scene.add(root);

    // Central liquid-chrome organic sculpture
    const knotGeo = new THREE.TorusKnotGeometry(1.18, 0.36, 200, 36, 2, 3);
    const knotMesh = new THREE.Mesh(knotGeo, liquidChromeMat);
    root.add(knotMesh);

    // Translucent glass geometric core/satellite
    const glassGeo = new THREE.IcosahedronGeometry(0.42, 0);
    const glassMesh = new THREE.Mesh(glassGeo, glassMat);
    glassMesh.position.set(-1.95, 0.95, 0.9);
    root.add(glassMesh);

    // Dual chrome orbital rings + counter-rotating wireframe geodesic cage
    const cageGeo = new THREE.IcosahedronGeometry(1.88, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: 0xffffff,
      wireframe: true,
      transparent: true,
      opacity: 0.1,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    root.add(cageMesh);

    const ringGeo1 = new THREE.TorusGeometry(2.15, 0.016, 16, 128);
    const ring1 = new THREE.Mesh(ringGeo1, brushedSilverMat);
    ring1.rotation.x = Math.PI * 0.36;
    ring1.rotation.y = Math.PI * 0.14;
    root.add(ring1);

    const ringGeo2 = new THREE.TorusGeometry(2.48, 0.012, 16, 128);
    const ring2 = new THREE.Mesh(ringGeo2, liquidChromeMat);
    ring2.rotation.x = -Math.PI * 0.3;
    ring2.rotation.y = -Math.PI * 0.24;
    root.add(ring2);

    const ringGeo3 = new THREE.TorusGeometry(2.75, 0.008, 16, 128);
    const ring3 = new THREE.Mesh(ringGeo3, brushedSilverMat);
    ring3.rotation.x = Math.PI * 0.52;
    ring3.rotation.y = -Math.PI * 0.12;
    root.add(ring3);

    // Reflective metallic spheres & geometric satellites with distinct speeds
    const sphereGeoLarge = new THREE.SphereGeometry(0.22, 32, 32);
    const sphereGeoSmall = new THREE.SphereGeometry(0.11, 24, 24);
    const octaGeo = new THREE.OctahedronGeometry(0.16, 0);

    const satellites = [
      { mesh: new THREE.Mesh(sphereGeoLarge, liquidChromeMat), pos: [2.15, -0.85, 0.75], speed: 0.9, phase: 0.4 },
      { mesh: new THREE.Mesh(sphereGeoSmall, brushedSilverMat), pos: [-1.55, -1.35, 0.35], speed: 1.3, phase: 1.8 },
      { mesh: new THREE.Mesh(octaGeo, liquidChromeMat), pos: [1.75, 1.4, -0.45], speed: 1.05, phase: 2.7 },
      { mesh: new THREE.Mesh(sphereGeoSmall, liquidChromeMat), pos: [0.3, 2.05, 0.2], speed: 1.45, phase: 3.5 },
    ];

    satellites.forEach((s) => {
      s.mesh.position.set(...s.pos);
      root.add(s.mesh);
    });

    // Subtle depth particle system
    const particleCount = 120;
    const positions = new Float32Array(particleCount * 3);
    for (let i = 0; i < particleCount; i++) {
      positions[i * 3] = (Math.random() - 0.5) * 9.5;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 7.0;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 6.0;
    }
    const particleGeo = new THREE.BufferGeometry();
    particleGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMat = new THREE.PointsMaterial({
      color: 0xf5f5f5,
      size: 0.028,
      transparent: true,
      opacity: 0.42,
    });
    const particles = new THREE.Points(particleGeo, particleMat);
    scene.add(particles);

    // Pointer & Scroll tracking
    const pointer = { x: 0, y: 0, targetX: 0, targetY: 0 };
    let scrollFactor = 0;

    const onPointerMove = (e) => {
      pointer.targetX = (e.clientX / window.innerWidth - 0.5) * 2;
      pointer.targetY = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      scrollFactor = Math.min(1.5, window.scrollY / 600);
    };

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });

    const handleResize = () => {
      if (!container) return;
      const w = container.clientWidth || 500;
      const h = container.clientHeight || 500;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', handleResize);

    // Pause rendering when offscreen
    let isVisible = true;
    const observer = new IntersectionObserver(
      ([entry]) => {
        isVisible = entry.isIntersecting;
      },
      { threshold: 0.02 }
    );
    observer.observe(container);

    let animId;
    const clock = new THREE.Clock();

    const animate = () => {
      animId = requestAnimationFrame(animate);
      if (!isVisible) return;

      const t = clock.getElapsedTime();
      pointer.x += (pointer.targetX - pointer.x) * 0.055;
      pointer.y += (pointer.targetY - pointer.y) * 0.055;

      // Dynamic cursor-following light
      cursorLight.position.x = pointer.x * 3.8;
      cursorLight.position.y = -pointer.y * 2.8 + 0.8;

      if (!prefersReducedMotion) {
        knotMesh.rotation.y = t * 0.25 + pointer.x * 0.6 + scrollFactor * 0.9;
        knotMesh.rotation.x = t * 0.14 + pointer.y * 0.45 + scrollFactor * 0.4;

        glassMesh.position.x = Math.cos(t * 0.45) * 2.15;
        glassMesh.position.y = 0.45 + Math.sin(t * 0.85) * 0.35;
        glassMesh.position.z = Math.sin(t * 0.45) * 1.15;
        glassMesh.rotation.x = t * 0.42;
        glassMesh.rotation.y = t * 0.55;

        ring1.rotation.z = t * 0.18 + scrollFactor * 0.3;
        ring2.rotation.z = -t * 0.14 - scrollFactor * 0.25;
        ring3.rotation.y = t * 0.12;
        ring3.rotation.z = t * 0.09;
        cageMesh.rotation.y = -t * 0.12;
        cageMesh.rotation.x = t * 0.08;
        particles.rotation.y = t * 0.03;
        cursorLight.intensity = 2.4 + Math.sin(t * 2.1) * 0.45;
        root.position.y = Math.sin(t * 0.9) * 0.14;

        satellites.forEach((s) => {
          s.mesh.position.y = s.pos[1] + Math.sin(t * s.speed + s.phase) * 0.2;
          s.mesh.rotation.x = t * 0.45 * s.speed;
          s.mesh.rotation.y = t * 0.55 * s.speed;
        });
      }

      // Subtle camera & root parallax + scroll depth transformation
      camera.position.x = pointer.x * 0.4;
      camera.position.y = -pointer.y * 0.28 - scrollFactor * 0.35;
      camera.lookAt(0, 0, 0);

      root.rotation.y = pointer.x * 0.26;
      root.rotation.x = pointer.y * 0.18;
      const scale = Math.max(0.82, 1 - scrollFactor * 0.12);
      root.scale.setScalar(scale);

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
      window.removeEventListener('scroll', onScroll);
      window.removeEventListener('resize', handleResize);

      knotGeo.dispose();
      glassGeo.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      ringGeo1.dispose();
      ringGeo2.dispose();
      ringGeo3.dispose();
      sphereGeoLarge.dispose();
      sphereGeoSmall.dispose();
      octaGeo.dispose();
      particleGeo.dispose();
      panelGeo.dispose();
      liquidChromeMat.dispose();
      brushedSilverMat.dispose();
      glassMat.dispose();
      particleMat.dispose();
      brightMat.dispose();
      silverMat.dispose();
      dimMat.dispose();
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
        <div className="w-48 h-48 rounded-full border border-white/25 bg-gradient-to-br from-white/20 via-zinc-900 to-black shadow-[0_0_80px_rgba(255,255,255,0.16)]" />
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
