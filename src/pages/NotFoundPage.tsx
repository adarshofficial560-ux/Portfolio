import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import { motion } from 'motion/react';
import { FadeReveal, LetterReveal, RollingText } from '../components/TextPrimitives';

const MinimalistPuppy: React.FC = () => {
  const svgRef = useRef<SVGSVGElement>(null);
  const [pupil, setPupil] = useState({ x: 0, y: 0 });
  const [petCount, setPetCount] = useState(0);
  const [wagging, setWagging] = useState(false);

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      const rect = svgRef.current?.getBoundingClientRect();
      if (!rect) return;
      const dx = (e.clientX - (rect.left + rect.width / 2)) / Math.max(1, window.innerWidth * 0.5);
      const dy = (e.clientY - (rect.top + rect.height / 2)) / Math.max(1, window.innerHeight * 0.5);
      setPupil({
        x: Math.max(-3.5, Math.min(3.5, dx * 6)),
        y: Math.max(-2.5, Math.min(2.5, dy * 5)),
      });
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    return () => window.removeEventListener('pointermove', onMove);
  }, []);

  const handlePet = () => {
    setPetCount((c) => c + 1);
    setWagging(true);
    window.setTimeout(() => setWagging(false), 1200);
  };

  return (
    <div
      className="not-found__puppy-wrap"
      onMouseEnter={() => setWagging(true)}
      onMouseLeave={() => setWagging(false)}
    >
      <motion.button
        type="button"
        className="not-found__puppy-btn"
        onClick={handlePet}
        whileTap={{ scale: 0.96 }}
        data-cursor={petCount > 0 ? 'Woof! 🐾' : 'Pet Puppy'}
        aria-label="Cute minimalist puppy, click to pet"
      >
        <svg
          ref={svgRef}
          viewBox="0 0 260 240"
          className="not-found__puppy-svg"
          fill="none"
          xmlns="http://www.w3.org/2000/svg"
        >
          {/* Shadow */}
          <ellipse cx="130" cy="216" rx="68" ry="10" className="puppy-shadow" />

          {/* Wagging Tail */}
          <motion.path
            d="M178 174C202 172 216 154 212 134"
            className="puppy-stroke"
            strokeWidth="7"
            strokeLinecap="round"
            animate={wagging ? { rotate: [-12, 18, -12] } : { rotate: [-4, 6, -4] }}
            transition={{
              duration: wagging ? 0.28 : 1.4,
              repeat: Infinity,
              ease: 'easeInOut',
            }}
            style={{ originX: '178px', originY: '174px' }}
          />

          {/* Body */}
          <path
            d="M84 196C84 152 104 126 130 126C156 126 176 152 176 196V208C176 211 173 214 170 214H90C87 214 84 211 84 208V196Z"
            className="puppy-fill puppy-stroke"
            strokeWidth="5"
          />

          {/* Front Paws */}
          <path d="M108 176V212M152 176V212" className="puppy-stroke" strokeWidth="5" strokeLinecap="round" />
          <ellipse cx="104" cy="212" rx="11" ry="6" className="puppy-fill puppy-stroke" strokeWidth="4.5" />
          <ellipse cx="156" cy="212" rx="11" ry="6" className="puppy-fill puppy-stroke" strokeWidth="4.5" />

          {/* Collar */}
          <path d="M104 134C118 142 142 142 156 134" className="puppy-collar" strokeWidth="6" strokeLinecap="round" />
          <circle cx="130" cy="144" r="5" className="puppy-tag" />

          {/* Floppy Ears */}
          <motion.path
            d="M82 68C62 72 52 100 60 124C66 138 82 132 84 114"
            className="puppy-ear puppy-stroke"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={wagging ? { rotate: -8 } : { rotate: 0 }}
            style={{ originX: '82px', originY: '68px' }}
          />
          <motion.path
            d="M178 68C198 72 208 100 200 124C194 138 178 132 176 114"
            className="puppy-ear puppy-stroke"
            strokeWidth="5"
            strokeLinecap="round"
            strokeLinejoin="round"
            animate={wagging ? { rotate: 8 } : { rotate: 0 }}
            style={{ originX: '178px', originY: '68px' }}
          />

          {/* Head */}
          <rect
            x="80"
            y="46"
            width="100"
            height="88"
            rx="44"
            className="puppy-fill puppy-stroke"
            strokeWidth="5"
          />

          {/* Eyes */}
          <g>
            <circle cx="109" cy="88" r="6.5" className="puppy-eye-bg" />
            <circle cx="151" cy="88" r="6.5" className="puppy-eye-bg" />
            <circle cx={109 + pupil.x} cy={88 + pupil.y} r="3.4" className="puppy-pupil" />
            <circle cx={151 + pupil.x} cy={88 + pupil.y} r="3.4" className="puppy-pupil" />
            <circle cx={110.5 + pupil.x} cy={86.5 + pupil.y} r="1.4" fill="#ffffff" />
            <circle cx={152.5 + pupil.x} cy={86.5 + pupil.y} r="1.4" fill="#ffffff" />
          </g>

          {/* Minimalist Nose & Smile */}
          <ellipse cx="130" cy="102" rx="7" ry="4.5" className="puppy-nose" />
          <path
            d="M122 110C125 114 128 114 130 110C132 114 135 114 138 110"
            className="puppy-stroke"
            strokeWidth="3.5"
            strokeLinecap="round"
            strokeLinejoin="round"
          />
          {wagging && (
            <path
              d="M127 113C127 119 133 119 133 113"
              fill="#ff5e78"
            />
          )}
        </svg>

        <span className="not-found__puppy-note">
          {petCount === 0
            ? 'Lost pup · tap to say hi'
            : petCount === 1
            ? 'Woof! This page wandered off.'
            : `Good boy ×${petCount}`}
        </span>
      </motion.button>
    </div>
  );
};

export const NotFoundPage: React.FC = () => {
  return (
    <section
      className="page-intro page-intro--full not-found not-found--konpo"
      aria-label="404 Page Not Found"
    >
      <div className="not-found__grid">
        <div className="not-found__copy">
          <FadeReveal className="page-intro__eyebrow">404</FadeReveal>
          <h1 className="page-intro__title not-found__title">
            <LetterReveal text="NOT FOUND!" delay={0.1} />
          </h1>
          <FadeReveal className="page-intro__text" delay={0.35}>
            Even our puppy couldn&apos;t fetch this page. Head back home or explore live builds in
            the Playground.
          </FadeReveal>

          <FadeReveal as="div" className="not-found__actions" delay={0.5}>
            <Link to="/" className="home__works-link" data-cursor="Home">
              <RollingText text="GO HOME →" staggerDelay={0.02} />
            </Link>
            <Link to="/playground" className="not-found__home-btn" data-cursor="Playground">
              <RollingText text="PLAYGROUND →" staggerDelay={0.02} />
            </Link>
          </FadeReveal>
        </div>

        <MinimalistPuppy />
      </div>
    </section>
  );
};
