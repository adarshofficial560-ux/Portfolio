import React, { useEffect, useState } from 'react';
import { motion, useMotionValue, useSpring } from 'motion/react';

export const CustomCursor: React.FC = () => {
  const [enabled] = useState(
    () => typeof window !== 'undefined' && window.matchMedia('(hover: hover) and (pointer: fine)').matches
  );
  const [label, setLabel] = useState('');
  const [hidden, setHidden] = useState(true);
  const [pressed, setPressed] = useState(false);
  const [isLink, setIsLink] = useState(false);

  const rawX = useMotionValue(-100);
  const rawY = useMotionValue(-100);
  const smoothX = useSpring(rawX, { stiffness: 350, damping: 32, mass: 0.5 });
  const smoothY = useSpring(rawY, { stiffness: 350, damping: 32, mass: 0.5 });

  useEffect(() => {
    if (!enabled) return;
    document.documentElement.classList.add('has-custom-cursor');
    let coords = { x: -100, y: -100 };

    const inspectTarget = (el: Element | null) => {
      const cursorTarget = el?.closest<HTMLElement>('[data-cursor]');
      const cursorValue = cursorTarget?.dataset.cursor ?? '';
      setHidden(cursorValue === 'hide');
      setLabel(cursorValue === 'hide' ? '' : cursorValue);
      setIsLink(!cursorValue && !!el?.closest('a, button, [role="button"]'));
    };

    const onPointerMove = (e: PointerEvent) => {
      coords = { x: e.clientX, y: e.clientY };
      rawX.set(e.clientX);
      rawY.set(e.clientY);
      inspectTarget(e.target as Element | null);
    };

    let rafId = 0;
    const onScroll = () => {
      cancelAnimationFrame(rafId);
      rafId = requestAnimationFrame(() => inspectTarget(document.elementFromPoint(coords.x, coords.y)));
    };

    const onLeave = () => setHidden(true);
    const onDown = () => setPressed(true);
    const onUp = () => setPressed(false);

    window.addEventListener('pointermove', onPointerMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    document.addEventListener('pointerleave', onLeave);
    window.addEventListener('pointerdown', onDown);
    window.addEventListener('pointerup', onUp);

    return () => {
      document.documentElement.classList.remove('has-custom-cursor');
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('scroll', onScroll);
      cancelAnimationFrame(rafId);
      document.removeEventListener('pointerleave', onLeave);
      window.removeEventListener('pointerdown', onDown);
      window.removeEventListener('pointerup', onUp);
    };
  }, [enabled, rawX, rawY]);

  if (!enabled) return null;

  const modeClass = label ? 'is-label' : isLink ? 'is-link' : '';
  const stateClass = `${hidden ? 'is-hidden' : ''} ${pressed ? 'is-pressed' : ''}`;

  return (
    <>
      <motion.div
        className={`custom-cursor ${modeClass} ${stateClass}`}
        style={{ x: smoothX, y: smoothY }}
        aria-hidden="true"
      >
        <span className="custom-cursor__label">{label}</span>
      </motion.div>
      <motion.div
        className={`custom-cursor-dot ${stateClass}`}
        style={{ x: rawX, y: rawY }}
        aria-hidden="true"
      />
    </>
  );
};
