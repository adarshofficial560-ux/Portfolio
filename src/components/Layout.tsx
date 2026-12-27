import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue, useTransform } from 'motion/react';
import { useLocation, useOutlet } from 'react-router-dom';
import Lenis from 'lenis';
import { useAppState } from '../lib/appState';
import {
  setLenisInstance,
  setLockHandler,
  scrollToPosition,
  scrollToTop,
  virtualScrollFilter,
} from '../lib/scroll';
import { Navbar } from './Navbar';
import { CustomCursor } from './CustomCursor';
import { PageLoader } from './PageLoader';
import { FloatingLogo } from './FloatingLogo';
import { ContactFooter } from './ContactFooter';

const FRAME_EASE: [number, number, number, number] = [0.33, 1, 0.68, 1];
const FRAME_DURATION = 0.55;
const PANEL_DURATION = 0.3;
const PANEL_DELAY = 0.1;
const EXIT_TOTAL = PANEL_DELAY + PANEL_DURATION;
const HOLD_MS = 650;

const PAGE_TITLES: Record<string, string> = {
  '/': 'Adarsh Kumar | Frontend Developer, Backend Developer / Shipper',
  '/home': 'Adarsh Kumar | Frontend Developer, Backend Developer / Shipper',
  '/playground': 'Playground — Annsarthi & AvyanPrakriti | Adarsh Kumar',
  '/about': 'About | Adarsh Kumar',
  '/work': '404 Not Found (/work) | Adarsh Kumar',
};

function usePageTitle(pathname: string) {
  useEffect(() => {
    const clean = pathname.replace(/\/$/, '') || '/';
    document.title = PAGE_TITLES[clean] ?? '404 Not Found | Adarsh Kumar';
  }, [pathname]);
}

function useSectionSnap(mainRef: React.RefObject<HTMLElement | null>, isHome: boolean) {
  const { transitionPhase } = useAppState();
  useEffect(() => {
    if (!isHome && !mainRef.current) return;
    if (transitionPhase !== 'idle') return;

    const finePointer = window.matchMedia('(min-width: 769px) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const canSnap = () => finePointer.matches && !reduced.matches;

    let snapping: { target: number; dir: number; id: number } | null = null;
    let snapCounter = 0;
    let timer = 0;

    const getZones = () => {
      const zones: { lo: number; hi: number }[] = [];
      const vh = window.innerHeight;
      const maxY = document.documentElement.scrollHeight - vh;
      const hero = isHome ? document.querySelector<HTMLElement>('.hero') : null;
      if (hero && getComputedStyle(hero).position === 'sticky') {
        zones.push({ lo: 0, hi: hero.offsetHeight });
      }
      const main = mainRef.current;
      if (main) {
        const bottom = main.getBoundingClientRect().bottom + window.scrollY;
        const lo = bottom - vh;
        const hi = Math.min(maxY, bottom);
        if (hi - lo > 40) zones.push({ lo, hi });
      }
      return zones;
    };

    const runSnap = (target: number, dir: number) => {
      const id = ++snapCounter;
      snapping = { target, dir, id };
      const done = () => {
        if (snapping?.id === id) snapping = null;
      };
      scrollToPosition(target, {
        duration: 1,
        easing: (t) => -(Math.cos(Math.PI * t) - 1) / 2,
        onComplete: done,
      });
      window.setTimeout(done, 1400);
    };

    setLockHandler(() => {
      snapping = null;
      return true;
    });

    const onScroll = () => {
      window.clearTimeout(timer);
      if (snapping) return;
      timer = window.setTimeout(() => {
        if (snapping || !canSnap()) return;
        const sy = window.scrollY;
        const zone = getZones().find((z) => sy > z.lo + 2 && sy < z.hi - 2);
        if (!zone) return;
        const toEnd = sy - zone.lo > zone.hi - sy;
        runSnap(toEnd ? zone.hi : zone.lo, toEnd ? 1 : -1);
      }, 450);
    };

    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      setLockHandler(null);
      window.removeEventListener('scroll', onScroll);
      window.clearTimeout(timer);
    };
  }, [mainRef, isHome, transitionPhase]);
}

function useBendRim(mainRef: React.RefObject<HTMLElement | null>, isHome: boolean) {
  useEffect(() => {
    const finePointer = window.matchMedia('(min-width: 769px) and (pointer: fine)');
    const reduced = window.matchMedia('(prefers-reduced-motion: reduce)');
    const ns = 'http://www.w3.org/2000/svg';
    const svg = document.createElementNS(ns, 'svg');
    svg.setAttribute('class', 'bend-rim');
    svg.setAttribute('aria-hidden', 'true');
    svg.innerHTML = `
      <defs>
        <linearGradient id="bend-rim-fade" gradientUnits="userSpaceOnUse" x1="0" x2="100%" y1="0" y2="0">
          <stop offset="0" stop-color="#8f9bff" stop-opacity="0" />
          <stop offset="0.5" stop-color="#8f9bff" stop-opacity="1" />
          <stop offset="1" stop-color="#8f9bff" stop-opacity="0" />
        </linearGradient>
        <filter id="bend-rim-blur" x="-10%" y="-200%" width="120%" height="500%">
          <feGaussianBlur stdDeviation="8" />
        </filter>
      </defs>
    `;

    const rims = [0, 1].map(() => {
      const g = document.createElementNS(ns, 'g');
      const glow = document.createElementNS(ns, 'path');
      glow.setAttribute('stroke', 'url(#bend-rim-fade)');
      glow.setAttribute('stroke-width', '10');
      glow.setAttribute('fill', 'none');
      glow.setAttribute('filter', 'url(#bend-rim-blur)');
      glow.setAttribute('opacity', '0.55');
      const line = document.createElementNS(ns, 'path');
      line.setAttribute('stroke', 'url(#bend-rim-fade)');
      line.setAttribute('stroke-width', '1.5');
      line.setAttribute('fill', 'none');
      line.setAttribute('opacity', '0.8');
      g.append(glow, line);
      g.style.opacity = '0';
      svg.append(g);
      return {
        set(d: string | null, opacity: number) {
          if (!d) {
            g.style.opacity = '0';
            return;
          }
          glow.setAttribute('d', d);
          line.setAttribute('d', d);
          g.style.opacity = String(opacity);
        },
      };
    });

    document.body.append(svg);
    const [bottomRim, topRim] = rims;

    let rafId = 0;
    let lastY = window.scrollY;
    let lastTime = performance.now();
    let smoothed = 0;
    const clipped = new Set<HTMLElement>();

    const clearClip = (el: HTMLElement) => {
      if (clipped.has(el)) {
        el.style.clipPath = '';
        clipped.delete(el);
      }
    };

    const tick = (now: number) => {
      rafId = requestAnimationFrame(tick);
      const main = mainRef.current;
      const homeContent = isHome ? document.querySelector<HTMLElement>('.home__content') : null;
      if (!main || !finePointer.matches || reduced.matches) {
        if (main) clearClip(main);
        if (homeContent) clearClip(homeContent);
        bottomRim.set(null, 0);
        topRim.set(null, 0);
        return;
      }

      const sy = window.scrollY;
      const dt = Math.max(1, now - lastTime);
      const vel = Math.abs(sy - lastY) / dt;
      lastY = sy;
      lastTime = now;

      const target = Math.min(90, vel * 65);
      smoothed += (target - smoothed) * 0.18;
      const bend = smoothed < 0.5 ? 0 : smoothed;
      const vh = window.innerHeight;
      const vw = window.innerWidth;
      const rimOpacity = Math.min(1, bend / 40);

      const mainRect = main.getBoundingClientRect();
      if (bend && mainRect.bottom > 0 && mainRect.bottom < vh + bend) {
        const w = mainRect.width;
        const h = mainRect.height;
        main.style.clipPath = `path("M0 0 H${w} V${h} Q${w / 2} ${h - bend * 2} 0 ${h} Z")`;
        clipped.add(main);
        const yPos = mainRect.bottom;
        bottomRim.set(`M0 ${yPos} Q${vw / 2} ${yPos - bend * 2} ${vw} ${yPos}`, rimOpacity);
      } else {
        clearClip(main);
        bottomRim.set(null, 0);
      }

      if (homeContent) {
        const hr = homeContent.getBoundingClientRect();
        if (bend && hr.top > -bend && hr.top < vh) {
          const w = hr.width;
          const h = hr.height;
          homeContent.style.clipPath = `path("M0 0 Q${w / 2} ${bend * 2} ${w} 0 V${h} H0 Z")`;
          clipped.add(homeContent);
          topRim.set(`M0 ${hr.top} Q${vw / 2} ${hr.top + bend * 2} ${vw} ${hr.top}`, rimOpacity);
        } else {
          clearClip(homeContent);
          topRim.set(null, 0);
        }
      } else {
        topRim.set(null, 0);
      }
    };

    rafId = requestAnimationFrame(tick);
    return () => {
      cancelAnimationFrame(rafId);
      clipped.forEach((el) => (el.style.clipPath = ''));
      svg.remove();
    };
  }, [mainRef, isHome]);
}

export const Layout: React.FC = () => {
  const { pathname, hash } = useLocation();
  const outlet = useOutlet();
  const isHome = pathname === '/' || pathname === '/home';

  usePageTitle(pathname);

  const mainRef = useRef<HTMLElement>(null);
  const [footerRevealed, setFooterRevealed] = useState(false);
  const { loaderPhase, transitionPhase, setTransitionPhase, pageRevealed, setPageRevealed } =
    useAppState();
  const [entering, setEntering] = useState(false);

  const frameVal = useMotionValue(0);
  const panelOpacity = useMotionValue(0);
  const frameInset = useTransform(
    frameVal,
    (v) => `${v * (typeof window !== 'undefined' && window.innerWidth < 768 ? 18 : 44)}px`
  );
  const frameRadius = useTransform(frameVal, (v) => `${v * 32}px`);
  const prevPathRef = useRef(pathname);

  useEffect(() => {
    if (pathname !== prevPathRef.current) {
      prevPathRef.current = pathname;
      setTransitionPhase('cover');
    }
  }, [pathname, setTransitionPhase]);

  useEffect(() => {
    if (transitionPhase === 'cover') {
      const a1 = animate(frameVal, 1, { duration: FRAME_DURATION, ease: FRAME_EASE });
      const a2 = animate(panelOpacity, 1, {
        duration: PANEL_DURATION,
        ease: 'easeOut',
        delay: PANEL_DELAY,
      });
      return () => {
        a1.stop();
        a2.stop();
      };
    }
    if (transitionPhase === 'reveal') {
      const a2 = animate(panelOpacity, 0, { duration: 0.4, ease: 'easeInOut' });
      const a1 = animate(frameVal, 0, {
        duration: FRAME_DURATION,
        ease: FRAME_EASE,
        delay: 0.15,
      });
      a2.then(() => setPageRevealed(true));
      a1.then(() => setTransitionPhase('idle'));
      return () => {
        a1.stop();
        a2.stop();
      };
    }
  }, [transitionPhase, frameVal, panelOpacity, setPageRevealed, setTransitionPhase]);

  useEffect(() => {
    const lenis = new Lenis({
      duration: 1.2,
      easing: (t) => Math.min(1, 1.001 - Math.pow(2, -10 * t)),
      smoothWheel: true,
      virtualScroll: virtualScrollFilter,
    });
    setLenisInstance(lenis);
    let rafId = requestAnimationFrame(function loop(time) {
      lenis.raf(time);
      rafId = requestAnimationFrame(loop);
    });
    return () => {
      cancelAnimationFrame(rafId);
      setLenisInstance(null);
      lenis.destroy();
    };
  }, []);

  useSectionSnap(mainRef, isHome);
  useBendRim(mainRef, isHome);

  useEffect(() => {
    const el = mainRef.current;
    if (!el) return;
    const check = () => {
      setFooterRevealed(el.getBoundingClientRect().bottom < window.innerHeight);
    };
    window.addEventListener('scroll', check, { passive: true });
    window.addEventListener('resize', check);
    const ro = new ResizeObserver(check);
    ro.observe(el);
    return () => {
      window.removeEventListener('scroll', check);
      window.removeEventListener('resize', check);
      ro.disconnect();
    };
  }, []);

  const loaderDone = loaderPhase === 'reveal' || loaderPhase === 'done';
  const pageStateClass = pageRevealed
    ? entering
      ? ' is-entering'
      : ''
    : ' is-waiting';

  return (
    <div className="layout">
      <PageLoader />
      <CustomCursor />

      <main ref={mainRef} className="layout__main">
        <AnimatePresence
          mode="wait"
          onExitComplete={() => {
            setPageRevealed(false);
            setEntering(true);
            if (!hash) scrollToTop(true);
            window.setTimeout(() => setTransitionPhase('reveal'), HOLD_MS);
          }}
        >
          <motion.div
            key={pathname === '/home' ? '/' : pathname}
            className={`layout__page${pageStateClass}`}
            initial={{ opacity: 1 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0.99, transition: { duration: EXIT_TOTAL, ease: 'linear' } }}
          >
            {!isHome && (
              <header className="layout__header">
                <Navbar />
              </header>
            )}
            {loaderDone || true ? outlet : null}
          </motion.div>
        </AnimatePresence>
      </main>

      <motion.div
        className="page-panel"
        aria-hidden="true"
        style={{ opacity: panelOpacity }}
      />
      <div
        className={`page-frame${transitionPhase !== 'idle' ? ' is-active' : ''}`}
        aria-hidden="true"
      >
        <motion.i style={{ inset: frameInset, borderRadius: frameRadius }} />
      </div>

      <ContactFooter revealed={footerRevealed} />
      <FloatingLogo />
    </div>
  );
};
