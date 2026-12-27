import React, { useEffect, useRef, useState } from 'react';
import { Link } from 'react-router-dom';
import {
  AnimatePresence,
  motion,
  useAnimationFrame,
  useMotionTemplate,
  useMotionValue,
  useMotionValueEvent,
  useScroll,
  useSpring,
  useTransform,
  useVelocity,
  useInView,
} from 'motion/react';
import { Navbar } from '../components/Navbar';
import {
  FadeReveal,
  LetterReveal,
  RollInText,
  RollingText,
  ScrollRevealWords,
  useMediaQuery,
} from '../components/TextPrimitives';
import { useContentReady, useIntroDelay } from '../lib/appState';
import { scrollToPosition } from '../lib/scroll';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

// Crisp geometric tech & project emblems for the two-row infinite marquee
const makeIconBadge = (innerSvg: string, bg = '#141a45') =>
  `data:image/svg+xml,${encodeURIComponent(
    `<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 120 120">
      <rect width="120" height="120" fill="${bg}"/>
      ${innerSvg}
    </svg>`
  )}`;

interface MarqueeItem {
  name: string;
  slug: string;
  logo: string;
  to: string;
}

const MARQUEE_ITEMS: MarqueeItem[] = [
  {
    name: 'Annsarthi',
    slug: 'annsarthi',
    logo: makeIconBadge(
      `<circle cx="60" cy="60" r="36" fill="none" stroke="#8f9bff" stroke-width="3"/>
       <path d="M60 28V92M45 48C45 38 60 32 60 32C60 32 75 38 75 48C75 58 60 64 60 64C60 64 45 58 45 48ZM43 70C43 61 60 56 60 56C60 56 77 61 77 70C77 79 60 85 60 85C60 85 43 79 43 70Z" fill="none" stroke="#f4f2ee" stroke-width="3.5" stroke-linejoin="round"/>`,
      '#16227a'
    ),
    to: '/playground',
  },
  {
    name: 'AvyanPrakriti',
    slug: 'avyan',
    logo: makeIconBadge(
      `<path d="M32 82C32 50 54 32 88 32C88 66 70 88 38 88C34 88 32 85 32 82Z" fill="none" stroke="#34d399" stroke-width="4" stroke-linejoin="round"/>
       <path d="M32 86C46 72 62 56 86 34" stroke="#f4f2ee" stroke-width="3.5" stroke-linecap="round"/>`,
      '#0f2938'
    ),
    to: '/playground',
  },
  {
    name: 'React',
    slug: 'react',
    logo: makeIconBadge(
      `<circle cx="60" cy="60" r="7" fill="#61dafb"/>
       <ellipse cx="60" cy="60" rx="34" ry="13" fill="none" stroke="#61dafb" stroke-width="3"/>
       <ellipse cx="60" cy="60" rx="34" ry="13" fill="none" stroke="#61dafb" stroke-width="3" transform="rotate(60 60 60)"/>
       <ellipse cx="60" cy="60" rx="34" ry="13" fill="none" stroke="#61dafb" stroke-width="3" transform="rotate(120 60 60)"/>`
    ),
    to: '/playground',
  },
  {
    name: 'TypeScript',
    slug: 'ts',
    logo: makeIconBadge(
      `<rect x="24" y="24" width="72" height="72" rx="14" fill="#3178c6"/>
       <text x="64" y="80" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="36" fill="#ffffff">TS</text>`
    ),
    to: '/playground',
  },
  {
    name: 'Node.js',
    slug: 'node',
    logo: makeIconBadge(
      `<polygon points="60,22 93,41 93,79 60,98 27,79 27,41" fill="none" stroke="#4ade80" stroke-width="4.5" stroke-linejoin="round"/>
       <text x="60" y="67" text-anchor="middle" font-family="Inter,Arial,sans-serif" font-weight="800" font-size="20" fill="#86efac">NODE</text>`
    ),
    to: '/playground',
  },
  {
    name: 'PostgreSQL',
    slug: 'pg',
    logo: makeIconBadge(
      `<ellipse cx="60" cy="40" rx="26" ry="10" fill="none" stroke="#818cf8" stroke-width="4"/>
       <path d="M34 40V78C34 84 46 88 60 88C74 88 86 84 86 78V40" fill="none" stroke="#818cf8" stroke-width="4"/>
       <path d="M34 59C34 65 46 69 60 69C74 69 86 65 86 59" fill="none" stroke="#a5b4fc" stroke-width="3.5"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Next.js',
    slug: 'next',
    logo: makeIconBadge(
      `<circle cx="60" cy="60" r="34" fill="#090c22" stroke="#f4f2ee" stroke-width="3"/>
       <path d="M46 78V42L78 82M74 42V66" stroke="#f4f2ee" stroke-width="4.5" stroke-linecap="round" stroke-linejoin="round"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Three.js',
    slug: 'three',
    logo: makeIconBadge(
      `<polygon points="60,24 94,84 26,84" fill="none" stroke="#c084fc" stroke-width="4" stroke-linejoin="round"/>
       <polygon points="60,44 76,74 44,74" fill="none" stroke="#f4f2ee" stroke-width="3" stroke-linejoin="round"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Python',
    slug: 'python',
    logo: makeIconBadge(
      `<path d="M42 46C42 36 50 30 60 30C70 30 76 36 76 46V56H48V62H76C76 72 70 88 60 88C50 88 44 82 44 72" fill="none" stroke="#38bdf8" stroke-width="4.5" stroke-linecap="round"/>
       <circle cx="52" cy="40" r="3" fill="#fde047"/>
       <circle cx="68" cy="78" r="3" fill="#fde047"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Docker',
    slug: 'docker',
    logo: makeIconBadge(
      `<rect x="34" y="46" width="12" height="12" rx="2" fill="#38bdf8"/>
       <rect x="49" y="46" width="12" height="12" rx="2" fill="#38bdf8"/>
       <rect x="64" y="46" width="12" height="12" rx="2" fill="#38bdf8"/>
       <rect x="49" y="31" width="12" height="12" rx="2" fill="#7dd3fc"/>
       <path d="M26 62H94C90 78 78 86 58 86C40 86 28 76 26 62Z" fill="#0ea5e9"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Tailwind',
    slug: 'tailwind',
    logo: makeIconBadge(
      `<path d="M36 54C40 40 50 36 60 44C66 49 72 52 84 44C80 58 70 62 60 54C54 49 48 46 36 54ZM36 74C40 60 50 56 60 64C66 69 72 72 84 64C80 78 70 82 60 74C54 69 48 66 36 74Z" fill="#38bdf8"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Vite',
    slug: 'vite',
    logo: makeIconBadge(
      `<polygon points="28,32 92,32 60,92" fill="none" stroke="#a78bfa" stroke-width="4" stroke-linejoin="round"/>
       <polygon points="58,36 46,62 60,62 54,82 74,54 60,54" fill="#fde047"/>`
    ),
    to: '/playground',
  },
  {
    name: 'GitHub',
    slug: 'github',
    logo: makeIconBadge(
      `<circle cx="60" cy="60" r="34" fill="#f4f2ee"/>
       <path d="M48 82V72C42 74 39 69 37 66M68 82V70C68 65 65 63 63 62C71 61 78 58 78 46C78 42 76 38 73 36C74 34 74 30 72 28C72 28 69 27 62 31C59 30 56 30 53 31C46 27 43 28 43 28C41 30 41 34 42 36C39 38 37 42 37 46C37 58 44 61 52 62C50 63 48 66 48 70" fill="none" stroke="#0a0e2a" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`
    ),
    to: '/playground',
  },
  {
    name: 'Motion',
    slug: 'motion',
    logo: makeIconBadge(
      `<path d="M28 76L46 36L60 64L74 36L92 76" fill="none" stroke="#f472b6" stroke-width="6" stroke-linecap="round" stroke-linejoin="round"/>`
    ),
    to: '/playground',
  },
];

const HERO_ROWS = ['FRONTEND DEVELOPER', 'BACKEND DEVELOPER', 'SHIPPER'];

const HeroSection: React.FC = () => {
  const ready = useContentReady();
  const heroRef = useRef<HTMLElement>(null);
  const greyRef = useRef<HTMLImageElement>(null);
  const { scrollY } = useScroll();
  const visibility = useTransform(scrollY, (v) =>
    v >= (heroRef.current?.offsetHeight ?? window.innerHeight) ? 'hidden' : 'visible'
  );

  const maskX = useMotionValue(0);
  const maskY = useMotionValue(0);
  const ringClientX = useMotionValue(0);
  const ringClientY = useMotionValue(0);
  const targetRadius = useMotionValue(0);
  const radius = useSpring(targetRadius, { stiffness: 260, damping: 28, mass: 0.4 });
  const clipPath = useMotionTemplate`circle(${radius}px at ${maskX}px ${maskY}px)`;
  const diameter = useTransform(radius, (r) => r * 2);
  const ringOpacity = useTransform(radius, [0, 10], [0, 1]);
  const ringLeft = useTransform([ringClientX, diameter], ([cx, d]: number[]) => cx - d / 2);
  const ringTop = useTransform([ringClientY, diameter], ([cy, d]: number[]) => cy - d / 2);
  const backLeft = useTransform([maskX, diameter], ([mx, d]: number[]) => mx - d / 2);
  const backTop = useTransform([maskY, diameter], ([my, d]: number[]) => my - d / 2);

  const alphaMapRef = useRef<{ data: Uint8ClampedArray; size: number } | null>(null);

  useEffect(() => {
    const img = new Image();
    img.src = '/elemental-grey.png';
    img.onload = () => {
      const c = document.createElement('canvas');
      c.width = c.height = 256;
      const ctx = c.getContext('2d', { willReadFrequently: true });
      if (ctx) {
        ctx.drawImage(img, 0, 0, 256, 256);
        alphaMapRef.current = { data: ctx.getImageData(0, 0, 256, 256).data, size: 256 };
      }
    };
  }, []);

  const hitOpaquePixel = (localX: number, localY: number, rect: DOMRect) => {
    const map = alphaMapRef.current;
    if (!map) return true;
    const side = Math.min(rect.width, rect.height);
    const ox = (rect.width - side) / 2;
    const oy = (rect.height - side) / 2;
    const nx = (localX - ox) / side;
    const ny = (localY - oy) / side;
    if (nx < 0 || nx >= 1 || ny < 0 || ny >= 1) return false;
    const px = Math.floor(nx * map.size);
    const py = Math.floor(ny * map.size);
    for (let dy = -2; dy <= 2; dy++) {
      for (let dx = -2; dx <= 2; dx++) {
        const x = px + dx;
        const y = py + dy;
        if (x >= 0 && y >= 0 && x < map.size && y < map.size) {
          if (map.data[(y * map.size + x) * 4 + 3] > 40) return true;
        }
      }
    }
    return false;
  };

  const onMouseMove = (e: React.MouseEvent<HTMLImageElement>) => {
    const rect = greyRef.current?.getBoundingClientRect();
    if (rect) {
      const lx = e.clientX - rect.left;
      const ly = e.clientY - rect.top;
      maskX.set(lx);
      maskY.set(ly);
      targetRadius.set(hitOpaquePixel(lx, ly, rect) ? rect.height * 0.32 : 0);
    }
    ringClientX.set(e.clientX);
    ringClientY.set(e.clientY);
  };

  const onMouseLeave = () => targetRadius.set(0);

  return (
    <motion.section
      ref={heroRef}
      className="hero"
      style={{ visibility }}
      aria-label="Adarsh Kumar - Frontend Developer, Backend Developer / Shipper"
    >
      <div className="hero__container">
        <Navbar />
        <div className="hero__content">
          <h1 className="hero__title">
            {HERO_ROWS.map((row, idx) => (
              <span className="hero__title-row" key={row}>
                <RollInText text={row} rowDelay={0.25 + idx * 0.15} afterLoader={false} />
              </span>
            ))}
          </h1>
        </div>

        <motion.div
          className="hero__social"
          initial={{ opacity: 0 }}
          animate={{ opacity: ready ? 1 : 0 }}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.7 }}
        >
          <Link to="https://www.linkedin.com/in/adarsh-kumar-5734a8372/" data-cursor="Linkedin">
            ADARSH KUMAR
          </Link>
        </motion.div>

        <motion.div
          className="hero__character"
          initial={{ opacity: 0, y: 40 }}
          animate={{ opacity: ready ? 1 : 0, y: ready ? 0 : 40 }}
          transition={{ duration: 0.8, ease: EASE_OUT_EXPO, delay: 0.3 }}
        >
          <motion.img
            ref={greyRef}
            src="/elemental-grey.png"
            alt=""
            className="hero__character-img hero__character-img--grey"
            onMouseMove={onMouseMove}
            onMouseLeave={onMouseLeave}
          />
          <motion.div
            className="hero__character-backdrop"
            style={{ left: backLeft, top: backTop, width: diameter, height: diameter }}
          />
          <motion.img
            src="/elemental-color.png"
            alt=""
            className="hero__character-img hero__character-img--color"
            style={{ clipPath }}
          />
        </motion.div>

        <motion.div
          className="hero__character-ring"
          style={{
            left: ringLeft,
            top: ringTop,
            width: diameter,
            height: diameter,
            opacity: ringOpacity,
          }}
        />
      </div>
    </motion.section>
  );
};

const ScrollingOutlineText: React.FC<{ text: string; className?: string }> = ({
  text,
  className = '',
}) => {
  const ref = useRef<HTMLDivElement>(null);
  const { scrollYProgress } = useScroll({
    target: ref,
    offset: ['start end', 'end start'],
  });
  const smooth = useSpring(scrollYProgress, { stiffness: 100, damping: 30, restDelta: 0.001 });
  const x = useTransform(smooth, [0, 1], ['-20%', '-30%']);

  return (
    <div ref={ref} className={`scrolling-text ${className}`}>
      <div className="scrolling-text__container">
        <motion.div className="scrolling-text__content" style={{ x }}>
          {Array(4)
            .fill(text)
            .map((t, i) => (
              <span className="scrolling-text__text" key={i}>
                {t}
              </span>
            ))}
        </motion.div>
      </div>
    </div>
  );
};

const wrapRange = (min: number, max: number, v: number) => {
  const span = max - min;
  return ((((v - min) % span) + span) % span) + min;
};

const MarqueeRow: React.FC<{ items: MarqueeItem[]; speed: number }> = ({ items, speed }) => {
  const basePos = useMotionValue(0);
  const { scrollY } = useScroll();
  const scrollVel = useSpring(useVelocity(scrollY), { damping: 50, stiffness: 400 });
  const velFactor = useTransform(scrollVel, [-2000, 0, 2000], [-4, 0, 4], { clamp: false });
  const dirRef = useRef(1);
  const hoveredRef = useRef(false);
  const speedScaleRef = useRef(1);
  const x = useTransform(basePos, (v) => `${wrapRange(-25, 0, v)}%`);

  useAnimationFrame((_, delta) => {
    const targetScale = hoveredRef.current ? 0.06 : 1;
    speedScaleRef.current += (targetScale - speedScaleRef.current) * Math.min(1, delta / 350);
    let step = speed * dirRef.current * speedScaleRef.current * (delta / 1000);
    const vf = velFactor.get();
    if (vf < 0) dirRef.current = -1;
    else if (vf > 0) dirRef.current = 1;
    step += step * Math.abs(vf);
    basePos.set(basePos.get() + step);
  });

  return (
    <div
      className="logo-marquee__row"
      onPointerEnter={(e) => {
        if (e.pointerType === 'mouse') hoveredRef.current = true;
      }}
      onPointerLeave={() => {
        hoveredRef.current = false;
      }}
    >
      <motion.div className="logo-marquee__track" style={{ x }}>
        {[0, 1, 2, 3].map((copy) =>
          items.map((item) => (
            <Link
              key={`${copy}-${item.slug}`}
              className="logo-marquee__item"
              to={item.to}
              tabIndex={copy === 0 ? 0 : -1}
              aria-hidden={copy !== 0}
              data-cursor={item.name}
            >
              <img src={item.logo} alt={copy === 0 ? item.name : ''} loading="lazy" />
            </Link>
          ))
        )}
      </motion.div>
    </div>
  );
};

const LogoMarquee: React.FC<{ items: MarqueeItem[] }> = ({ items }) => {
  const half = Math.ceil(items.length / 2);
  return (
    <div className="logo-marquee">
      <MarqueeRow items={items.slice(0, half)} speed={-1.6} />
      <MarqueeRow items={items.slice(half)} speed={1.6} />
    </div>
  );
};

const STAT_ITEMS = [
  { value: '2', label: 'flagship builds', note: 'Annsarthi & AvyanPrakriti' },
  { value: '100%', label: 'full-stack ownership', note: 'from pixels to APIs & deploys' },
  { value: '24/7', label: 'shipper mindset', note: 'always building & iterating' },
  { value: '0', label: 'excuses to stall', note: 'idea to live MVP fast' },
];

const DIGITS = '0123456789';

const OdometerValue: React.FC<{ value: string; delay: number }> = ({ value, delay }) => {
  const ready = useContentReady();
  const ref = useRef<HTMLSpanElement>(null);
  const inView = useInView(ref, { once: true, amount: 0.6 }) && ready;
  let digitIdx = 0;

  return (
    <span ref={ref} className="stats__value" aria-label={value}>
      {value.split('').map((ch, idx) => {
        if (!DIGITS.includes(ch)) {
          return (
            <span className="stats__char" aria-hidden="true" key={idx}>
              {ch}
            </span>
          );
        }
        const num = Number(ch);
        const dIdx = digitIdx++;
        return (
          <span className="stats__reel" aria-hidden="true" key={idx}>
            <motion.span
              className="stats__strip"
              initial={{ y: '0%' }}
              animate={inView ? { y: `${-(10 + num) * (100 / 20)}%` } : {}}
              transition={{ duration: 1.6 + dIdx * 0.15, ease: EASE_OUT_EXPO, delay: delay + dIdx * 0.08 }}
            >
              {(DIGITS + DIGITS).split('').map((d, j) => (
                <span key={j}>{d}</span>
              ))}
            </motion.span>
          </span>
        );
      })}
    </span>
  );
};

const StatsSection: React.FC = () => (
  <section className="stats" aria-label="Builder Numbers">
    <ul className="stats__grid">
      {STAT_ITEMS.map((item, idx) => (
        <li className="stats__item" key={item.label}>
          <OdometerValue value={item.value} delay={idx * 0.12} />
          <FadeReveal as="span" className="stats__label" delay={0.3 + idx * 0.12}>
            <span className="serif">{item.label}</span>
            <small>{item.note}</small>
          </FadeReveal>
        </li>
      ))}
    </ul>
  </section>
);

const CAPABILITIES = [
  {
    title: 'Frontend Development',
    text: 'Interfaces that feel alive, fast, and intentional—3D WebGL, buttery motion, accessible design systems, and crisp React architecture.',
    tags: ['React', 'TypeScript', 'Next.js', 'Three.js', 'Motion', 'Lenis', 'Vite', 'Tailwind'],
    image: makeIconBadge(
      `<circle cx="60" cy="60" r="30" fill="none" stroke="#8f9bff" stroke-width="3.5"/>
       <path d="M44 50L34 60L44 70M76 50L86 60L76 70M64 44L56 76" stroke="#f4f2ee" stroke-width="4" stroke-linecap="round" stroke-linejoin="round"/>`,
      '#162175'
    ),
  },
  {
    title: 'Backend Development',
    text: 'Resilient REST APIs, clean database schemas, and dependable services built to stay fast under real user load.',
    tags: ['Node.js', 'PostgreSQL', 'REST APIs', 'Auth', 'Docker'],
    image: makeIconBadge(
      `<ellipse cx="60" cy="40" rx="26" ry="10" fill="none" stroke="#34d399" stroke-width="4"/>
       <path d="M34 40V78C34 84 46 88 60 88C74 88 86 84 86 78V40" fill="none" stroke="#34d399" stroke-width="4"/>`,
      '#0f1c4d'
    ),
  },
  {
    title: 'Product Shipper',
    text: 'Zero-to-one execution: turning messy real-world bottlenecks like grain procurement in Annsarthi or eco drives in AvyanPrakriti into live products.',
    tags: ['Annsarthi', 'AvyanPrakriti', '0 → 1 MVP', 'System Design', 'Rapid Shipping'],
    image: makeIconBadge(
      `<path d="M60 26L78 62H64L60 92L42 56H56L60 26Z" fill="none" stroke="#ff425e" stroke-width="4" stroke-linejoin="round"/>`,
      '#231654'
    ),
  },
];

const CapabilitiesSection: React.FC = () => {
  const isMobile = useMediaQuery('(max-width: 768px)');
  const sectionRef = useRef<HTMLElement>(null);
  const [hoveredIdx, setHoveredIdx] = useState<number | null>(null);
  const [scrollOpenIdx, setScrollOpenIdx] = useState<number | null>(null);
  const [dismissedIdx, setDismissedIdx] = useState<number | null>(null);
  const [mobileOpenIdx, setMobileOpenIdx] = useState<number | null>(null);
  const manualScrollTargetRef = useRef<number | null>(null);

  const { scrollYProgress } = useScroll({
    target: sectionRef,
    offset: ['start start', 'end end'],
  });

  useMotionValueEvent(scrollYProgress, 'change', (v) => {
    if (manualScrollTargetRef.current !== null) return;
    const next = v <= 0.01 ? null : Math.min(CAPABILITIES.length - 1, Math.floor(v * CAPABILITIES.length));
    setScrollOpenIdx((prev) => {
      if (next !== prev) setDismissedIdx(null);
      return next;
    });
  });

  const openIdx = isMobile ? mobileOpenIdx : scrollOpenIdx === dismissedIdx ? null : scrollOpenIdx;

  const handleRowClick = (idx: number) => {
    if (isMobile) {
      setMobileOpenIdx(openIdx === idx ? null : idx);
      return;
    }
    if (openIdx === idx) {
      setDismissedIdx(idx);
      return;
    }
    setDismissedIdx(null);
    const el = sectionRef.current;
    if (!el) return;
    const top = el.getBoundingClientRect().top + window.scrollY;
    const span = el.offsetHeight - window.innerHeight;
    const dest = top + (span * (idx + 0.5)) / CAPABILITIES.length;
    if (Math.abs(dest - window.scrollY) < 2) {
      setScrollOpenIdx(idx);
      return;
    }
    manualScrollTargetRef.current = idx;
    setScrollOpenIdx(idx);
    const clear = () => {
      if (manualScrollTargetRef.current === idx) manualScrollTargetRef.current = null;
    };
    scrollToPosition(dest, { duration: 0.9, onComplete: clear });
    window.setTimeout(clear, 1300);
  };

  const rawX = useMotionValue(0);
  const rawY = useMotionValue(0);
  const floatX = useSpring(rawX, { stiffness: 260, damping: 26 });
  const floatY = useSpring(rawY, { stiffness: 260, damping: 26 });
  const listRef = useRef<HTMLUListElement>(null);
  const pointerPosRef = useRef({ x: -1, y: -1 });

  const updateFloatPos = (jump = false) => {
    const list = listRef.current;
    if (!list || pointerPosRef.current.x < 0) return;
    const rect = list.getBoundingClientRect();
    const lx = pointerPosRef.current.x - rect.left;
    const ly = pointerPosRef.current.y - rect.top;
    if (jump) {
      floatX.jump(lx);
      floatY.jump(ly);
    }
    rawX.set(lx);
    rawY.set(ly);
  };

  useEffect(() => {
    const onMove = (e: PointerEvent) => {
      pointerPosRef.current = { x: e.clientX, y: e.clientY };
    };
    const onScroll = () => {
      const list = listRef.current;
      if (!list || pointerPosRef.current.x < 0) return;
      const row = document
        .elementFromPoint(pointerPosRef.current.x, pointerPosRef.current.y)
        ?.closest<HTMLElement>('.services__row');
      if (row && list.contains(row)) {
        const idx = Number(row.dataset.index);
        setHoveredIdx((prev) => {
          if (prev === null) updateFloatPos(true);
          return idx;
        });
        updateFloatPos();
      } else {
        setHoveredIdx(null);
      }
    };
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => {
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('scroll', onScroll);
    };
  });

  return (
    <section
      ref={sectionRef}
      className={`services${isMobile ? '' : ' services--pinned'}`}
      style={isMobile ? undefined : { height: `calc(100vh + ${CAPABILITIES.length * 35}vh)` }}
      aria-label="What I build"
    >
      <div className="services__stage">
        <h2 className="services__heading">
          <FadeReveal as="span" className="heading-label">
            What I do
          </FadeReveal>{' '}
          <LetterReveal text="CAPABILITIES" delay={0.1} />
        </h2>

        <ul
          ref={listRef}
          className="services__list"
          onPointerMove={(e) => {
            pointerPosRef.current = { x: e.clientX, y: e.clientY };
            updateFloatPos();
          }}
          onPointerLeave={() => setHoveredIdx(null)}
        >
          {CAPABILITIES.map((cap, idx) => (
            <li
              key={cap.title}
              className={`services__row ${openIdx === idx ? 'is-open' : ''}`}
              data-index={idx}
              onPointerEnter={(e) => {
                pointerPosRef.current = { x: e.clientX, y: e.clientY };
                if (hoveredIdx === null) updateFloatPos(true);
                setHoveredIdx(idx);
              }}
              onClick={() => handleRowClick(idx)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' || e.key === ' ') {
                  e.preventDefault();
                  handleRowClick(idx);
                }
              }}
              tabIndex={0}
              aria-expanded={openIdx === idx}
            >
              <div className="services__head">
                <span className="services__num">0{idx + 1}</span>
                <h3 className="services__title">
                  <RollingText text={cap.title.toUpperCase()} staggerDelay={0.02} />
                </h3>
                <span className="services__plus" aria-hidden="true" />
              </div>

              <AnimatePresence initial={false}>
                {openIdx === idx && (
                  <motion.div
                    className="services__body"
                    initial={{ height: 0, opacity: 0 }}
                    animate={{ height: 'auto', opacity: 1 }}
                    exit={{ height: 0, opacity: 0 }}
                    transition={{ duration: 0.6, ease: EASE_OUT_EXPO }}
                  >
                    <p>{cap.text}</p>
                    <div className="services__tags">
                      {cap.tags.map((tag) => (
                        <span key={tag}>{tag}</span>
                      ))}
                    </div>
                  </motion.div>
                )}
              </AnimatePresence>
            </li>
          ))}

          <motion.div
            className="services__float"
            style={{ x: floatX, y: floatY }}
            animate={{ scale: hoveredIdx === null ? 0 : 1, opacity: hoveredIdx === null ? 0 : 1 }}
            transition={{ duration: 0.5, ease: EASE_OUT_EXPO }}
            aria-hidden="true"
          >
            {CAPABILITIES.map((cap, idx) => (
              <img
                key={cap.title}
                src={cap.image}
                alt=""
                style={{ opacity: hoveredIdx === idx ? 1 : 0 }}
              />
            ))}
          </motion.div>
        </ul>
      </div>
    </section>
  );
};

export const HomePage: React.FC = () => {
  return (
    <div className="home">
      <HeroSection />
      <div className="home__content">
        <section className="intro" aria-label="About Adarsh Kumar">
          <ScrollRevealWords
            className="intro__text"
            text="I'm Adarsh Kumar. I craft *fast* frontends, engineer *resilient* backends, and *ship* products that solve real problems—from rural grain mandis in *Annsarthi* to green campus action in *AvyanPrakriti.*"
          />
          <Link to="/about" className="intro__link">
            <RollingText text="MORE ABOUT ME →" staggerDelay={0.02} />
          </Link>
        </section>

        {/* Avoids /work tab and routes straight to Playground */}
        <section className="home__works" aria-label="Playground & Shipped Projects">
          <ScrollingOutlineText text="PLAYGROUND ©" />
          <LogoMarquee items={MARQUEE_ITEMS} />
          <Link to="/playground" className="home__works-link" data-cursor="Explore">
            <RollingText text="GO TO PLAYGROUND →" staggerDelay={0.02} />
          </Link>
        </section>

        <StatsSection />
        <CapabilitiesSection />
      </div>
    </div>
  );
};
