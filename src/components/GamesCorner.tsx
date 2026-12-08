import { useCallback, useEffect, useRef, useState } from 'react';
import { Play, RotateCcw, Timer, Check } from 'lucide-react';
import { useReducedMotion } from '@/lib/hooks';
import { Sparkle } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';
import {
  ROUND_SECONDS,
  challengeForDay,
  collectStar,
  initialGame,
  spawnStar,
  startGame,
  tickSecond,
  todayKey,
  type GameState,
} from '@/lib/stars-game';

const SPAWN_MS = 650;
const CHALLENGE_KEY = 'wonderloop:tiny-challenge-done';

function scoreLine(score: number) {
  if (score === 0) return 'the stars were shy today. they do that.';
  if (score < 8) return 'a respectable pocketful of stars.';
  if (score < 16) return 'the creatures are whispering about you.';
  return 'officially a star catcher. the sky is a little impressed.';
}

/* ---------- hand-drawn arcade booth ---------- */
function ArcadeBooth({ reduced }: { reduced: boolean }) {
  return (
    <svg viewBox="0 0 160 150" className={`w-36 sm:w-44 ${reduced ? '' : 'anim-sway'}`} aria-hidden="true" style={{ transformOrigin: '50% 100%' }}>
      {/* awning */}
      <path d="M18 46 L30 18 H130 L142 46 Z" fill="#E7A99C" stroke="#4E483C" strokeWidth="3" strokeLinejoin="round" />
      <path d="M50 18 L44 46 M80 18 V46 M110 18 L116 46" stroke="#FAE9E5" strokeWidth="6" />
      <path d="M18 46 Q28 56 38 46 Q48 56 58 46 Q68 56 78 46 Q88 56 98 46 Q108 56 118 46 Q128 56 142 46" fill="#D88071" stroke="#4E483C" strokeWidth="3" strokeLinejoin="round" />
      {/* cabinet */}
      <rect x="32" y="54" width="96" height="86" rx="8" fill="#F9F3E6" stroke="#4E483C" strokeWidth="3" />
      <rect x="44" y="64" width="72" height="40" rx="5" fill="#2E2A22" />
      <path d="M80 72 L82.5 80 L90 82 L82.5 84 L80 92 L77.5 84 L70 82 L77.5 80 Z" fill="#F5D06F" className={reduced ? '' : 'anim-twinkle'} />
      <circle cx="58" cy="120" r="6" fill="#84AC7C" stroke="#4E483C" strokeWidth="2.5" />
      <circle cx="102" cy="120" r="6" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" />
      <path d="M76 124 V112" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
      <circle cx="76" cy="110" r="5" fill="#D88071" stroke="#4E483C" strokeWidth="2.5" />
      {/* sign */}
      <path d="M62 6 H98" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
    </svg>
  );
}

function TicketSign() {
  return (
    <svg viewBox="0 0 70 60" className="w-16 hidden sm:block" aria-hidden="true">
      <path d="M35 58 V30" stroke="#4E483C" strokeWidth="3" strokeLinecap="round" />
      <rect x="6" y="6" width="58" height="26" rx="3" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2.5" transform="rotate(-4 35 19)" />
      <text x="35" y="24" textAnchor="middle" fontFamily="Gaegu, cursive" fontSize="13" fontWeight="700" fill="#4E483C" transform="rotate(-4 35 19)">1 ticket</text>
    </svg>
  );
}

/* ---------- Catch the Stars ---------- */
function CatchTheStars({ reduced }: { reduced: boolean }) {
  const [game, setGame] = useState<GameState>(initialGame);
  const [pops, setPops] = useState<{ id: number; x: number; y: number }[]>([]);
  const [bump, setBump] = useState(0);
  const playing = game.phase === 'playing';
  const startedAt = useRef(0);

  useEffect(() => {
    if (!playing) return undefined;
    const clock = setInterval(() => setGame((g) => tickSecond(g)), 1000);
    const spawner = setInterval(() => setGame((g) => spawnStar(g, performance.now() - startedAt.current)), SPAWN_MS);
    return () => {
      clearInterval(clock);
      clearInterval(spawner);
    };
  }, [playing]);

  const begin = () => {
    startedAt.current = performance.now();
    setPops([]);
    setGame(spawnStar(startGame(), 0));
  };

  const catchStar = useCallback((id: number, x: number, y: number) => {
    setGame((g) => collectStar(g, id));
    setBump((n) => n + 1);
    setPops((p) => [...p.slice(-6), { id, x, y }]);
  }, []);

  return (
    <div className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-5 sm:p-7 shadow-chunk">
      <div className="flex items-center justify-between gap-3 mb-4">
        <h3 className="font-doodle font-bold text-3xl text-ink-900">catch the stars</h3>
        <div className="flex items-center gap-4 font-bold text-ink-700" aria-live="polite">
          <span className="inline-flex items-center gap-1.5" data-testid="star-timer">
            <Timer className="w-4 h-4 text-sky-600" aria-hidden="true" />
            <span className="sr-only">time left</span>
            {game.timeLeft}s
          </span>
          <span key={bump} className={`inline-flex items-center gap-1.5 ${reduced || bump === 0 ? '' : 'anim-pop-in'}`} data-testid="star-score">
            <Sparkle className="w-4 h-4 text-sun-500" />
            <span className="sr-only">score</span>
            {game.score}
          </span>
        </div>
      </div>

      <div
        className="relative h-72 sm:h-80 rounded-3xl bg-ink-800 overflow-hidden select-none touch-manipulation"
        role="group"
        aria-label="Star field"
      >
        {/* faint background sky */}
        {[12, 28, 46, 63, 81, 90].map((x, i) => (
          <span
            key={x}
            aria-hidden="true"
            className={`absolute w-1 h-1 rounded-full bg-cream-200/50 ${reduced ? '' : 'anim-twinkle'}`}
            style={{ left: `${x}%`, top: `${(i * 37) % 90 + 5}%`, animationDelay: `${i * 0.5}s` }}
          />
        ))}

        {game.stars.map((s) => (
          <button
            key={s.id}
            type="button"
            aria-label="Catch star"
            onPointerDown={(e) => {
              e.preventDefault();
              catchStar(s.id, s.x, s.y);
            }}
            onKeyDown={(e) => {
              if (e.key === 'Enter' || e.key === ' ') {
                e.preventDefault();
                catchStar(s.id, s.x, s.y);
              }
            }}
            className={`absolute -translate-x-1/2 -translate-y-1/2 p-2 text-sun-300 transition-transform hover:scale-110 ${reduced ? '' : 'anim-pop-in'}`}
            style={{ left: `${s.x}%`, top: `${s.y}%` }}
          >
            <Sparkle className={`w-10 h-10 sm:w-11 sm:h-11 ${reduced ? '' : 'anim-breathe'}`} />
          </button>
        ))}

        {!reduced &&
          pops.map((p) => (
            <span
              key={`pop-${p.id}`}
              aria-hidden="true"
              className="absolute -translate-x-1/2 -translate-y-1/2 pointer-events-none font-doodle font-bold text-2xl text-sun-200 anim-star-collect"
              style={{ left: `${p.x}%`, top: `${p.y}%` }}
            >
              +1
            </span>
          ))}

        {game.phase !== 'playing' && (
          <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-6 bg-ink-900/40">
            {game.phase === 'done' ? (
              <div className={`flex flex-col items-center ${reduced ? '' : 'anim-pop-in'}`} role="status">
                <p className="font-doodle text-xl text-cream-200">time's up! you caught</p>
                <p className="font-display font-semibold text-6xl text-sun-300 my-1" data-testid="final-score">
                  {game.score} {game.score === 1 ? 'star' : 'stars'}
                </p>
                <p className="font-doodle text-xl text-cream-100 max-w-xs">{scoreLine(game.score)}</p>
              </div>
            ) : (
              <p className="font-doodle text-2xl text-cream-100 max-w-xs">
                stars fall for {ROUND_SECONDS} seconds. tap as many as you can before they fade.
              </p>
            )}
            <button
              type="button"
              onClick={begin}
              className="mt-5 inline-flex items-center gap-2 bg-terra-500 hover:bg-terra-600 text-cream-50 font-bold font-doodle text-2xl px-7 py-3 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-1 active:translate-y-0"
            >
              {game.phase === 'done' ? <RotateCcw className="w-5 h-5" /> : <Play className="w-5 h-5" />}
              {game.phase === 'done' ? 'Play again' : 'Start'}
            </button>
          </div>
        )}
      </div>
    </div>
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
    <div className="relative mt-8 border-2 border-dashed border-ink-800/20 rounded-3xl px-6 py-6 sm:px-8 text-center sm:text-left sm:flex sm:items-center sm:gap-6">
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
                style={{ ['--burst-x' as string]: `${Math.cos((i / 5) * Math.PI * 2) * 48}px`, ['--burst-y' as string]: `${Math.sin((i / 5) * Math.PI * 2) * 30}px` }}
              >
                <Sparkle className="w-4 h-4" />
              </span>
            ))}
          </span>
        )}
        {done && (
          <p className={`font-doodle text-lg text-moss-600 mt-2 ${justDone && !reduced ? 'anim-pop-in' : ''}`} role="status">
            a little gold star for you. see you tomorrow.
          </p>
        )}
      </div>
    </div>
  );
}

export function GamesCorner() {
  const reduced = useReducedMotion();

  return (
    <section id="games" className="relative py-24 scroll-mt-16" aria-label="Games and Challenges">
      <div className="relative max-w-4xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the meadow arcade"
          title="games & challenges"
          blurb="One small booth, one good game, and a tiny dare for today. No high scores to defend. Just stars to catch."
        />

        <Reveal>
          <div className="flex items-end justify-center gap-4 mb-2" aria-hidden="true">
            <Sparkle className={`w-5 h-5 text-sun-400 mb-20 ${reduced ? '' : 'anim-twinkle'}`} />
            <ArcadeBooth reduced={reduced} />
            <TicketSign />
            <Sparkle className={`w-4 h-4 text-terra-400 mb-24 ${reduced ? '' : 'anim-twinkle'}`} />
          </div>
          <CatchTheStars reduced={reduced} />
          <TinyChallenge reduced={reduced} />
        </Reveal>
      </div>
    </section>
  );
}
