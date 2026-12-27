import React, { useEffect, useRef, useState } from 'react';
import { Link, useLocation } from 'react-router-dom';
import { AnimatePresence, motion, useMotionValue } from 'motion/react';
import { useAppState } from '../lib/appState';
import { scrollToBottom, scrollToTop } from '../lib/scroll';
import { NAV_ITEMS } from './NavData';
import type { LogoSceneHandle } from './LogoScene';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const BOX_W = 360;
const BOX_H = 252;
const BASE_LOGO_W = 225;
const BOTTOM_SCALE = 0.5;
const BOTTOM_OFFSET = 70;
const FLIP_DELAY_MS = 280;
const TRIP_MS = 1200;
const COVER_MS = 800;

const lerp = (a: number, b: number, t: number) => a + (b - a) * t;
const easeInOutCubic = (t: number) => (t < 0.5 ? 4 * t * t * t : 1 - Math.pow(-2 * t + 2, 3) / 2);
const easeInOutSine = (t: number) => -(Math.cos(Math.PI * t) - 1) / 2;
const clamp01 = (t: number) => Math.min(1, Math.max(0, t));

interface LogoPose {
  x: number;
  y: number;
  scale: number;
}

function bezierArc(from: LogoPose, to: LogoPose, t: number): LogoPose {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  let nx = dy / dist;
  let ny = -dx / dist;
  if (nx < -0.2 || (Math.abs(nx) <= 0.2 && ny > 0)) {
    nx = -nx;
    ny = -ny;
  }
  const bulge = dist * 0.38;
  const c1 = { x: from.x + dx * 0.15 + nx * bulge, y: from.y + dy * 0.15 + ny * bulge };
  const c2 = { x: from.x + dx * 0.85 + nx * bulge * 0.7, y: from.y + dy * 0.85 + ny * bulge * 0.7 };
  const inv = 1 - t;
  const x =
    inv * inv * inv * from.x +
    3 * inv * inv * t * c1.x +
    3 * inv * t * t * c2.x +
    t * t * t * to.x;
  const y =
    inv * inv * inv * from.y +
    3 * inv * inv * t * c1.y +
    3 * inv * t * t * c2.y +
    t * t * t * to.y;
  const scaleBump = Math.sin(Math.PI * t) * 0.18 * Math.max(from.scale, to.scale);
  return { x, y, scale: lerp(from.scale, to.scale, t) + scaleBump };
}

function ellipseArc(from: LogoPose, to: LogoPose, t: number): LogoPose {
  const dx = to.x - from.x;
  const dy = to.y - from.y;
  const dist = Math.hypot(dx, dy) || 1;
  const ux = dx / dist;
  const uy = dy / dist;
  const forward = (dist / 2) * (1 - Math.cos(Math.PI * t));
  const lateral = dist * 0.3 * Math.sin(Math.PI * t);
  const scaleBump = Math.sin(Math.PI * t) * 0.25 * Math.max(from.scale, to.scale);
  return {
    x: from.x + ux * forward - uy * lateral,
    y: from.y + uy * forward + ux * lateral,
    scale: lerp(from.scale, to.scale, t) + scaleBump,
  };
}

export const FloatingLogo: React.FC = () => {
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const hitRef = useRef<HTMLDivElement>(null);
  const sceneRef = useRef<LogoSceneHandle | null>(null);
  const spotRef = useRef<'center' | 'nav' | 'bottom' | 'footer'>('center');

  const [spot, setSpot] = useState<'center' | 'nav' | 'bottom' | 'footer'>('center');
  const [sceneLoaded, setSceneLoaded] = useState(false);
  const [visible, setVisible] = useState(false);
  const [menuOpen, setMenuOpen] = useState(false);
  const [hovered, setHovered] = useState(false);

  const { loaderPhase, transitionPhase, setLogo3dReady, theme } = useAppState();
  const { pathname } = useLocation();
  const themeRef = useRef(theme);
  themeRef.current = theme;

  const x = useMotionValue(0);
  const y = useMotionValue(0);
  const scale = useMotionValue(1);
  const tipX = useMotionValue(0);
  const tipY = useMotionValue(0);

  const flightRef = useRef<{
    target: 'center' | 'nav' | 'bottom' | 'footer';
    trip: {
      from: LogoPose;
      to: 'center' | 'nav' | 'bottom' | 'footer';
      t0: number;
      ms: number;
      ellipse: boolean;
    } | null;
    last: LogoPose | null;
    down: boolean;
    foot: boolean;
    navSpot: LogoPose | null;
  }>({
    target: 'center',
    trip: null,
    last: null,
    down: false,
    foot: false,
    navSpot: null,
  });

  const tapActionRef = useRef<() => void>(() => {});

  useEffect(() => {
    tapActionRef.current = () => {
      const current = spotRef.current;
      if (current === 'bottom') {
        setMenuOpen((prev) => !prev);
      } else if (current === 'nav') {
        if (pathname === '/' || pathname === '/home') {
          scrollToTop();
        }
      } else if (current === 'footer') {
        scrollToTop();
      }
    };
  }, [pathname]);

  useEffect(() => {
    let cancelled = false;
    const canvas = canvasRef.current;
    const hit = hitRef.current;
    if (!canvas || !hit) return;

    import('./LogoScene').then(({ createLogoScene }) => {
      if (cancelled) return;
      sceneRef.current = createLogoScene(canvas, {
        onTap: () => tapActionRef.current(),
        reducedMotion: window.matchMedia('(prefers-reduced-motion: reduce)').matches,
        hitArea: hit,
      });
      setSceneLoaded(true);
      setLogo3dReady(true);
    });

    return () => {
      cancelled = true;
      sceneRef.current?.dispose();
      sceneRef.current = null;
    };
  }, [setLogo3dReady]);

  useEffect(() => {
    if (!sceneLoaded) return;
    if (loaderPhase === 'flip') {
      const id = window.setTimeout(() => {
        sceneRef.current?.flipIn();
        setVisible(true);
      }, FLIP_DELAY_MS);
      return () => window.clearTimeout(id);
    }
    if (loaderPhase === 'reveal' || loaderPhase === 'done') {
      const id = window.setTimeout(() => setVisible(true), 0);
      return () => window.clearTimeout(id);
    }
  }, [loaderPhase, sceneLoaded]);

  useEffect(() => {
    document.documentElement.classList.toggle('logo-3d-active', visible);
  }, [visible]);

  useEffect(() => {
    let rafId = 0;
    const state = flightRef.current;

    const getAnchorRect = (name: string) => {
      const rect = document
        .querySelector(`[data-logo-anchor="${name}"]`)
        ?.getBoundingClientRect();
      return rect && rect.width > 0 ? rect : null;
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const sy = window.scrollY;
      const centerSize = Math.min(220, Math.max(140, vw * 0.16));

      const navRect = getAnchorRect('nav');
      if (navRect && (sy < 2 || !state.navSpot)) {
        state.navSpot = {
          x: navRect.left + navRect.width / 2,
          y: navRect.top + navRect.height / 2,
          scale: navRect.width / BASE_LOGO_W,
        };
      }

      const footerRect = getAnchorRect('footer');
      const poses: Record<'center' | 'nav' | 'bottom' | 'footer', LogoPose> = {
        center: { x: vw / 2, y: vh / 2, scale: centerSize / BASE_LOGO_W },
        nav: state.navSpot ?? { x: vw / 2, y: 60, scale: 0.3 },
        bottom: { x: vw / 2, y: vh - BOTTOM_OFFSET, scale: BOTTOM_SCALE },
        footer: footerRect
          ? {
              x: footerRect.left + footerRect.width / 2,
              y: footerRect.top + footerRect.height / 2,
              scale: footerRect.width / BASE_LOGO_W,
            }
          : { x: vw / 2, y: vh - BOTTOM_OFFSET, scale: BOTTOM_SCALE },
      };

      const isPreloading = loaderPhase === 'loading' || loaderPhase === 'flip';
      const isCovering = !isPreloading && transitionPhase === 'cover';
      const isMobile = vw <= 768;

      if (isPreloading || loaderPhase === 'reveal' || isMobile) {
        state.down = false;
      } else if (sy > vh * 0.3) {
        state.down = true;
      } else if (sy < vh * 0.15) {
        state.down = false;
      }

      const mainBottom =
        document.querySelector('.layout__main')?.getBoundingClientRect().bottom ?? Infinity;
      if (mainBottom < vh * 0.55) {
        state.foot = true;
      } else if (mainBottom > vh * 0.7) {
        state.foot = false;
      }

      const nextTarget: 'center' | 'nav' | 'bottom' | 'footer' =
        isPreloading || isCovering
          ? 'center'
          : state.foot
          ? 'footer'
          : state.down
          ? 'bottom'
          : 'nav';

      if (nextTarget !== state.target) {
        const prevTarget = state.target;
        const fromPose = state.last ?? poses[nextTarget];
        const fastArc = isCovering || (prevTarget === 'center' && loaderPhase === 'done');
        state.trip = {
          from: fromPose,
          to: nextTarget,
          t0: now,
          ms: fastArc ? COVER_MS : TRIP_MS,
          ellipse: isCovering && nextTarget === 'center',
        };
        sceneRef.current?.setLoading(isCovering);
        state.target = nextTarget;

        const dest = poses[nextTarget];
        const dist = Math.hypot(dest.x - fromPose.x, dest.y - fromPose.y);
        if (prevTarget === 'center' && state.last) {
          sceneRef.current?.spinTurns(fastArc ? 2 : 3, state.trip.ms);
        } else if (state.last && dist > 40 && nextTarget !== 'center') {
          sceneRef.current?.spinBurst(Math.sign(dest.x - fromPose.x || 1) * (8 + dist / 90));
        }
      }

      let currentPose = poses[nextTarget];
      if (state.trip) {
        const t = clamp01((now - state.trip.t0) / state.trip.ms);
        if (t >= 1) {
          state.trip = null;
        } else {
          currentPose = state.trip.ellipse
            ? ellipseArc(state.trip.from, poses[state.trip.to], easeInOutSine(t))
            : bezierArc(state.trip.from, poses[state.trip.to], easeInOutCubic(t));
        }
      }
      state.last = currentPose;

      const logoW = BASE_LOGO_W * currentPose.scale;
      const logoH = BASE_LOGO_W * 0.44 * currentPose.scale;
      if (nextTarget === 'bottom') {
        tipX.set(currentPose.x);
        tipY.set(currentPose.y - logoH / 2 - 22);
      } else {
        tipX.set(currentPose.x + logoW / 2 + 14);
        tipY.set(currentPose.y);
      }

      x.set(currentPose.x - BOX_W / 2);
      y.set(currentPose.y - BOX_H / 2);
      scale.set(currentPose.scale);

      const isHomeHero = (pathname === '/' || pathname === '/home') && sy < vh * 0.85;
      const useLightMaterial =
        loaderPhase === 'reveal' ||
        (themeRef.current === 'dark' && isHomeHero && nextTarget !== 'center');
      sceneRef.current?.setLight(useLightMaterial);

      if (nextTarget !== spotRef.current) {
        spotRef.current = nextTarget;
        setSpot(nextTarget);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => cancelAnimationFrame(rafId);
  }, [loaderPhase, transitionPhase, pathname, x, y, scale, tipX, tipY]);

  if (menuOpen && spot !== 'bottom') {
    setMenuOpen(false);
  }

  const menuContainerRef = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!menuOpen) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setMenuOpen(false);
    };
    const onPointerDown = (e: PointerEvent) => {
      const target = e.target as Node;
      if (!menuContainerRef.current?.contains(target) && !hitRef.current?.contains(target)) {
        setMenuOpen(false);
      }
    };
    window.addEventListener('keydown', onKey);
    window.addEventListener('pointerdown', onPointerDown);
    return () => {
      window.removeEventListener('keydown', onKey);
      window.removeEventListener('pointerdown', onPointerDown);
    };
  }, [menuOpen]);

  const [lastRoute, setLastRoute] = useState(pathname);
  if (lastRoute !== pathname) {
    setLastRoute(pathname);
    setMenuOpen(false);
  }

  const busy = loaderPhase !== 'done' || transitionPhase !== 'idle';
  if (busy && hovered) setHovered(false);

  useEffect(() => {
    if (busy) sceneRef.current?.setFacing(false);
  }, [busy]);

  const tipLabel =
    spot === 'nav'
      ? 'Home'
      : spot === 'footer'
      ? 'Back to top ↑'
      : menuOpen
      ? 'Close'
      : 'Menu';

  return (
    <>
      <motion.div
        className={`floating-logo floating-logo--${spot}`}
        style={{ x, y, scale, opacity: visible ? 1 : 0 }}
      >
        <canvas ref={canvasRef} className="floating-logo__canvas" aria-hidden="true" />
        <div
          ref={hitRef}
          className={`floating-logo__hit${busy ? ' is-busy' : ''}`}
          data-cursor="hide"
          onPointerEnter={() => {
            if (!busy) {
              setHovered(true);
              sceneRef.current?.setFacing(true);
            }
          }}
          onPointerLeave={() => {
            setHovered(false);
            sceneRef.current?.setFacing(false);
          }}
          onFocus={() => !busy && setHovered(true)}
          onBlur={() => setHovered(false)}
          role="button"
          aria-label={spot === 'bottom' ? 'Open quick menu' : tipLabel}
          aria-expanded={spot === 'bottom' ? menuOpen : undefined}
          tabIndex={visible && !busy ? 0 : -1}
          aria-hidden={busy || undefined}
          onKeyDown={(e) => {
            if (!busy && (e.key === 'Enter' || e.key === ' ')) {
              e.preventDefault();
              tapActionRef.current();
            }
          }}
        />
      </motion.div>

      <motion.div
        className={`floating-logo__tip floating-logo__tip--${
          spot === 'bottom' ? 'above' : 'right'
        }`}
        style={{ x: tipX, y: tipY }}
        aria-hidden="true"
      >
        <motion.span
          initial={{ opacity: 0, scale: 0.85 }}
          animate={{
            opacity: hovered && visible && !busy ? 1 : 0,
            scale: hovered ? 1 : 0.85,
          }}
          transition={{ duration: 0.25, ease: EASE_OUT_EXPO }}
        >
          {tipLabel}
        </motion.span>
      </motion.div>

      <AnimatePresence>
        {menuOpen && (
          <motion.nav
            ref={menuContainerRef}
            className="floating-logo__menu"
            initial={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
            animate={{ opacity: 1, y: 0, scale: 1, x: '-50%' }}
            exit={{ opacity: 0, y: 12, scale: 0.96, x: '-50%' }}
            transition={{ duration: 0.35, ease: EASE_OUT_EXPO }}
            aria-label="Quick menu"
          >
            {NAV_ITEMS.map((item) =>
              item.scrollsToContact ? (
                <a
                  key={item.text}
                  href={item.to}
                  onClick={(e) => {
                    e.preventDefault();
                    setMenuOpen(false);
                    scrollToBottom();
                  }}
                >
                  {item.text}
                </a>
              ) : (
                <Link key={item.text} to={item.to}>
                  {item.text}
                </Link>
              )
            )}
          </motion.nav>
        )}
      </AnimatePresence>
    </>
  );
};
