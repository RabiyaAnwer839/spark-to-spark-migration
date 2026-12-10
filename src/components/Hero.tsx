import { useEffect, useRef, useState } from 'react';
import { Compass, Pencil, ArrowDown, Gift } from 'lucide-react';
import { useParallaxVars, useReducedMotion } from '@/lib/hooks';
import { useMood, moodSky, moodTempo } from '@/lib/mood';
import { WobbleCreature, PipCreature, MossCreature, Sparkle } from '@/components/Creatures';

/* ---------- tiny world props (all hand-drawn SVG) ---------- */

function TinyHouse({ className = '', style, reduced = false }: { className?: string; style?: React.CSSProperties; reduced?: boolean }) {
  return (
    <svg viewBox="0 0 90 80" className={className} style={style} aria-hidden="true">
      <rect x="14" y="34" width="62" height="40" rx="3" fill="#F9F3E6" stroke="#4E483C" strokeWidth="3" />
      <path d="M8 36 L45 8 L82 36" fill="none" stroke="#4E483C" strokeWidth="3" strokeLinejoin="round" />
      <rect x="38" y="48" width="15" height="26" rx="2" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" />
      <circle cx="49.5" cy="62" r="1.6" fill="#4E483C" />
      <rect x="20" y="42" width="11" height="11" fill="#79B0B8" stroke="#4E483C" strokeWidth="2.5" />
      <rect x="59" y="42" width="11" height="11" fill="#79B0B8" stroke="#4E483C" strokeWidth="2.5" />
      <rect x="52" y="12" width="6" height="14" fill="#4E483C" rx="2" />
      <circle cx="55" cy="10" r="4" fill="#D88071" className={reduced ? '' : 'chimney-smoke'} />
    </svg>
  );
}

function Mailbox({ className = '', style, reduced = false }: { className?: string; style?: React.CSSProperties; reduced?: boolean }) {
  return (
    <svg viewBox="0 0 40 56" className={className} style={style} aria-hidden="true">
      <rect x="17" y="26" width="5" height="26" fill="#8A8273" />
      <path d="M6 10 H26 Q34 10 34 18 V26 H14 V18 Q14 10 6 10Z" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
      <rect x="2" y="24" width="36" height="5" rx="2.5" fill="#4E483C" />
      <path d="M26 12 Q22 6 30 4" stroke="#8A8273" strokeWidth="2" fill="none" className={reduced ? '' : 'mail-flag'} />
    </svg>
  );
}

function Sprout({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 30 34" className={className} style={style} aria-hidden="true">
      <path d="M15 32 V14" stroke="#446D42" strokeWidth="3" strokeLinecap="round" />
      <path d="M15 16 C6 14 4 6 10 4 C16 3 17 10 15 16Z" fill="#5E8C58" />
      <path d="M15 20 C24 18 26 10 20 8 C14 7 13 14 15 20Z" fill="#84AC7C" />
    </svg>
  );
}

function Star({ className = '', style }: { className?: string; style?: React.CSSProperties }) {
  return (
    <svg viewBox="0 0 20 20" className={className} style={style} aria-hidden="true">
      <path d="M10 1 L12.4 7.6 L19 10 L12.4 12.4 L10 19 L7.6 12.4 L1 10 L7.6 7.6 Z" fill="#F5D06F" stroke="#B0711B" strokeWidth="1" />
    </svg>
  );
}

function Lantern({ className = '', style, reduced = false }: { className?: string; style?: React.CSSProperties; reduced?: boolean }) {
  return (
    <svg viewBox="0 0 30 60" className={className} style={style} aria-hidden="true">
      <path d="M15 2 V18" stroke="#4E483C" strokeWidth="3" />
      <rect x="6" y="18" width="18" height="24" rx="7" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2.5" className={reduced ? '' : 'lantern-glow'} />
      <path d="M11 26 Q15 30 19 26" stroke="#B0711B" strokeWidth="2" fill="none" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- floating notes ---------- */

const FLOAT_NOTES = [
  'you are someone’s favorite part of the day',
  'the kettle loves you specifically',
  'small steps still count as walking',
];

function FloatingNote({ text, className, delay, style }: { text: string; className: string; delay: number; style?: React.CSSProperties }) {
  return (
    <div className={`absolute ${className}`} style={{ ...style, animationDelay: `${delay}s` }} aria-hidden="true">
      <div className="bg-cream-50 border-2 border-ink-800/15 rounded-lg px-3 py-1.5 text-[11px] font-doodle font-bold text-ink-600 shadow-chunk rotate-[-2deg] whitespace-nowrap">
        {text}
      </div>
      <div className="w-2 h-2 mx-auto bg-terra-400 rounded-full border border-ink-800/20 mt-1" />
    </div>
  );
}

/* ---------- easter eggs ---------- */

interface EggState {
  note: boolean;   // mailbox secret note
  stars: boolean;  // constellation
  door: boolean;   // hidden door
}

interface HeroProps {
  onSurprise: () => void;
}

export function Hero({ onSurprise }: HeroProps) {
  const reduced = useReducedMotion();
  const { mood } = useMood();
  const [eggs, setEggs] = useState<EggState>({ note: false, stars: false, door: false });
  const [doorHover, setDoorHover] = useState(false);
  const [wobbleWaves, setWobbleWaves] = useState(false);
  const [pipChirps, setPipChirps] = useState(false);
  const [mossNods, setMossNods] = useState(false);
  const heroRef = useRef<HTMLElement | null>(null);
  const heroVisibleRef = useRef(true);
  const creatureTimerRef = useRef<Record<'wobble' | 'pip' | 'moss', ReturnType<typeof setTimeout> | null>>({
    wobble: null,
    pip: null,
    moss: null,
  });

  useParallaxVars(heroRef, reduced);

  const pTransform = (fx: number, fy: number, extra = '') =>
    reduced
      ? extra || undefined
      : `translate(calc(var(--px, 0) * ${fx}px), calc(var(--py, 0) * ${fy}px))${extra ? ` ${extra}` : ''}`;
  const tempo = moodTempo(mood);

  const pulseCreature = (who: 'wobble' | 'pip' | 'moss') => {
    const prev = creatureTimerRef.current[who];
    if (prev) clearTimeout(prev);
    if (who === 'wobble') setWobbleWaves(true);
    if (who === 'pip') setPipChirps(true);
    if (who === 'moss') setMossNods(true);
    creatureTimerRef.current[who] = setTimeout(() => {
      creatureTimerRef.current[who] = null;
      if (who === 'wobble') setWobbleWaves(false);
      if (who === 'pip') setPipChirps(false);
      if (who === 'moss') setMossNods(false);
    }, 1800);
  };

  useEffect(() => {
    const timers = creatureTimerRef.current;
    return () => {
      if (timers.wobble) clearTimeout(timers.wobble);
      if (timers.pip) clearTimeout(timers.pip);
      if (timers.moss) clearTimeout(timers.moss);
    };
  }, []);

  // wobble waves occasionally while Hero is visible on screen
  useEffect(() => {
    if (reduced) return;
    const el = heroRef.current;
    let obs: IntersectionObserver | null = null;
    if (el && typeof IntersectionObserver !== 'undefined') {
      obs = new IntersectionObserver(
        (entries) => {
          heroVisibleRef.current = Boolean(entries[0]?.isIntersecting);
        },
        { threshold: 0.05 },
      );
      obs.observe(el);
    }
    let resetTimer: ReturnType<typeof setTimeout> | null = null;
    const t = setInterval(() => {
      if (!heroVisibleRef.current || (typeof document !== 'undefined' && document.hidden)) return;
      setWobbleWaves(true);
      if (resetTimer) clearTimeout(resetTimer);
      resetTimer = setTimeout(() => setWobbleWaves(false), 1800);
    }, 9000);
    return () => {
      obs?.disconnect();
      clearInterval(t);
      if (resetTimer) clearTimeout(resetTimer);
    };
  }, [reduced]);

  const toggleEgg = (k: keyof EggState) => setEggs((e) => ({ ...e, [k]: !e[k] }));

  const dreamy = mood === 'dreamy';
  const starsVisible = dreamy || eggs.stars;

  return (
    <section
      id="top"
      ref={heroRef}
      className="relative min-h-[100svh] flex flex-col overflow-hidden"
      aria-label="Welcome to Wonderloop"
    >
      {/* mood-tinted sky */}
      <div className={`absolute inset-0 bg-linear-to-b transition-colors duration-1000 ${moodSky(mood)}`} />

      {/* sun / dreamy moon */}
      <div
        className="absolute top-14 right-[10%] w-24 h-24 rounded-full bg-sun-300 transition-all duration-1000"
        style={{ transform: pTransform(-14, -10, `scale(${mood === 'happy' ? 1.25 : 1})`) }}
      >
        {!dreamy && <div className={`absolute inset-0 rounded-full ${reduced ? '' : 'anim-breathe'} bg-sun-200 opacity-70 -m-3`} style={{ animationDuration: `${6 * tempo}s` }} />}
        {dreamy && (
          <svg viewBox="0 0 100 100" className="absolute inset-0" aria-hidden="true">
            <circle cx="50" cy="50" r="30" fill="#FAE5A8" />
            <circle cx="66" cy="42" r="26" fill="#1E1B15" opacity="0.9" />
          </svg>
        )}
      </div>

      {/* stars (dreamy mood / constellation egg) */}
      {starsVisible && (
        <div className="absolute inset-0 pointer-events-none" aria-hidden="true">
          {[...Array(14)].map((_, i) => (
            <Star
              key={i}
              className={`absolute w-3 ${reduced ? '' : 'anim-twinkle'} ${eggs.stars ? 'text-sun-300' : ''}`}
              style={{
                top: `${6 + ((i * 41) % 50)}%`,
                left: `${4 + ((i * 67) % 90)}%`,
                animationDelay: `${i * 0.3}s`,
                opacity: eggs.stars ? 1 : 0.5 + (i % 3) * 0.15,
              }}
            />
          ))}
          {eggs.stars && (
            <svg className="absolute inset-0 w-full h-full" aria-hidden="true">
              <polyline
                points={`${(4 + 2 * 67) * 0.01 * 100 * 1},${0} ${(10 * 0.67) % 90},0`}
                fill="none" stroke="transparent"
              />
              <line x1="12%" y1="12%" x2="34%" y2="22%" stroke="#F5D06F" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="34%" y1="22%" x2="52%" y2="10%" stroke="#F5D06F" strokeWidth="1.5" strokeDasharray="4 4" />
              <line x1="52%" y1="10%" x2="70%" y2="26%" stroke="#F5D06F" strokeWidth="1.5" strokeDasharray="4 4" />
            </svg>
          )}
        </div>
      )}

      {/* clouds */}
      {[
        { top: '10%', left: '6%', w: 110, f: 20 },
        { top: '20%', left: '68%', w: 90, f: 32 },
        { top: '6%', left: '42%', w: 70, f: 26 },
      ].map((c, i) => (
        <svg
          key={i}
          viewBox="0 0 100 40"
          className={`absolute ${reduced ? '' : i === 1 ? 'anim-bob' : 'anim-sway'}`}
          style={{
            top: c.top, left: c.left, width: c.w,
            transform: pTransform(c.f, c.f * 0.6),
            ...(reduced ? {} : { animationDuration: `${(i === 1 ? 5 : 6) * tempo}s` }),
          }}
          aria-hidden="true"
        >
          <g fill="#FDFAF4" stroke="#2E2A22" strokeOpacity="0.08" strokeWidth="2">
            <ellipse cx="30" cy="28" rx="24" ry="11" />
            <ellipse cx="55" cy="22" rx="20" ry="13" />
            <ellipse cx="75" cy="29" rx="18" ry="9" />
          </g>
        </svg>
      ))}

      {/* floating notes from the world's post office */}
      <FloatingNote text={FLOAT_NOTES[0] ?? ''} className="top-[26%] left-[8%] hidden md:block" delay={0} style={{ transform: pTransform(30, 22) }} />
      <FloatingNote text={FLOAT_NOTES[1] ?? ''} className="top-[16%] right-[22%] hidden lg:block" delay={1.4} style={{ transform: pTransform(24, 18) }} />
      <FloatingNote text={FLOAT_NOTES[2] ?? ''} className="top-[38%] right-[6%] hidden md:block" delay={2.6} style={{ transform: pTransform(36, 26) }} />

      {/* headline */}
      <div
        className="relative z-10 flex-1 flex flex-col items-center justify-center text-center px-5 pt-24 pb-36 sm:pb-44"
        style={{ transform: pTransform(8, 6) }}
      >
        <span className="inline-flex items-center gap-2 font-doodle text-2xl text-terra-600 mb-3">
          <Sparkle className={`w-5 h-5 ${reduced ? '' : 'anim-twinkle'}`} />
          a tiny world, always awake
          <Sparkle className={`w-5 h-5 ${reduced ? '' : 'anim-twinkle'}`} />
        </span>
        <h1 className="font-display font-semibold text-6xl sm:text-8xl leading-[0.95] text-ink-900 max-w-4xl">
          wonderloop
        </h1>
        <p className="mt-5 max-w-xl font-doodle text-2xl sm:text-3xl text-ink-600 leading-snug">
          a little place for big feelings, tiny adventures, and unexpected kindness.
        </p>

        <div className="mt-9 flex flex-col sm:flex-row flex-wrap justify-center gap-3.5 sm:gap-4 items-center">
          <a
            href="#discover"
            className="group inline-flex items-center gap-2 bg-terra-500 hover:bg-terra-600 text-cream-50 font-bold font-doodle text-2xl px-8 py-3.5 rounded-full shadow-chunk transition-all duration-200 hover:shadow-chunk-lg hover:-translate-y-1 active:translate-y-0 active:shadow-chunk"
          >
            <Compass className="w-5 h-5 transition-transform group-hover:rotate-45" />
            explore wonderloop
          </a>
          <a
            href="#studio"
            className="inline-flex items-center gap-2 font-bold font-doodle text-2xl text-ink-800 bg-cream-50/80 px-8 py-3.5 rounded-full border-2 border-ink-800/15 hover:border-terra-400 hover:bg-cream-100 transition-all duration-200 hover:-translate-y-1"
          >
            <Pencil className="w-5 h-5" />
            make something
          </a>
          <button
            type="button"
            onClick={onSurprise}
            className="inline-flex items-center gap-2 font-bold font-doodle text-2xl text-ink-700 px-6 py-3 rounded-full hover:bg-cream-100/90 hover:text-terra-600 transition-colors"
          >
            <Gift className="w-5 h-5 text-terra-500" />
            surprise me
          </button>
        </div>
      </div>

      {/* the village strip */}
      <div className="relative" style={{ transform: reduced ? undefined : 'translateY(calc(var(--py, 0) * 8px))' }}>
        <div className="hidden sm:flex absolute bottom-[16%] left-[8%] items-end gap-2 z-10" style={{ transform: pTransform(20, 14) }}>
          <TinyHouse className={`w-20 ${reduced ? '' : 'anim-sway'}`} reduced={reduced} />
          <Mailbox className="w-10" reduced={reduced} />
          <Sprout className={`w-8 ${reduced ? '' : 'anim-sway'}`} style={{ animationDelay: '1s' }} />
        </div>

        <div className="absolute bottom-[20%] right-[5%] sm:right-[10%] flex items-end gap-2 z-10" style={{ transform: pTransform(-24, -16) }}>
          <Lantern className="w-6 sm:w-8" reduced={reduced} />
          <TinyHouse className="w-14 sm:w-16" reduced={reduced} />
          <Mailbox className="w-7 sm:w-9 hidden sm:block" reduced={reduced} />
        </div>

        {/* creature trio — each reacts to hover/tap */}
        <div className="absolute bottom-[28%] left-[4%] sm:left-[10%] flex items-end gap-1 sm:gap-2 z-10" style={{ transform: pTransform(26, 18) }}>
          <button
            type="button"
            className={`group w-16 sm:w-24 transition-transform duration-300 hover:-translate-y-2 focus-visible:-translate-y-2 ${wobbleWaves && !reduced ? 'anim-wobble' : ''}`}
            onClick={() => pulseCreature('wobble')}
            aria-label="Wobble, a friendly round creature. Click to make it wave."
          >
            <WobbleCreature className={`w-full drop-shadow-sm ${reduced ? '' : 'group-hover:anim-wobble'}`} />
            <span className={`block font-bold font-doodle text-lg text-ink-600 transition-opacity mt-1 ${wobbleWaves ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>wobble waves!</span>
          </button>
          <button
            type="button"
            className={`group w-14 sm:w-20 -ml-2 sm:-ml-3 transition-transform duration-300 hover:-translate-y-2 focus-visible:-translate-y-2 ${pipChirps && !reduced ? 'anim-bob' : ''}`}
            onClick={() => pulseCreature('pip')}
            aria-label="Pip, a small yellow bird. Tap or hover and it chirps."
          >
            <PipCreature className={`w-full drop-shadow-sm ${reduced ? '' : 'group-hover:anim-bob'}`} />
            <span className={`block font-bold font-doodle text-lg text-ink-600 transition-opacity mt-1 ${pipChirps ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>pip chirps</span>
          </button>
          <button
            type="button"
            className={`group w-12 sm:w-16 -ml-2 transition-transform duration-300 hover:-translate-y-2 focus-visible:-translate-y-2 ${mossNods && !reduced ? 'anim-sway' : ''}`}
            onClick={() => pulseCreature('moss')}
            aria-label="Moss, a sleepy round friend. Tap to say hello."
          >
            <MossCreature className={`w-full drop-shadow-sm ${reduced ? '' : 'group-hover:anim-sway'}`} />
            <span className={`block font-bold font-doodle text-lg text-ink-600 transition-opacity mt-1 ${mossNods ? 'opacity-100' : 'opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100'}`}>moss naps</span>
          </button>
        </div>

        {/* easter egg 1: the mailbox hides a note */}
        <button
          type="button"
          onClick={() => toggleEgg('note')}
          className="absolute bottom-[12%] left-[12%] sm:left-[14%] w-9 sm:w-11 z-20 transition-transform hover:scale-125 focus-visible:scale-125"
          aria-label="A little mailbox. Open it?"
          title="a mailbox"
        >
          <Mailbox className="w-full drop-shadow-sm" reduced={reduced} />
          {eggs.note && (
            <span className={`absolute bottom-full left-0 sm:left-1/2 sm:-translate-x-1/2 mb-2 w-52 max-w-[calc(100vw-2rem)] bg-cream-50 border-2 border-ink-800/15 rounded-xl p-3 font-doodle text-lg text-ink-700 leading-snug shadow-chunk-lg text-left ${reduced ? '' : 'anim-pop-in'}`}>
              psst — this world is better with you in it. that's all. that's the note.
              <span className="block mt-1 text-ink-500 text-sm">— the mail snail</span>
            </span>
          )}
        </button>

        {/* easter egg 2: a star that draws a constellation (also appears in dreamy mood) */}
        <button
          type="button"
          onClick={() => toggleEgg('stars')}
          className={`absolute top-[14%] left-[28%] w-6 z-10 transition-transform hover:scale-150 focus-visible:scale-150 ${starsVisible ? '' : 'opacity-90'}`}
          aria-label="A lonely star. Click it."
          title="a very small star"
        >
          <Star className={`w-full ${reduced ? '' : 'anim-twinkle'}`} />
        </button>

        {/* easter egg 3: a hidden door in the hill */}
        <button
          type="button"
          onClick={() => toggleEgg('door')}
          onMouseEnter={() => setDoorHover(true)}
          onMouseLeave={() => setDoorHover(false)}
          className="absolute bottom-[8%] left-[44%] sm:left-[38%] w-8 sm:w-10 z-20 transition-all hover:scale-110 focus-visible:scale-110"
          style={{ opacity: doorHover || eggs.door ? 1 : 0.35 }}
          aria-label="Something that was not there before. A door?"
          title="…was this always here?"
        >
          <svg viewBox="0 0 40 60" className="w-full" aria-hidden="true">
            <path d="M4 56 V30 Q4 8 20 8 Q36 8 36 30 V56 Z" fill="#7E3B1A" stroke="#4E483C" strokeWidth="2.5" />
            <circle cx="29" cy="34" r="2.5" fill="#F5D06F" />
            {eggs.door && (
              <path d="M8 56 V32 Q8 14 20 14 Q32 14 32 32 V56 Z" fill="#1E1B15" className="hc-hide" />
            )}
          </svg>
          {eggs.door && (
            <span className={`absolute bottom-full left-1/2 -translate-x-1/2 mb-2 w-48 max-w-[calc(100vw-2rem)] bg-ink-800 text-cream-50 rounded-xl p-3 font-doodle text-lg leading-snug shadow-chunk-lg ${reduced ? '' : 'anim-pop-in'}`}>
              it's open. it's always been open. it leads somewhere else on this page.
              <span className="block mt-1 text-cream-300 text-sm">try the quiet corner below.</span>
            </span>
          )}
        </button>

        {/* hills */}
        <svg viewBox="0 0 1440 220" className="w-full block" preserveAspectRatio="none" style={{ height: 'clamp(130px, 18vw, 220px)' }} aria-hidden="true">
          <path d="M0 120 Q240 40 480 110 T960 90 T1440 120 V220 H0 Z" fill="#D2E3C4" />
          <path d="M0 160 Q360 90 720 150 T1440 150 V220 H0 Z" fill="#AECCA9" />
          <path d="M0 190 Q480 130 960 180 T1440 175 V220 H0 Z" fill="#84AC7C" />
          {/* winding path down the hill */}
          <path d="M700 220 C720 190 660 170 690 140 C710 120 750 118 760 100" stroke="#FDFAF4" strokeWidth="7" fill="none" strokeLinecap="round" opacity="0.85" />
          <path d="M700 220 C720 190 660 170 690 140 C710 120 750 118 760 100" stroke="#E3D2B2" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.6" />
        </svg>

        <a
          href="#mood"
          className="absolute left-1/2 -translate-x-1/2 -top-8 inline-flex w-12 h-12 items-center justify-center rounded-full bg-cream-50 border-2 border-ink-800/15 text-ink-600 hover:text-terra-500 hover:border-terra-400 transition-colors shadow-chunk"
          aria-label="Scroll down and tell the world how you feel"
        >
          <ArrowDown className={`w-5 h-5 ${reduced ? '' : 'anim-bob'}`} />
        </a>
      </div>

      {/* mood whisper */}
      {mood && (
        <div className="absolute top-20 inset-x-0 px-4 z-20 text-center pointer-events-none" aria-live="polite">
          <span className={`inline-block max-w-full font-doodle text-xl text-ink-700 bg-cream-50/95 border-2 border-ink-800/10 rounded-full px-5 py-2 shadow-chunk ${reduced ? '' : 'anim-pop-in'}`}>
            {mood === 'happy' && 'the sun just got a little bigger for you'}
            {mood === 'curious' && 'somewhere, a door you never noticed just unlocked'}
            {mood === 'calm' && 'the world slows down to walk beside you'}
            {mood === 'dreamy' && 'the stars lean in closer to listen'}
            {mood === 'tired' && 'the clouds draw a warm blanket over the hills'}
            {mood === 'chaotic' && 'the creatures have been waiting for someone like you'}
            {mood === 'hopeful' && 'every sprout in the meadow stands a little taller'}
            {mood === 'existing' && 'existing is a full-time job here. welcome to your office.'}
          </span>
        </div>
      )}
    </section>
  );
}
