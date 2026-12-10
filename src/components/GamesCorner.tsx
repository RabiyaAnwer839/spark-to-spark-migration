import { Suspense, lazy, useEffect, useState } from 'react';
import { Check, Loader2, Play, Trophy } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks';
import { readLocal } from '@/lib/local-store';
import { challengeForDay, todayKey } from '@/lib/tiny-challenge';
import { Sparkle } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';

const RicochetGame = lazy(() =>
  import('@/components/arcade/RicochetGame').then((m) => ({ default: m.RicochetGame })),
);
const MemoryRushGame = lazy(() =>
  import('@/components/arcade/MemoryRushGame').then((m) => ({ default: m.MemoryRushGame })),
);
const TinyDashGame = lazy(() =>
  import('@/components/arcade/TinyDashGame').then((m) => ({ default: m.TinyDashGame })),
);

function GameBoothLoading({ reduced }: { reduced: boolean }) {
  return (
    <div
      role="status"
      className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-10 shadow-chunk flex flex-col items-center justify-center min-h-80 gap-3 text-ink-600"
    >
      <Loader2 className={`w-6 h-6 text-terra-500 ${reduced ? '' : 'animate-spin'}`} aria-hidden="true" />
      <p className="font-doodle text-2xl">opening the arcade booth…</p>
    </div>
  );
}

type ArcadeGameId = 'ricochet' | 'memory' | 'dash';

const CHALLENGE_KEY = 'wonderloop:tiny-challenge-done';
const BEST_RICOCHET_KEY = 'wonderloop:best-ricochet';
const BEST_MEMORY_KEY = 'wonderloop:best-memory-rush';
const BEST_DASH_KEY = 'wonderloop:best-tiny-dash';

/* ---------- hand-drawn arcade booth ---------- */
function ArcadeBooth({ reduced }: { reduced: boolean }) {
  return (
    <svg
      viewBox="0 0 160 150"
      className={`w-32 sm:w-40 ${reduced ? '' : 'anim-sway'}`}
      aria-hidden="true"
      style={{ transformOrigin: '50% 100%' }}
    >
      <path
        d="M18 46 L30 18 H130 L142 46 Z"
        fill="#E7A99C"
        stroke="#4E483C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <path d="M50 18 L44 46 M80 18 V46 M110 18 L116 46" stroke="#FAE9E5" strokeWidth="6" />
      <path
        d="M18 46 Q28 56 38 46 Q48 56 58 46 Q68 56 78 46 Q88 56 98 46 Q108 56 118 46 Q128 56 142 46"
        fill="#D88071"
        stroke="#4E483C"
        strokeWidth="3"
        strokeLinejoin="round"
      />
      <rect x="32" y="54" width="96" height="86" rx="8" fill="#F9F3E6" stroke="#4E483C" strokeWidth="3" />
      <rect x="44" y="64" width="72" height="40" rx="5" fill="#2E2A22" />
      <path
        d="M80 72 L82.5 80 L90 82 L82.5 84 L80 92 L77.5 84 L70 82 L77.5 80 Z"
        fill="#F5D06F"
        className={reduced ? '' : 'anim-twinkle'}
      />
      <circle cx="58" cy="120" r="6" fill="#84AC7C" stroke="#4E483C" strokeWidth="2.5" />
      <circle cx="102" cy="120" r="6" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" />
      <path d="M76 124 V112" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="76" cy="110" r="5" fill="#D88071" stroke="#4E483C" strokeWidth="2.5" />
      <path d="M62 6 H98" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function TicketSign() {
  return (
    <svg viewBox="0 0 70 60" className="w-16 hidden sm:block" aria-hidden="true">
      <path d="M35 58 V30" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
      <rect
        x="6"
        y="6"
        width="58"
        height="26"
        rx="3"
        fill="#FAE5A8"
        stroke="#4E483C"
        strokeWidth="2.5"
        transform="rotate(-4 35 19)"
      />
      <text
        x="35"
        y="24"
        textAnchor="middle"
        fontFamily="Gaegu, cursive"
        fontSize="13"
        fontWeight="700"
        fill="#4E483C"
        transform="rotate(-4 35 19)"
      >
        3 games
      </text>
    </svg>
  );
}

/* ---------- illustrated previews for each game entrance ---------- */

function RicochetPreview() {
  return (
    <svg viewBox="0 0 220 118" className="w-full h-28" aria-hidden="true">
      <rect x="6" y="6" width="208" height="106" rx="12" fill="#FDFAF4" stroke="#4E483C" strokeWidth="2.5" />
      <rect x="100" y="42" width="14" height="66" rx="4" fill="#E3D2B2" stroke="#4E483C" strokeWidth="2" />
      <path d="M142 22 L188 46" stroke="#84AC7C" strokeWidth="7" strokeLinecap="round" />
      <path d="M142 22 L188 46" stroke="#4E483C" strokeWidth="2" strokeLinecap="round" opacity="0.5" />
      <path
        d="M38 92 L112 16 L176 76"
        fill="none"
        stroke="#C96F42"
        strokeWidth="2.5"
        strokeDasharray="5 5"
        strokeLinecap="round"
      />
      <circle cx="112" cy="16" r="3.5" fill="#EFB63E" stroke="#4E483C" strokeWidth="1.5" />
      <circle cx="38" cy="92" r="9" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2.2" />
      <circle cx="38" cy="92" r="4.5" fill="#2E2A22" />
      <circle cx="176" cy="76" r="13" fill="#D88071" stroke="#4E483C" strokeWidth="2" />
      <circle cx="176" cy="76" r="7.5" fill="#FDFAF4" />
      <circle cx="176" cy="76" r="3.2" fill="#C96F42" />
    </svg>
  );
}

function MemoryRushPreview() {
  return (
    <svg viewBox="0 0 220 118" className="w-full h-28" aria-hidden="true">
      <rect x="6" y="6" width="208" height="106" rx="12" fill="#EAF3F4" stroke="#4E483C" strokeWidth="2.5" />
      {/* Card 1: revealed sun */}
      <g transform="rotate(-6 52 58)">
        <rect x="28" y="24" width="44" height="64" rx="7" fill="#FDFAF4" stroke="#4E483C" strokeWidth="2.2" />
        <circle cx="50" cy="56" r="11" fill="#F5D06F" stroke="#4E483C" strokeWidth="2" />
      </g>
      {/* Card 2: card back */}
      <g transform="rotate(3 110 58)">
        <rect x="88" y="22" width="44" height="64" rx="7" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.2" />
        <rect x="95" y="29" width="30" height="50" rx="4" fill="none" stroke="#FDFAF4" strokeWidth="1.8" strokeDasharray="3 3" />
      </g>
      {/* Card 3: revealed sprout */}
      <g transform="rotate(7 168 58)">
        <rect x="148" y="24" width="44" height="64" rx="7" fill="#FDFAF4" stroke="#4E483C" strokeWidth="2.2" />
        <path d="M170 70 V50" stroke="#446D42" strokeWidth="2.5" strokeLinecap="round" />
        <path d="M170 54 C160 52 160 44 167 43 C172 42 172 49 170 54Z" fill="#84AC7C" />
        <path d="M170 58 C180 56 180 48 173 47 C168 46 168 53 170 58Z" fill="#5E8C58" />
      </g>
    </svg>
  );
}

function TinyDashPreview() {
  return (
    <svg viewBox="0 0 220 118" className="w-full h-28" aria-hidden="true">
      <rect x="6" y="6" width="208" height="106" rx="12" fill="#E9F1E2" stroke="#4E483C" strokeWidth="2.5" />
      {/* Meadow ground */}
      <path d="M10 90 H210" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
      {/* Hop arc */}
      <path d="M40 78 Q72 28 104 68" fill="none" stroke="#84AC7C" strokeWidth="2" strokeDasharray="4 4" />
      {/* Tiny runner */}
      <g transform="translate(46, 36)">
        <ellipse cx="14" cy="14" rx="13" ry="12" fill="#84AC7C" stroke="#4E483C" strokeWidth="2.2" />
        <circle cx="19" cy="11" r="2.2" fill="#1E1B15" />
        <path d="M10 25 L6 33 M19 25 L25 31" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
      </g>
      {/* Stone obstacle */}
      <path d="M104 90 Q106 68 122 68 Q138 68 140 90 Z" fill="#C9AE85" stroke="#4E483C" strokeWidth="2.2" />
      {/* Coin collectible */}
      <circle cx="174" cy="48" r="10" fill="#F5D06F" stroke="#4E483C" strokeWidth="2.2" />
      <path d="M174 43 V53" stroke="#B0711B" strokeWidth="2" strokeLinecap="round" />
    </svg>
  );
}

/* ---------- Today's Tiny Challenge ---------- */
function TinyChallenge({ reduced }: { reduced: boolean }) {
  const [day, setDay] = useState<string | null>(null);
  const [done, setDone] = useState(false);
  const [justDone, setJustDone] = useState(false);

  useEffect(() => {
    const today = todayKey();
    setDay(today);
    try {
      setDone(window.localStorage.getItem(CHALLENGE_KEY) === today);
    } catch {
      /* storage unavailable: start fresh */
    }
  }, []);

  const complete = () => {
    if (!day || done) return;
    setDone(true);
    setJustDone(true);
    try {
      window.localStorage.setItem(CHALLENGE_KEY, day);
    } catch {
      /* ignore */
    }
  };

  return (
    <div className="relative mt-10 border-2 border-dashed border-ink-800/20 rounded-3xl px-6 py-6 sm:px-8 text-center sm:text-left sm:flex sm:items-center sm:gap-6">
      <div className="flex-1 min-w-0">
        <span className="font-doodle text-xl text-terra-600">today's tiny challenge</span>
        <p className="font-display text-2xl text-ink-900 leading-snug mt-1 min-h-8" data-testid="tiny-challenge">
          {day ? challengeForDay(day) : '\u00a0'}
        </p>
      </div>
      <div className="relative mt-5 sm:mt-0 shrink-0">
        <button
          type="button"
          onClick={complete}
          disabled={!day || done}
          className={`inline-flex items-center gap-2 font-bold font-doodle text-2xl px-6 py-2.5 rounded-full shadow-chunk transition-all duration-200 ${
            done
              ? 'bg-moss-200 text-moss-700 cursor-default'
              : 'bg-sun-300 hover:bg-sun-400 text-ink-900 hover:-translate-y-1 active:translate-y-0'
          }`}
        >
          {done ? <Check className="w-5 h-5" /> : null}
          {done ? 'done for today' : 'I did it ✦'}
        </button>
        {justDone && !reduced && (
          <span aria-hidden="true" className="pointer-events-none absolute inset-0 flex items-center justify-center">
            {[0, 1, 2, 3, 4].map((i) => (
              <span
                key={i}
                className="absolute w-4 h-4 text-sun-400 anim-star-burst"
                style={{
                  ['--burst-x' as string]: `${Math.cos((i / 5) * Math.PI * 2) * 48}px`,
                  ['--burst-y' as string]: `${Math.sin((i / 5) * Math.PI * 2) * 30}px`,
                }}
              >
                <Sparkle className="w-4 h-4" />
              </span>
            ))}
          </span>
        )}
        {done && (
          <p
            className={`font-doodle text-lg text-moss-600 mt-2 ${justDone && !reduced ? 'anim-pop-in' : ''}`}
            role="status"
          >
            a little gold star for you. see you tomorrow.
          </p>
        )}
      </div>
    </div>
  );
}

export function GamesCorner() {
  const reduced = useReducedMotion();
  const [activeGame, setActiveGame] = useState<ArcadeGameId | null>(null);
  const [bestRicochet, setBestRicochet] = useState(0);
  const [bestMemory, setBestMemory] = useState(0);
  const [bestDash, setBestDash] = useState(0);

  useEffect(() => {
    const savedRicochet = readLocal<number>(BEST_RICOCHET_KEY);
    if (typeof savedRicochet === 'number' && savedRicochet > 0) setBestRicochet(savedRicochet);
    const savedMemory = readLocal<number>(BEST_MEMORY_KEY);
    if (typeof savedMemory === 'number' && savedMemory > 0) setBestMemory(savedMemory);
    const savedDash = readLocal<number>(BEST_DASH_KEY);
    if (typeof savedDash === 'number' && savedDash > 0) setBestDash(savedDash);
  }, []);

  const games: {
    id: ArcadeGameId;
    name: string;
    tag: string;
    description: string;
    frameClass: string;
    tilt: string;
    best: number;
    preview: React.ReactNode;
  }[] = [
    {
      id: 'ricochet',
      name: 'Ricochet',
      tag: 'aim & bounce',
      description: 'Plan the angle, bank off wooden walls, and pop every target in limited shots.',
      frameClass: 'bg-cream-100 border-terra-400/50',
      tilt: '-1deg',
      best: bestRicochet,
      preview: <RicochetPreview />,
    },
    {
      id: 'memory',
      name: 'Memory Rush',
      tag: 'quick recall',
      description: 'Catch the symbols before they flip, chain matches for combos, and beat the timer.',
      frameClass: 'bg-sky-100/60 border-sky-400/50',
      tilt: '0.8deg',
      best: bestMemory,
      preview: <MemoryRushPreview />,
    },
    {
      id: 'dash',
      name: 'Tiny Dash',
      tag: 'leap & collect',
      description: 'Hop over mossy stones at the right moment, snag coins, and outrun the pace.',
      frameClass: 'bg-moss-100/60 border-moss-400/50',
      tilt: '-0.7deg',
      best: bestDash,
      preview: <TinyDashPreview />,
    },
  ];

  return (
    <section id="games" className="relative py-24 scroll-mt-16" aria-label="Games and Challenges">
      <div className="relative max-w-5xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the meadow arcade"
          title="Pick a game."
          blurb="Three small wooden booths at the edge of the meadow. No accounts, no leaderboards — just skill, angles, and your own best score."
        />

        <Reveal>
          <div className="flex items-end justify-center gap-4 mb-6" aria-hidden="true">
            <Sparkle className={`w-5 h-5 text-sun-400 mb-20 ${reduced ? '' : 'anim-twinkle'}`} />
            <ArcadeBooth reduced={reduced} />
            <TicketSign />
            <Sparkle className={`w-4 h-4 text-terra-400 mb-24 ${reduced ? '' : 'anim-twinkle'}`} />
          </div>

          {activeGame !== null && (
            <Suspense fallback={<GameBoothLoading reduced={reduced} />}>
              {activeGame === 'ricochet' && (
                <RicochetGame
                  reduced={reduced}
                  onExit={() => setActiveGame(null)}
                  onBestChange={(score) => setBestRicochet(score)}
                />
              )}

              {activeGame === 'memory' && (
                <MemoryRushGame
                  reduced={reduced}
                  onExit={() => setActiveGame(null)}
                  onBestChange={(score) => setBestMemory(score)}
                />
              )}

              {activeGame === 'dash' && (
                <TinyDashGame
                  reduced={reduced}
                  onExit={() => setActiveGame(null)}
                  onBestChange={(score) => setBestDash(score)}
                />
              )}
            </Suspense>
          )}

          {activeGame === null && (
            <div className="grid gap-6 md:grid-cols-3" role="list" aria-label="Arcade games">
              {games.map((g) => (
                <article
                  key={g.id}
                  role="listitem"
                  style={reduced ? undefined : { transform: `rotate(${g.tilt})` }}
                  className={`flex flex-col rounded-[2rem] border-2 p-5 shadow-chunk transition-transform duration-300 ${
                    reduced ? '' : 'hover:rotate-0 hover:-translate-y-1'
                  } ${g.frameClass}`}
                >
                  <div className="flex items-center justify-between gap-2 mb-3">
                    <span className="font-doodle text-lg text-ink-600">{g.tag}</span>
                    {g.best > 0 && (
                      <span className="inline-flex items-center gap-1 text-xs font-bold text-terra-700">
                        <Trophy className="w-3.5 h-3.5" aria-hidden="true" />
                        Best {g.best}
                      </span>
                    )}
                  </div>

                  <div className="mb-4">{g.preview}</div>

                  <h3 className="font-display font-semibold text-2xl text-ink-900">{g.name}</h3>
                  <p className="mt-1.5 text-sm text-ink-700 leading-relaxed flex-1">
                    {g.description}
                  </p>

                  <button
                    type="button"
                    onClick={() => setActiveGame(g.id)}
                    aria-label={`Play ${g.name}`}
                    className="mt-5 inline-flex items-center justify-center gap-2 rounded-full bg-terra-500 hover:bg-terra-600 px-5 py-2.5 font-doodle text-2xl font-bold text-cream-50 shadow-chunk transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0"
                  >
                    <Play className="w-4 h-4 fill-current" aria-hidden="true" />
                    PLAY
                  </button>
                </article>
              ))}
            </div>
          )}

          <TinyChallenge reduced={reduced} />
        </Reveal>
      </div>
    </section>
  );
}
