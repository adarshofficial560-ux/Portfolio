import React, { useRef, useState } from 'react';
import { AnimatePresence, motion, useInView, useScroll, useTransform } from 'motion/react';
import {
  FadeReveal,
  LetterReveal,
  RollInText,
  ScrollRevealChars,
  ScrollRevealWords,
} from '../components/TextPrimitives';
import { useContentReady } from '../lib/appState';

const EASE_OUT_EXPO: [number, number, number, number] = [0.16, 1, 0.3, 1];

const STATUS_CYCLE = ['Ideating', 'Building', 'Shipped'] as const;
type BuildStatus = (typeof STATUS_CYCLE)[number];

const STATUS_CLASS: Record<BuildStatus, string> = {
  Ideating: 'none',
  Building: 'out',
  Shipped: 'touch',
};

interface ShippedItem {
  name: string;
  tags: string[];
  status: BuildStatus;
  scope: string;
  history: { when: string; what: string }[];
}

const INITIAL_BUILDS: ShippedItem[] = [
  {
    name: 'Annsarthi',
    tags: ['React', 'Node.js'],
    status: 'Shipped',
    scope: 'AgriTech Queue',
    history: [
      { when: 'Problem', what: 'Farmers waiting hours at grain procurement centers' },
      { when: 'Build', what: 'Slot engine + live weighbridge queue + payout tracker' },
      { when: 'Shipped', what: 'Full-stack procurement flow live and tested' },
    ],
  },
  {
    name: 'AvyanPrakriti',
    tags: ['TypeScript', 'PWA'],
    status: 'Shipped',
    scope: 'Eco Action',
    history: [
      { when: 'Spark', what: 'Turning campus eco-drives into measurable action' },
      { when: 'Shipped', what: 'Impact tracking & volunteer initiative hub' },
    ],
  },
  {
    name: 'REST API Core',
    tags: ['Node.js', 'PostgreSQL'],
    status: 'Building',
    scope: 'Backend Infra',
    history: [
      { when: 'Design', what: 'Clean schema modeling and reliable endpoint architecture' },
    ],
  },
  {
    name: 'Design System AK',
    tags: ['Motion', 'Three.js'],
    status: 'Shipped',
    scope: 'Frontend Craft',
    history: [
      { when: 'Craft', what: '60fps Lenis + WebGL + custom cursor primitives' },
    ],
  },
  {
    name: 'Next Big Idea',
    tags: ['0 → 1'],
    status: 'Ideating',
    scope: 'Lab Experiment',
    history: [
      { when: 'Notes', what: 'Looking for the next high-friction problem to simplify' },
    ],
  },
];

const RING_RADIUS = 30;
const RING_CIRC = 2 * Math.PI * RING_RADIUS;

const ShipLogDemo: React.FC = () => {
  const [items, setItems] = useState<ShippedItem[]>(INITIAL_BUILDS);
  const [tab, setTab] = useState<'all' | 'shipped'>('all');
  const [selectedName, setSelectedName] = useState<string | null>(null);
  const [interacted, setInteracted] = useState(false);

  const counts = STATUS_CYCLE.map((st) => items.filter((i) => i.status === st).length);
  const activeBuilds = counts[1];
  const filtered = tab === 'all' ? items : items.filter((i) => i.status === 'Shipped');
  const selected = items.find((i) => i.name === selectedName);

  const cycleStatus = (name: string) => {
    setInteracted(true);
    setItems((prev) =>
      prev.map((item) => {
        if (item.name !== name) return item;
        const nextStatus =
          STATUS_CYCLE[(STATUS_CYCLE.indexOf(item.status) + 1) % STATUS_CYCLE.length];
        return {
          ...item,
          status: nextStatus,
          history: [
            ...item.history,
            { when: 'Today', what: `Status moved to ${nextStatus.toLowerCase()}` },
          ],
        };
      })
    );
  };

  const lengths = counts.map((c) => (c / items.length) * RING_CIRC);
  const segments = STATUS_CYCLE.map((st, idx) => ({
    st,
    len: lengths[idx],
    offset: lengths.slice(0, idx).reduce((a, b) => a + b, 0),
  }));

  return (
    <div className="demo demo--crm">
      <div className="demo__phone">
        <div className="demo__phone-bar">
          <strong>ShipLog</strong>
        </div>

        <div className="crm__stats">
          <div className="crm__stat crm__stat--ring">
            <div>
              <span>Projects</span>
              <b>{items.length}</b>
            </div>
            <svg viewBox="0 0 80 80" aria-hidden="true">
              <circle cx="40" cy="40" r={RING_RADIUS} className="crm__ring-track" />
              {segments.map(({ st, len, offset }) => (
                <motion.circle
                  key={st}
                  cx="40"
                  cy="40"
                  r={RING_RADIUS}
                  className={`crm__ring-seg is-${STATUS_CLASS[st]}`}
                  strokeDasharray={`${len} ${RING_CIRC}`}
                  animate={{ strokeDashoffset: -offset }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                />
              ))}
            </svg>
          </div>

          <div className="crm__stat">
            <span>In flight</span>
            <b>{activeBuilds}</b>
          </div>
        </div>

        <div className="crm__tabs" role="tablist">
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'all'}
            className={tab === 'all' ? 'is-active' : ''}
            onClick={() => {
              setTab('all');
              setInteracted(true);
            }}
          >
            All builds
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={tab === 'shipped'}
            className={tab === 'shipped' ? 'is-active' : ''}
            onClick={() => {
              setTab('shipped');
              setInteracted(true);
            }}
          >
            Shipped <small>{counts[2]}</small>
          </button>
        </div>

        <ul className="crm__list">
          <AnimatePresence initial={false}>
            {filtered.map((item) => (
              <motion.li
                key={item.name}
                layout
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                transition={{ duration: 0.25 }}
              >
                <button
                  type="button"
                  className="crm__row"
                  onClick={() => {
                    setSelectedName(item.name);
                    setInteracted(true);
                  }}
                >
                  <span className="crm__name">{item.name}</span>
                  <span className="crm__meta">
                    {item.tags.join(', ')} · {item.scope}
                  </span>
                </button>
                <button
                  type="button"
                  className={`crm__status is-${STATUS_CLASS[item.status]}`}
                  onClick={() => cycleStatus(item.name)}
                  aria-label={`${item.name}: ${item.status}. Change status`}
                >
                  {item.status}
                </button>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <AnimatePresence>
          {selected && (
            <motion.div
              className="crm__sheet"
              initial={{ y: '100%' }}
              animate={{ y: 0 }}
              exit={{ y: '100%' }}
              transition={{ type: 'spring', stiffness: 260, damping: 30 }}
            >
              <div className="crm__sheet-head">
                <div>
                  <strong>{selected.name}</strong>
                  <span>{selected.scope}</span>
                </div>
                <button type="button" onClick={() => setSelectedName(null)}>
                  Close
                </button>
              </div>
              <span className={`crm__status is-${STATUS_CLASS[selected.status]}`}>
                {selected.status}
              </span>
              <ol className="crm__timeline">
                {selected.history.map((h, i) => (
                  <li key={i}>
                    <b>{h.when}</b>
                    {h.what}
                  </li>
                ))}
              </ol>
            </motion.div>
          )}
        </AnimatePresence>
      </div>

      <div className="demo__hint">
        <AnimatePresence>
          {!interacted && (
            <motion.p
              className="demo__hint-bubble"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              Tap a status to advance a build, or open one to inspect its shipping log.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const ShipperInfraSection: React.FC = () => {
  const ref = useRef<HTMLElement>(null);
  const ready = useContentReady();
  const inView = useInView(ref, { once: true, amount: 0.3 }) && ready;

  return (
    <section
      className="relationship-infra"
      ref={ref}
      aria-label="Shipping Infrastructure - From Idea to Production"
    >
      <div className="relationship-infra__content">
        <h2 className="relationship-infra__title">
          <LetterReveal text="SHIPPING INFRASTRUCTURE" stagger={0.015} />
        </h2>
        <motion.div
          className="relationship-infra__text"
          initial={{ opacity: 0 }}
          animate={inView ? { opacity: 1 } : {}}
          transition={{ duration: 0.5, ease: EASE_OUT_EXPO, delay: 0.4 }}
        >
          <p>Ideas are cheap until someone cares enough to ship them into the real world.</p>
          <p>
            Every project starts with friction I refuse to ignore—whether it&apos;s farmers
            waiting in long mandi queues in Annsarthi or students turning eco-intent into action in
            AvyanPrakriti.
          </p>
          <p>
            I stay biased toward momentum: sketch the architecture, build the backend, polish the
            pixels, and get it into real hands before doubt catches up.
          </p>
        </motion.div>
      </div>

      <div className="relationship-infra__demo">
        <span className="demo__try">Try it</span>
        <ShipLogDemo />
      </div>
    </section>
  );
};

const CREDO_PILLARS = [
  {
    title: 'Start With Human Friction',
    description:
      'Great software begins with empathy, not abstractions. Before writing a single route or component, I look closely at the human bottleneck—a farmer waiting for clarity, a community trying to coordinate change—and build backward from dignity and simplicity.',
  },
  {
    title: 'Craft Meets Courage',
    description:
      "Perfectionism hides fear; velocity without care creates noise. I believe in shipping things that feel alive—fast 60fps interactions, thoughtful typography, rock-solid APIs—while staying brave enough to put real work out there and improve it in the open.",
  },
  {
    title: 'Own The Entire Stack',
    description:
      'When you care about the outcome, front-end and back-end stop being separate islands. Designing the database schema, tuning the endpoint latency, and sculpting the micro-interaction are all part of one continuous promise to the user.',
  },
  {
    title: 'Consistency Compounds',
    description:
      "Every shipped project makes the next one sharper. Stay curious enough to learn what you don't know yet, humble enough to rewrite what isn't working, and relentless enough to turn 'someday' into a live URL today.",
  },
];

const ApproachSection: React.FC = () => (
  <section className="approach" id="approach" aria-label="Builder Philosophy and Credo">
    <div className="approach__container">
      <div className="approach__label">
        <FadeReveal as="h2">Philosophy</FadeReveal>
      </div>
      <div className="approach__content">
        {CREDO_PILLARS.map((item) => (
          <div className="approach__item" key={item.title}>
            <FadeReveal as="h3" className="approach__item-title">
              {item.title}
            </FadeReveal>
            <ScrollRevealChars text={item.description} className="approach__item-description" />
          </div>
        ))}
      </div>
    </div>
  </section>
);

const TOOLKIT = {
  Frontend: ['React & Next.js', 'TypeScript', 'Three.js & WebGL', 'Motion & Lenis', 'Tailwind & SCSS'],
  Backend: ['Node.js & Express', 'PostgreSQL', 'REST APIs', 'Auth & Security', 'SQL & Schemas'],
  Shipper: ['0 → 1 Product Execution', 'Annsarthi Architecture', 'AvyanPrakriti Platform', 'Docker & CI/CD', 'Cloud Deploys'],
};

export const AboutPage: React.FC = () => {
  const ready = useContentReady();
  const heroRef = useRef<HTMLElement>(null);
  const { scrollYProgress } = useScroll({
    target: heroRef,
    offset: ['start start', 'end start'],
  });
  const artY = useTransform(scrollYProgress, [0, 1], ['0%', '-18%']);
  const colorOpacity = useTransform(scrollYProgress, [0, 0.5], [0, 1]);

  return (
    <div className="about">
      <section className="about__hero" ref={heroRef}>
        <div className="about__intro">
          <FadeReveal as="span" className="heading-label">
            About
          </FadeReveal>
          <h1 className="about__name">
            <RollInText text="ADARSH" rowDelay={0.15} />
            <RollInText text="KUMAR" rowDelay={0.3} />
          </h1>
          <FadeReveal className="about__tagline" delay={0.6}>
            Build with empathy, engineer for scale, and{' '}
            <span className="serif">ship</span> before the moment passes.
          </FadeReveal>
        </div>

        <motion.div className="about__art" style={{ y: artY }} aria-hidden="true">
          <img src="/elemental-grey.png" alt="" />
          <motion.img src="/about-color.webp" alt="" style={{ opacity: colorOpacity }} />
        </motion.div>
      </section>

      <section className="about__story">
        <FadeReveal as="span" className="about__label">
          Why I build
        </FadeReveal>
        <ScrollRevealWords
          className="about__story-text"
          text="The distance between an idea and impact is *execution.* I didn't start writing code just to collect frameworks—I fell in love with the feeling of turning a blank terminal into something a real person relies on. Every project is a quiet promise: respect the *user's* time, sweat the unseen *details,* and never be afraid to ship."
        />
        <FadeReveal className="about__story-small" delay={0.2}>
          Whether I&apos;m designing fluid motion on the frontend or modeling clean schemas and
          REST APIs on the backend, I believe small, determined builders can move mountains when
          curiosity meets relentless follow-through.
        </FadeReveal>
      </section>

      <ShipperInfraSection />
      <ApproachSection />

      <section className="about__skills">
        <h2 className="about__skills-title">
          <FadeReveal as="span" className="heading-label">
            Skills
          </FadeReveal>{' '}
          <LetterReveal text="TOOLKIT" delay={0.1} />
        </h2>
        <div className="about__skills-grid">
          {Object.entries(TOOLKIT).map(([group, items]) => (
            <div className="about__skill-group" key={group}>
              <FadeReveal as="span" className="about__label">
                {group}
              </FadeReveal>
              <ul>
                {items.map((item, idx) => (
                  <motion.li
                    key={item}
                    initial={{ opacity: 0, y: 16 }}
                    whileInView={ready ? { opacity: 1, y: 0 } : undefined}
                    viewport={{ once: true }}
                    transition={{ duration: 0.6, ease: EASE_OUT_EXPO, delay: idx * 0.05 }}
                  >
                    {item}
                  </motion.li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </section>
    </div>
  );
};
