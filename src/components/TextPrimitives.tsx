import React, { useRef, useCallback, useSyncExternalStore } from 'react';
import { motion, useScroll, useTransform, useInView, type MotionValue } from 'motion/react';
import { useAppState, useContentReady, useIntroDelay } from '../lib/appState';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];
const EASE_ROLL: [number, number, number, number] = [0.56, 1, 0.1, 1];

export function useMediaQuery(query: string): boolean {
  const subscribe = useCallback(
    (cb: () => void) => {
      const mql = window.matchMedia(query);
      mql.addEventListener('change', cb);
      return () => mql.removeEventListener('change', cb);
    },
    [query]
  );
  return useSyncExternalStore(
    subscribe,
    () => window.matchMedia(query).matches,
    () => false
  );
}

const nbsp = (c: string) => (c === ' ' ? '\u00A0' : c);

export const RollingText: React.FC<{
  text: string;
  className?: string;
  staggerDelay?: number;
  appear?: boolean;
}> = ({ text, className = '', staggerDelay = 0.035, appear }) => {
  const controlled = appear !== undefined;
  return (
    <motion.span
      className={`rolling-text ${className}`}
      initial={controlled ? 'hidden' : 'initial'}
      animate={controlled && !appear ? 'hidden' : 'initial'}
      whileHover="hover"
    >
      <span className="sr-only">{text}</span>
      {text.split('').map((ch, idx) => (
        <span className="rolling-text__char" aria-hidden="true" key={idx}>
          <motion.span
            className="rolling-text__inner"
            variants={{
              hidden: { y: '100%' },
              initial: { y: 0 },
              hover: { y: '-100%' },
            }}
            transition={{ duration: 0.5, ease: EASE_ROLL, delay: idx * staggerDelay }}
          >
            <span className="rolling-text__letter">{nbsp(ch)}</span>
            <span className="rolling-text__letter rolling-text__letter--clone">{nbsp(ch)}</span>
          </motion.span>
        </span>
      ))}
    </motion.span>
  );
};

export const RollInText: React.FC<{
  text: string;
  rowDelay?: number;
  afterLoader?: boolean;
}> = ({ text, rowDelay = 0, afterLoader = true }) => {
  const ready = useContentReady();
  const introDelay = useIntroDelay();
  const baseDelay = rowDelay + (afterLoader ? introDelay : 0);
  const words = text.split(' ');
  let charIndex = 0;

  const renderChar = (ch: string) => {
    const idx = charIndex++;
    return (
      <div className="roll-in-text__char" key={idx}>
        <motion.span
          className="roll-in-text__letter"
          initial={{ y: '100%' }}
          animate={{ y: ready ? '0%' : '100%' }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: baseDelay + idx * 0.02 }}
        >
          {ch === ' ' ? '\u00A0' : ch}
        </motion.span>
      </div>
    );
  };

  return (
    <div className="roll-in-text">
      <span className="sr-only">{text}</span>
      {words.map((word, wIdx) => (
        <span className="roll-in-text__word" aria-hidden="true" key={wIdx}>
          {word.split('').map(renderChar)}
          {wIdx < words.length - 1 && renderChar(' ')}
        </span>
      ))}
    </div>
  );
};

export const LetterReveal: React.FC<{
  text: string;
  className?: string;
  delay?: number;
  stagger?: number;
}> = ({ text, className = '', delay = 0, stagger = 0.02 }) => {
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const ready = useContentReady() && inView;
  const introDelay = useIntroDelay();
  let charIdx = 0;

  return (
    <span ref={ref} className={`letter-reveal ${className}`}>
      <span className="sr-only">{text}</span>
      {text.split(' ').map((word, wIdx, arr) => (
        <span aria-hidden="true" key={wIdx}>
          <span className="letter-reveal__word">
            {word.split('').map((ch) => {
              const idx = charIdx++;
              return (
                <span className="letter-reveal__char" key={idx}>
                  <motion.span
                    className="letter-reveal__letter"
                    initial={{ y: '110%' }}
                    animate={{ y: ready ? '0%' : '110%' }}
                    transition={{
                      duration: 0.8,
                      ease: EASE_OUT_EXPO,
                      delay: introDelay + delay + idx * stagger,
                    }}
                  >
                    {ch}
                  </motion.span>
                </span>
              );
            })}
          </span>
          {wIdx < arr.length - 1 ? ' ' : null}
        </span>
      ))}
    </span>
  );
};

const motionTags = {
  p: motion.p,
  span: motion.span,
  div: motion.div,
  h2: motion.h2,
  h3: motion.h3,
  ul: motion.ul,
};

export const FadeReveal: React.FC<{
  as?: keyof typeof motionTags;
  className?: string;
  delay?: number;
  children: React.ReactNode;
}> = ({ as = 'p', className, delay = 0, children }) => {
  const ref = useRef<HTMLElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.3 });
  const ready = useContentReady() && inView;
  const introDelay = useIntroDelay();
  const Tag = motionTags[as] as React.ElementType;

  return (
    <Tag
      ref={ref}
      className={className}
      initial={{ opacity: 0 }}
      animate={{ opacity: ready ? 1 : 0 }}
      transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: introDelay + delay }}
    >
      {children}
    </Tag>
  );
};

const ScrollWord: React.FC<{
  word: string;
  progress: MotionValue<number>;
  range: [number, number];
  dim: number;
}> = ({ word, progress, range, dim }) => {
  const opacity = useTransform(progress, range, [dim, 1]);
  const highlighted = /^\*.+\*[.,!?]?$/.test(word);
  const cleanWord = highlighted ? word.replace(/\*/g, '') : word;
  return (
    <motion.span
      className={highlighted ? 'serif' : undefined}
      style={{ opacity, display: 'inline-block', marginRight: '0.25em' }}
    >
      {cleanWord}
    </motion.span>
  );
};

export const ScrollRevealWords: React.FC<{
  text: string;
  className?: string;
  dim?: number;
}> = ({ text, className = '', dim = 0.18 }) => {
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.85', 'end 0.45'],
  });
  const words = text.split(' ');
  return (
    <p ref={ref} className={className}>
      {words.map((word, idx) => (
        <ScrollWord
          key={idx}
          word={word}
          progress={scrollYProgress}
          range={[idx / words.length, (idx + 1) / words.length]}
          dim={dim}
        />
      ))}
    </p>
  );
};

const ScrollChar: React.FC<{
  char: string;
  progress: MotionValue<number>;
  range: [number, number];
  isLight: boolean;
}> = ({ char, progress, range, isLight }) => {
  const color = useTransform(
    progress,
    range,
    isLight ? ['#b8bdd9', '#0a0e2a'] : ['#2a3066', '#f4f2ee']
  );
  return (
    <motion.span style={{ color }} className="text-reveal__char">
      {char}
    </motion.span>
  );
};

export const ScrollRevealChars: React.FC<{
  text: string;
  className?: string;
}> = ({ text, className = '' }) => {
  const { theme } = useAppState();
  const isLight = theme === 'light';
  const ref = useRef<HTMLParagraphElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start 0.9', 'start 0.3'],
  });
  const chars = text.split('');
  return (
    <p ref={ref} className={`text-reveal ${className}`}>
      {chars.map((char, idx) => (
        <ScrollChar
          key={idx}
          char={char}
          progress={scrollYProgress}
          range={[idx / chars.length, (idx + 1) / chars.length]}
          isLight={isLight}
        />
      ))}
    </p>
  );
};
