import * as THREE from 'three';
import { SVGLoader } from 'three/examples/jsm/loaders/SVGLoader.js';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';
import { AK_LOGO_SVG } from '../assets/logo';

export interface LogoSceneOptions {
  hitArea: HTMLElement;
  reducedMotion: boolean;
  onTap: () => void;
}

export interface LogoSceneHandle {
  dispose: () => void;
  flipIn: () => void;
  setLight: (light: boolean) => void;
  spinBurst: (speed: number) => void;
  spinTurns: (turns: number, ms: number) => void;
  setFacing: (facing: boolean) => void;
  setLoading: (loading: boolean) => void;
}

export function createLogoScene(canvas: HTMLCanvasElement, options: LogoSceneOptions): LogoSceneHandle {
  const { hitArea, reducedMotion, onTap } = options;

  const renderer = new THREE.WebGLRenderer({ canvas, alpha: true, antialias: true });
  renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
  renderer.toneMapping = THREE.ACESFilmicToneMapping;

  const scene = new THREE.Scene();
  const pmrem = new THREE.PMREMGenerator(renderer);
  const envTex = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
  scene.environment = envTex;

  const camera = new THREE.PerspectiveCamera(30, 1, 0.1, 100);
  camera.position.set(0, 0, 9);

  const svgData = new SVGLoader().parse(AK_LOGO_SVG);
  const shapes = svgData.paths.flatMap((path) => SVGLoader.createShapes(path));

  const geometry = new THREE.ExtrudeGeometry(shapes, {
    depth: 10,
    bevelEnabled: true,
    bevelThickness: 1.6,
    bevelSize: 0.9,
    bevelSegments: 4,
    curveSegments: 6,
  });
  geometry.center();

  const material = new THREE.MeshPhysicalMaterial({
    color: '#2738ff',
    metalness: 0.55,
    roughness: 0.18,
    clearcoat: 1,
    clearcoatRoughness: 0.08,
    iridescence: 0.35,
  });

  const mesh = new THREE.Mesh(geometry, material);
  mesh.scale.set(0.056, -0.056, 0.056);

  const group = new THREE.Group();
  group.add(mesh);
  scene.add(group);

  const keyLight = new THREE.DirectionalLight('#ffffff', 2.2);
  keyLight.position.set(3, 4, 6);
  const rimLight = new THREE.PointLight('#8f9bff', 40, 30);
  rimLight.position.set(-4, -2, 3);
  const ambient = new THREE.AmbientLight('#ffffff', 0.4);
  scene.add(keyLight, rimLight, ambient);

  const handleResize = () => {
    const { clientWidth, clientHeight } = canvas;
    if (clientWidth === 0 || clientHeight === 0) return;
    renderer.setSize(clientWidth, clientHeight, false);
    camera.aspect = clientWidth / clientHeight;
    camera.updateProjectionMatrix();
  };
  handleResize();

  const resizeObserver = new ResizeObserver(handleResize);
  resizeObserver.observe(canvas);

  let spinVel = 0.6;
  let prevScrollY = window.scrollY;
  let dragging = false;
  let dragDistance = 0;
  let lastPointerX = 0;
  let targetTiltX = 0;
  let facing = false;
  let isLoading = false;

  const cobaltColor = new THREE.Color('#2738ff');
  const lightColor = new THREE.Color('#f4f2ee');
  let lightMix = 0;
  let lightTarget = 0;

  let tween: {
    from: number;
    to: number;
    t0: number;
    ms: number;
    inOut: boolean;
  } | null = null;

  const startTween = (to: number, ms: number, inOut: boolean) => {
    spinVel = 0;
    if (reducedMotion) {
      group.rotation.y = 0;
      return;
    }
    tween = {
      from: group.rotation.y,
      to,
      t0: performance.now(),
      ms,
      inOut,
    };
  };

  const faceFront = () => {
    const tau = Math.PI * 2;
    const nearest = Math.floor((group.rotation.y - Math.PI * 0.6) / tau) * tau;
    startTween(nearest, 450 + Math.abs(group.rotation.y - nearest) * 90, false);
  };

  const onScroll = () => {
    const delta = window.scrollY - prevScrollY;
    prevScrollY = window.scrollY;
    if (!facing) {
      spinVel += delta * 0.004;
    }
  };

  const onPointerDown = (e: PointerEvent) => {
    e.preventDefault();
    dragging = true;
    dragDistance = 0;
    lastPointerX = e.clientX;
    hitArea.setPointerCapture(e.pointerId);
  };

  const onPointerMove = (e: PointerEvent) => {
    if (dragging) {
      const dx = e.clientX - lastPointerX;
      lastPointerX = e.clientX;
      dragDistance += Math.abs(dx);
      spinVel = dx * 0.5;
      group.rotation.y += dx * 0.02;
    }
    const rect = canvas.getBoundingClientRect();
    targetTiltX = ((e.clientY - (rect.top + rect.height / 2)) / window.innerHeight) * 0.8;
  };

  const onPointerUp = (e: PointerEvent) => {
    if (!dragging) return;
    dragging = false;
    if (hitArea.hasPointerCapture(e.pointerId)) {
      hitArea.releasePointerCapture(e.pointerId);
    }
    if (dragDistance < 4) {
      onTap();
    } else if (facing) {
      faceFront();
    }
  };

  window.addEventListener('scroll', onScroll, { passive: true });
  hitArea.addEventListener('pointerdown', onPointerDown);
  window.addEventListener('pointermove', onPointerMove, { passive: true });
  window.addEventListener('pointerup', onPointerUp);

  const clock = new THREE.Clock();
  let rafId = 0;

  const animate = () => {
    rafId = requestAnimationFrame(animate);
    const dt = Math.min(clock.getDelta(), 0.05);
    const elapsed = clock.elapsedTime;

    if (tween) {
      const p = Math.min(1, (performance.now() - tween.t0) / tween.ms);
      const ease = tween.inOut
        ? p < 0.5
          ? 4 * p * p * p
          : 1 - Math.pow(-2 * p + 2, 3) / 2
        : 1 - Math.pow(1 - p, 3);
      group.rotation.y = tween.from + (tween.to - tween.from) * ease;
      if (p >= 1) tween = null;
    } else if (!dragging && !facing) {
      const targetVel = reducedMotion ? 0 : isLoading ? -9 : 0.6;
      spinVel += (targetVel - spinVel) * dt * (isLoading ? 4 : 1.2);
      group.rotation.y += spinVel * dt;
    }

    group.rotation.x += (targetTiltX - group.rotation.x) * dt * 4;

    if (Math.abs(lightTarget - lightMix) > 0.001) {
      lightMix += (lightTarget - lightMix) * Math.min(1, dt * 5);
      material.color.copy(cobaltColor).lerp(lightColor, lightMix);
      material.metalness = 0.55 + lightMix * 0.3;
    }

    group.position.y = reducedMotion ? 0 : Math.sin(elapsed * 1.4) * 0.12;
    renderer.render(scene, camera);
  };

  renderer.render(scene, camera);
  rafId = requestAnimationFrame(animate);

  return {
    dispose: () => {
      cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
      window.removeEventListener('scroll', onScroll);
      hitArea.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      geometry.dispose();
      material.dispose();
      envTex.dispose();
      pmrem.dispose();
      renderer.dispose();
    },
    flipIn: () => {
      group.rotation.y = Math.PI / 2;
      startTween(0, 450, false);
    },
    setLight: (light: boolean) => {
      lightTarget = light ? 1 : 0;
    },
    spinBurst: (speed: number) => {
      if (!reducedMotion) spinVel = speed;
    },
    spinTurns: (turns: number, ms: number) => {
      const tau = Math.PI * 2;
      const base = Math.round(group.rotation.y / tau) * tau;
      startTween(base - tau * turns, ms, true);
    },
    setFacing: (f: boolean) => {
      facing = f;
      if (f && !dragging) faceFront();
    },
    setLoading: (l: boolean) => {
      isLoading = l;
    },
  };
}
