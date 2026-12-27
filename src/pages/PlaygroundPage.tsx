import React, { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { FadeReveal, LetterReveal, RollInText, RollingText } from '../components/TextPrimitives';

const STAGES = ['Slot Booked', 'Gate-In', 'Weighbridge', 'Quality OK', 'Paid'] as const;

interface GrainToken {
  id: string;
  crop: string;
  qty: string;
  stageIdx: number;
  eta: string;
}

const INITIAL_TOKENS: GrainToken[] = [
  { id: '#AS-104', crop: 'Wheat', qty: '40 Qtl', stageIdx: 2, eta: '12 min' },
  { id: '#AS-118', crop: 'Paddy', qty: '25 Qtl', stageIdx: 1, eta: '28 min' },
  { id: '#AS-129', crop: 'Mustard', qty: '15 Qtl', stageIdx: 0, eta: '45 min' },
];

const AnnsarthiDemo: React.FC = () => {
  const [tokens, setTokens] = useState<GrainToken[]>(INITIAL_TOKENS);
  const [selectedId, setSelectedId] = useState('#AS-104');
  const [cropInput, setCropInput] = useState('');
  const [interacted, setInteracted] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const counterRef = React.useRef(135);

  const selected = tokens.find((t) => t.id === selectedId) ?? tokens[0];
  const progress = selected ? (selected.stageIdx + 1) / STAGES.length : 0;

  const showToast = (msg: string) => {
    setToast(msg);
    window.setTimeout(() => setToast((curr) => (curr === msg ? null : curr)), 2600);
  };

  const advanceToken = (id: string) => {
    setInteracted(true);
    setTokens((prev) =>
      prev.map((t) => {
        if (t.id !== id) return t;
        const nextStage = (t.stageIdx + 1) % STAGES.length;
        const eta =
          nextStage === STAGES.length - 1
            ? 'Credited ✓'
            : `${Math.max(4, (STAGES.length - 1 - nextStage) * 10)} min`;
        showToast(`${t.id} (${t.crop}) → ${STAGES[nextStage]}`);
        return { ...t, stageIdx: nextStage, eta };
      })
    );
  };

  const bookNewSlot = (e: React.FormEvent) => {
    e.preventDefault();
    const crop = cropInput.trim() || 'Soybean';
    const newId = `#AS-${counterRef.current++}`;
    setInteracted(true);
    setTokens((prev) => [{ id: newId, crop, qty: '20 Qtl', stageIdx: 0, eta: '35 min' }, ...prev]);
    setSelectedId(newId);
    setCropInput('');
    showToast(`Slot booked for ${crop} (${newId})`);
  };

  return (
    <div className="demo demo--nag">
      <div className="demo__phone">
        <div className="demo__phone-bar">
          <strong>Annsarthi</strong>
          <span>Live Mandi Queue</span>
        </div>

        {/* Selected Token Live Progress Card */}
        {selected && (
          <div className="mandi__card">
            <div className="mandi__card-top">
              <div>
                <span className="mandi__badge">{selected.id}</span>
                <h4>
                  {selected.crop} · {selected.qty}
                </h4>
              </div>
              <button
                type="button"
                className="mandi__advance"
                onClick={() => advanceToken(selected.id)}
              >
                {selected.stageIdx === STAGES.length - 1 ? 'Restart' : 'Advance →'}
              </button>
            </div>

            <div className="mandi__bar-track">
              <motion.div
                className="mandi__bar-fill"
                animate={{ width: `${progress * 100}%` }}
                transition={{ type: 'spring', stiffness: 160, damping: 22 }}
              />
            </div>

            <div className="mandi__stages">
              {STAGES.map((stage, i) => (
                <span
                  key={stage}
                  className={
                    i < selected.stageIdx
                      ? 'is-done'
                      : i === selected.stageIdx
                      ? 'is-active'
                      : ''
                  }
                >
                  {stage}
                </span>
              ))}
            </div>
          </div>
        )}

        {/* Active Farmer Queue List */}
        <ul className="nag__list">
          <AnimatePresence initial={false}>
            {tokens.map((t) => (
              <motion.li
                key={t.id}
                layout
                initial={{ opacity: 0, y: -10 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, x: 40 }}
                className={t.stageIdx === STAGES.length - 1 ? 'is-done' : ''}
                style={{
                  border:
                    t.id === selected?.id ? '1px solid #8f9bff' : '1px solid transparent',
                  cursor: 'pointer',
                }}
                onClick={() => {
                  setSelectedId(t.id);
                  setInteracted(true);
                }}
              >
                <button
                  type="button"
                  className="nag__check"
                  onClick={(e) => {
                    e.stopPropagation();
                    advanceToken(t.id);
                  }}
                  aria-label={`Advance ${t.crop} stage`}
                />
                <span>
                  {t.id} · {t.crop} ({t.qty})
                </span>
                <em>{STAGES[t.stageIdx]}</em>
              </motion.li>
            ))}
          </AnimatePresence>
        </ul>

        <form className="nag__add" onSubmit={bookNewSlot}>
          <input
            value={cropInput}
            onChange={(e) => setCropInput(e.target.value)}
            placeholder="Book crop slot (e.g. Maize)"
            maxLength={24}
            aria-label="Crop name"
          />
          <button type="submit">Book</button>
        </form>

        <div className="nag__toasts" aria-live="polite">
          <AnimatePresence>
            {toast && (
              <motion.div
                key={toast}
                className="nag__toast"
                initial={{ opacity: 0, y: -24, scale: 0.95 }}
                animate={{ opacity: 1, y: 0, scale: 1 }}
                exit={{ opacity: 0, y: -16, scale: 0.95 }}
                transition={{ type: 'spring', stiffness: 360, damping: 28 }}
              >
                <b>Annsarthi Live</b>
                {toast}
              </motion.div>
            )}
          </AnimatePresence>
        </div>
      </div>

      <div className="demo__hint" aria-live="polite">
        <AnimatePresence mode="wait">
          <motion.p
            key={interacted ? 'active' : 'idle'}
            className="demo__hint-bubble"
            initial={{ opacity: 0, y: 8 }}
            animate={{ opacity: 1, y: 0 }}
            exit={{ opacity: 0, y: -6 }}
            transition={{ duration: 0.3 }}
          >
            {interacted
              ? 'Live slot progression updated! Farmers never guess how long the weighbridge will take.'
              : 'Tap "Advance →" on a farmer token or book a new crop slot to test the mandi queue.'}
          </motion.p>
        </AnimatePresence>
      </div>
    </div>
  );
};

interface EcoAction {
  name: string;
  emoji: string;
  co2: number;
  plastic: number;
  ewaste: number;
  trees: number;
}

const ECO_ACTIONS: EcoAction[] = [
  { name: 'Plastic Drive', emoji: '♻️', co2: 18, plastic: 6, ewaste: 0, trees: 0 },
  { name: 'Sapling', emoji: '🌱', co2: 24, plastic: 0, ewaste: 0, trees: 1 },
  { name: 'E-Waste', emoji: '🔋', co2: 30, plastic: 0, ewaste: 3, trees: 0 },
  { name: 'Bike Week', emoji: '🚲', co2: 16, plastic: 0, ewaste: 0, trees: 0 },
  { name: 'Cleanup', emoji: '🧹', co2: 20, plastic: 5, ewaste: 0, trees: 0 },
  { name: 'Water Save', emoji: '💧', co2: 12, plastic: 0, ewaste: 0, trees: 0 },
  { name: 'Paper Recycle', emoji: '📦', co2: 14, plastic: 2, ewaste: 0, trees: 0 },
  { name: 'Solar Walk', emoji: '☀️', co2: 22, plastic: 0, ewaste: 1, trees: 0 },
];

const DRIVE_GOALS = { co2: 250, plastic: 40, ewaste: 12, trees: 6 };

const AvyanPrakritiDemo: React.FC = () => {
  const [logged, setLogged] = useState<string[]>(['Plastic Drive', 'Sapling', 'Cleanup']);
  const [tapped, setTapped] = useState(false);

  const totals = logged.reduce(
    (acc, name) => {
      const act = ECO_ACTIONS.find((a) => a.name === name);
      if (!act) return acc;
      return {
        co2: acc.co2 + act.co2,
        plastic: acc.plastic + act.plastic,
        ewaste: acc.ewaste + act.ewaste,
        trees: acc.trees + act.trees,
      };
    },
    { co2: 0, plastic: 0, ewaste: 0, trees: 0 }
  );

  const ratio = Math.min(1, totals.co2 / DRIVE_GOALS.co2);
  const goalReached = totals.co2 >= DRIVE_GOALS.co2;
  const r = 72;
  const circ = 2 * Math.PI * r;

  return (
    <div className="demo demo--plate">
      <div className="demo__phone">
        <div className="demo__phone-bar">
          <strong>AvyanPrakriti</strong>
          <button type="button" className="plate__reset" onClick={() => setLogged([])}>
            New drive
          </button>
        </div>

        <div className="plate__ring">
          <svg viewBox="0 0 180 180" aria-hidden="true">
            <circle cx="90" cy="90" r={r} className="plate__track" />
            <motion.circle
              cx="90"
              cy="90"
              r={r}
              className={`plate__fill ${goalReached ? 'is-eco-win' : ''}`}
              strokeDasharray={circ}
              animate={{ strokeDashoffset: circ * (1 - ratio) }}
              transition={{ type: 'spring', stiffness: 120, damping: 20 }}
            />
          </svg>
          <div className="plate__ring-text">
            <strong>{totals.co2} kg</strong>
            <span>{goalReached ? 'drive goal hit!' : `of ${DRIVE_GOALS.co2} kg CO₂e`}</span>
          </div>
        </div>

        <div className="plate__macros">
          {[
            { key: 'plastic' as const, label: 'plastic', unit: 'kg', goal: DRIVE_GOALS.plastic },
            { key: 'ewaste' as const, label: 'e-waste', unit: 'kg', goal: DRIVE_GOALS.ewaste },
            { key: 'trees' as const, label: 'saplings', unit: '', goal: DRIVE_GOALS.trees },
          ].map((m) => (
            <div className="plate__macro" key={m.key}>
              <span>
                {m.label}{' '}
                <b>
                  {totals[m.key]}
                  {m.unit}
                </b>
              </span>
              <div className="plate__bar">
                <motion.i
                  animate={{ width: `${Math.min(100, (totals[m.key] / m.goal) * 100)}%` }}
                  transition={{ type: 'spring', stiffness: 140, damping: 22 }}
                />
              </div>
            </div>
          ))}
        </div>

        <div className="plate__foods">
          {ECO_ACTIONS.map((act) => (
            <motion.button
              type="button"
              key={act.name}
              whileTap={{ scale: 0.9 }}
              onClick={() => {
                setLogged((prev) => [...prev, act.name]);
                setTapped(true);
              }}
            >
              <span>{act.emoji}</span>
              {act.name}
              <small>+{act.co2}kg</small>
            </motion.button>
          ))}
        </div>
      </div>

      <div className="demo__hint">
        <AnimatePresence>
          {!tapped && (
            <motion.p
              className="demo__hint-bubble"
              initial={{ opacity: 0, y: 8 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: 8 }}
            >
              Log a sustainability action to watch campus CO₂e savings climb.
            </motion.p>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
};

const InterestForm: React.FC<{ build: string }> = ({ build }) => {
  const [email, setEmail] = useState('');
  const [status, setStatus] = useState<'idle' | 'done'>('idle');

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email.trim()) return;
    setStatus('done');
  };

  return (
    <div className="interest">
      <AnimatePresence mode="wait" initial={false}>
        {status === 'done' ? (
          <motion.p
            key="done"
            className="interest__done"
            initial={{ opacity: 0, y: 10 }}
            animate={{ opacity: 1, y: 0 }}
          >
            Noted! Adarsh will reach out about {build} soon.
          </motion.p>
        ) : (
          <motion.form
            key="form"
            className="interest__form"
            onSubmit={onSubmit}
            exit={{ opacity: 0, y: -10 }}
          >
            <label className="interest__label" htmlFor={`interest-${build}`}>
              Want a walkthrough or to collaborate on {build}?
            </label>
            <div className="interest__row">
              <input
                id={`interest-${build}`}
                type="email"
                required
                placeholder="you@email.com"
                autoComplete="email"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
              <button type="submit">CONNECT</button>
            </div>
          </motion.form>
        )}
      </AnimatePresence>
    </div>
  );
};

const PLAYGROUND_BUILDS = [
  {
    id: 'annsarthi',
    name: 'Annsarthi',
    url: 'https://annsarthi7.vercel.app/',
    line: 'Smart grain procurement & live mandi queue tracking for farmers.',
    about:
      'Built to replace hours of uncertainty at agricultural procurement centers with clarity. Farmers book digital arrival slots, follow live weighbridge queue movement, track quality checks, and verify payment milestones in real time.',
    stack: ['React', 'Node.js', 'PostgreSQL', 'Slot Engine', 'REST API'],
    demo: <AnnsarthiDemo />,
  },
  {
    id: 'avyanprakriti',
    name: 'AvyanPrakriti',
    url: 'https://avyan-prakriti.web.app/',
    line: 'Campus & community sustainability tracker for measurable green action.',
    about:
      'Created to bridge environmental action and technology—coordinating cleanup and recycling drives, quantifying waste diverted from landfills, and turning eco-awareness into visible, community-wide impact.',
    stack: ['React', 'TypeScript', 'Impact Analytics', 'Eco Drives', 'PWA'],
    demo: <AvyanPrakritiDemo />,
  },
];

export const PlaygroundPage: React.FC = () => {
  return (
    <div className="playground">
      <section className="playground__hero">
        <div className="playground__hero-copy">
          <FadeReveal as="span" className="heading-label">
            Things I build &amp; ship
          </FadeReveal>
          <h1 className="playground__title">
            <RollInText text="PLAYGROUND" rowDelay={0.2} />
          </h1>
          <FadeReveal className="playground__intro" delay={0.5}>
            Skip the static slide deck—these are real projects I built, turned into interactive
            demos you can test right here. Click &ldquo;Try it ↗&rdquo; on any build to launch
            the live site.
          </FadeReveal>
        </div>

        <div className="playground__sketchfab">
          <div className="sketchfab-embed-wrapper">
            <iframe
              title="City Park Maze & Playground"
              frameBorder={0}
              allowFullScreen
              allow="autoplay; fullscreen; xr-spatial-tracking"
              src="https://sketchfab.com/models/0bb3d338355040fbab45c4ad11a051cf/embed"
            />
          </div>
        </div>
      </section>

      {PLAYGROUND_BUILDS.map((build, idx) => (
        <section
          key={build.id}
          className={`build ${idx % 2 ? 'build--flip' : ''}`}
          aria-label={build.name}
        >
          <div className="build__copy">
            <FadeReveal as="span" className="build__index serif serif--solid">
              0{idx + 1}
            </FadeReveal>
            <h2 className="build__name">
              <LetterReveal text={build.name.toUpperCase()} delay={0.05} stagger={0.04} />
            </h2>
            <FadeReveal className="build__line serif serif--solid" delay={0.25}>
              {build.line}
            </FadeReveal>
            <FadeReveal className="build__about" delay={0.35}>
              {build.about}
            </FadeReveal>
            <FadeReveal as="ul" className="build__stack" delay={0.45}>
              {build.stack.map((tech) => (
                <li key={tech}>{tech}</li>
              ))}
            </FadeReveal>
            <FadeReveal as="div" delay={0.5}>
              <a
                href={build.url}
                target="_blank"
                rel="noopener noreferrer"
                className="build__live-btn"
                data-cursor="Visit Live ↗"
              >
                <RollingText text={`LAUNCH ${build.name.toUpperCase()} ↗`} staggerDelay={0.02} />
              </a>
            </FadeReveal>
            <FadeReveal as="div" delay={0.55}>
              <InterestForm build={build.name} />
            </FadeReveal>
          </div>

          <div className="build__demo">
            <a
              href={build.url}
              target="_blank"
              rel="noopener noreferrer"
              className="build__try"
              data-cursor="Open Live ↗"
              title={`Open ${build.name} live`}
            >
              Try it ↗
            </a>
            {build.demo}
          </div>
        </section>
      ))}
    </div>
  );
};
