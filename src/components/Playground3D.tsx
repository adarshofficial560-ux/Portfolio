import React, { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

export const Playground3D: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;

    const reducedMotion = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
    const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environment = envTex;

    const camera = new THREE.PerspectiveCamera(34, 1, 0.1, 100);
    camera.position.set(0, 0, 7.6);

    const root = new THREE.Group();
    scene.add(root);

    // Core glossy cobalt TorusKnot
    const knotGeo = new THREE.TorusKnotGeometry(1.12, 0.34, 160, 28, 2, 3);
    const knotMat = new THREE.MeshPhysicalMaterial({
      color: '#1f30ff',
      metalness: 0.65,
      roughness: 0.14,
      clearcoat: 1,
      clearcoatRoughness: 0.06,
      iridescence: 0.55,
    });
    const knotMesh = new THREE.Mesh(knotGeo, knotMat);
    root.add(knotMesh);

    // Wireframe orbital icosahedron cage
    const cageGeo = new THREE.IcosahedronGeometry(2.15, 1);
    const cageMat = new THREE.MeshBasicMaterial({
      color: '#8f9bff',
      wireframe: true,
      transparent: true,
      opacity: 0.24,
    });
    const cageMesh = new THREE.Mesh(cageGeo, cageMat);
    root.add(cageMesh);

    // Orbiting satellite nodes
    const satGeo = new THREE.OctahedronGeometry(0.18, 0);
    const satMat = new THREE.MeshPhysicalMaterial({
      color: '#f4f2ee',
      metalness: 0.3,
      roughness: 0.15,
      emissive: '#1f30ff',
      emissiveIntensity: 0.45,
    });
    const satellites: THREE.Mesh[] = [];
    for (let i = 0; i < 4; i++) {
      const m = new THREE.Mesh(satGeo, satMat);
      root.add(m);
      satellites.push(m);
    }

    // Studio lighting
    const key = new THREE.DirectionalLight('#ffffff', 2.4);
    key.position.set(4, 5, 6);
    const rim = new THREE.PointLight('#8f9bff', 45, 30);
    rim.position.set(-4, -3, 3);
    const warmAccent = new THREE.PointLight('#ff425e', 18, 20);
    warmAccent.position.set(3, -3, 2);
    scene.add(key, rim, warmAccent, new THREE.AmbientLight('#ffffff', 0.45));

    const handleResize = () => {
      const { clientWidth, clientHeight } = canvas;
      if (!clientWidth || !clientHeight) return;
      renderer.setSize(clientWidth, clientHeight, false);
      camera.aspect = clientWidth / clientHeight;
      camera.updateProjectionMatrix();
    };
    handleResize();
    const ro = new ResizeObserver(handleResize);
    ro.observe(canvas);

    let dragging = false;
    let lastX = 0;
    let lastY = 0;
    let velX = 0.35;
    let velY = 0.55;
    let pointerTiltX = 0;
    let pointerTiltY = 0;

    const onDown = (e: PointerEvent) => {
      dragging = true;
      lastX = e.clientX;
      lastY = e.clientY;
      canvas.setPointerCapture(e.pointerId);
    };

    const onMove = (e: PointerEvent) => {
      const rect = canvas.getBoundingClientRect();
      pointerTiltY = ((e.clientX - (rect.left + rect.width / 2)) / Math.max(1, rect.width)) * 0.6;
      pointerTiltX = ((e.clientY - (rect.top + rect.height / 2)) / Math.max(1, rect.height)) * 0.6;

      if (dragging) {
        const dx = e.clientX - lastX;
        const dy = e.clientY - lastY;
        lastX = e.clientX;
        lastY = e.clientY;
        velY = dx * 0.035;
        velX = dy * 0.035;
        root.rotation.y += dx * 0.012;
        root.rotation.x += dy * 0.012;
      }
    };

    const onUp = (e: PointerEvent) => {
      if (!dragging) return;
      dragging = false;
      if (canvas.hasPointerCapture(e.pointerId)) {
        canvas.releasePointerCapture(e.pointerId);
      }
    };

    canvas.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);

    const clock = new THREE.Clock();
    let rafId = 0;

    const tick = () => {
      rafId = requestAnimationFrame(tick);
      const dt = Math.min(clock.getDelta(), 0.05);
      const t = clock.elapsedTime;

      if (!dragging && !reducedMotion) {
        velY += (0.45 - velY) * dt * 1.4;
        velX += (0.15 - velX) * dt * 1.4;
        root.rotation.y += velY * dt;
        root.rotation.x += velX * dt * 0.4;
      }

      knotMesh.rotation.z = reducedMotion ? 0 : t * 0.18;
      cageMesh.rotation.y = reducedMotion ? 0 : -t * 0.25;
      cageMesh.rotation.x = pointerTiltX * 0.7;
      cageMesh.rotation.z = pointerTiltY * 0.7;

      satellites.forEach((sat, idx) => {
        const angle = (reducedMotion ? 0 : t * 0.9) + (idx * Math.PI) / 2;
        sat.position.set(
          Math.cos(angle) * 2.25,
          Math.sin(angle * 1.3) * 0.85,
          Math.sin(angle) * 2.25
        );
        sat.rotation.x += dt * 1.2;
        sat.rotation.y += dt * 1.5;
      });

      root.position.y = reducedMotion ? 0 : Math.sin(t * 1.5) * 0.14;
      renderer.render(scene, camera);
    };

    rafId = requestAnimationFrame(tick);

    return () => {
      cancelAnimationFrame(rafId);
      ro.disconnect();
      canvas.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      knotGeo.dispose();
      knotMat.dispose();
      cageGeo.dispose();
      cageMat.dispose();
      satGeo.dispose();
      satMat.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    };
  }, []);

  return (
    <div className="playground__art" data-cursor="Drag 3D">
      <canvas ref={canvasRef} className="playground__canvas" aria-label="Interactive 3D playground sculpture" />
      <span className="playground__art-hint">Drag to spin 3D</span>
    </div>
  );
};
