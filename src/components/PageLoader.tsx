import React, { useEffect, useRef, useState } from 'react';
import { AnimatePresence, animate, motion, useMotionValue } from 'motion/react';
import { AK_LOGO_DATA_URI } from '../assets/logo';
import { useAppState } from '../lib/appState';

const FLIP_DURATION = 0.25;
const REVEAL_DURATION_MS = 750;
const WALL_EASE: [number, number, number, number] = [0.76, 0, 0.24, 1];

export const PageLoader: React.FC = () => {
  const { loaderPhase, setLoaderPhase, logo3dReady } = useAppState();
  const [flipping, setFlipping] = useState(false);
  const progress = useMotionValue(0);
  const [displayCount, setDisplayCount] = useState('00');
  const logoReadyRef = useRef(logo3dReady);
  logoReadyRef.current = logo3dReady;

  useEffect(() => {
    const unsubscribe = progress.on('change', (v) => {
      setDisplayCount(String(Math.round(v)).padStart(2, '0'));
    });
    return unsubscribe;
  }, [progress]);

  useEffect(() => {
    const timers: number[] = [];
    const schedule = (fn: () => void, ms: number) => {
      const id = window.setTimeout(fn, ms);
      timers.push(id);
      return id;
    };

    const startTime = performance.now();
    const minWait = 650;
    const countAnim = animate(progress, 92, { duration: 1.6, ease: 'easeOut' });

    const finishReveal = () => {
      setLoaderPhase('reveal');
      schedule(() => setLoaderPhase('done'), REVEAL_DURATION_MS);
    };

    let triggered = false;
    const startExit = () => {
      if (triggered) return;
      triggered = true;
      const remaining = Math.max(0, minWait - (performance.now() - startTime));
      schedule(() => {
        countAnim.stop();
        animate(progress, 100, { duration: 0.4, ease: 'easeOut' }).then(() => {
          if (logoReadyRef.current) {
            setFlipping(true);
            setLoaderPhase('flip');
            schedule(finishReveal, FLIP_DURATION * 1000 + 250);
          } else {
            finishReveal();
          }
        });
      }, remaining);
    };

    if (document.readyState === 'complete') {
      startExit();
    } else {
      window.addEventListener('load', startExit, { once: true });
    }
    schedule(startExit, 2200);

    return () => {
      window.removeEventListener('load', startExit);
      timers.forEach(window.clearTimeout);
      countAnim.stop();
    };
  }, [progress, setLoaderPhase]);

  const isRevealing = loaderPhase === 'reveal';

  return (
    <AnimatePresence>
      {loaderPhase !== 'done' && (
        <motion.div
          className="page-loader"
          exit={{ opacity: 0, transition: { duration: 0.55, ease: 'easeOut' } }}
          aria-hidden="true"
        >
          <motion.div
            className="page-loader__wall"
            initial={{ clipPath: 'circle(0% at 50% 50%)' }}
            animate={
              isRevealing
                ? {
                    clipPath: 'circle(75% at 50% 50%)',
                    transition: { duration: REVEAL_DURATION_MS / 1000, ease: WALL_EASE },
                  }
                : {}
            }
          />

          <motion.div
            className="page-loader__flip"
            style={{ transformPerspective: 800 }}
            animate={
              flipping
                ? { rotateY: 90, transition: { duration: FLIP_DURATION, ease: 'easeIn' } }
                : isRevealing
                ? { opacity: 0, scale: 0.8, transition: { duration: 0.4 } }
                : {}
            }
          >
            <motion.img
              src={AK_LOGO_DATA_URI}
              alt=""
              className="page-loader__logo"
              initial={{ opacity: 0, scale: 0.9 }}
              animate={{ opacity: [0, 1, 1], scale: [0.9, 1, 1.04] }}
              transition={{
                duration: 2.4,
                times: [0, 0.3, 1],
                ease: 'easeInOut',
                repeat: Infinity,
                repeatType: 'mirror',
              }}
            />
          </motion.div>

          <motion.div
            className="page-loader__meta"
            animate={{ opacity: flipping || isRevealing ? 0 : 1 }}
            transition={{ duration: 0.3 }}
          >
            <span>Adarsh Kumar · Initializing</span>
            <span className="page-loader__count">{displayCount}</span>
          </motion.div>
        </motion.div>
      )}
    </AnimatePresence>
  );
};
