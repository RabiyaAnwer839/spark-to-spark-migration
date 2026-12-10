import { useEffect, useState } from 'react';
import { Waves, Pause, Play, Moon } from 'lucide-react';
import { useReveal, useReducedMotion } from '@/lib/hooks';
import { MossCreature } from '@/components/Creatures';

const QUOTES = [
  { text: 'rest is not a reward you have to earn.', note: 'for the tired' },
  { text: 'the rain is just the sky keeping your appointment with the garden.', note: 'for the worried' },
  { text: 'you do not have to be impressive today. you only have to be here.', note: 'for the heavy-hearted' },
  { text: 'somewhere, a dandelion is doing its absolute best in a sidewalk crack.', note: 'for the discouraged' },
  { text: 'the moon does not rush, and it is still always on time.', note: 'for the hurried' },
];

export function QuietCorner() {
  const [breathing, setBreathing] = useState(false);
  const [phase, setPhase] = useState<'in' | 'hold' | 'out'>('in');
  const [seconds, setSeconds] = useState(0);
  const [quote, setQuote] = useState(QUOTES[0]);
  useEffect(() => {
    setQuote(QUOTES[Math.floor(Math.random() * QUOTES.length)]);
  }, []);
  const reduced = useReducedMotion();
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);

  useEffect(() => {
    if (!breathing) return;
    const t = setInterval(() => setSeconds((s) => s + 1), 1000);
    return () => clearInterval(t);
  }, [breathing]);

  useEffect(() => {
    if (!breathing) return;
    // in 4s → hold 4s → out 6s
    const cycle = 14000;
    const t = seconds % (cycle / 1000);
    if (t < 4) setPhase('in');
    else if (t < 8) setPhase('hold');
    else setPhase('out');
  }, [seconds, breathing]);

  const stop = () => {
    setBreathing(false);
    setSeconds(0);
  };

  const scale = !breathing || reduced ? 1 : phase === 'in' ? 1.28 : phase === 'hold' ? 1.28 : 1;
  const dur = phase === 'out' ? 6 : 4;

  return (
    <section id="quiet" className="relative pt-24 pb-12 scroll-mt-16" aria-label="Quiet Corner">
      <div ref={ref} className="max-w-4xl mx-auto px-5 sm:px-8">
        <div
          className={`relative overflow-hidden rounded-[2.5rem] border-2 border-ink-800/15 bg-sky-100 shadow-chunk transition-all duration-700 ${
            visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'
          }`}
        >
          {/* night sky inside the corner */}
          <div className="absolute inset-0 bg-linear-to-b from-sky-200 via-sky-100 to-cream-100" aria-hidden="true">
            {[...Array(8)].map((_, i) => (
              <span
                key={i}
                className={`absolute w-1.5 h-1.5 rounded-full bg-sun-300 ${reduced ? '' : 'anim-twinkle'}`}
                style={{
                  top: `${12 + (i * 37) % 40}%`,
                  left: `${8 + (i * 53) % 84}%`,
                  animationDelay: `${i * 0.45}s`,
                }}
              />
            ))}
            <Moon className="absolute top-6 right-8 w-10 h-10 text-sun-300" />
          </div>

          <div className="relative px-6 sm:px-14 py-16 text-center">
            <span className="inline-flex items-center gap-2 font-doodle text-2xl text-sky-700 mb-2">
              <Waves className="w-5 h-5" />
              the quiet corner
            </span>
            <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mb-4">
              stay a minute. breathe.
            </h2>
            <p className="max-w-lg mx-auto text-ink-600 mb-10">
              Follow the little stone-friend: it breathes in for four, holds for four,
              and lets go for six. Nothing else is required of you here.
            </p>

            {/* breathing stone */}
            <div className="flex flex-col items-center gap-8">
              <div className="relative flex items-center justify-center w-44 h-44">
                {!reduced && (
                  <span
                    className="absolute inset-0 rounded-full bg-sky-300/40 transition-transform ease-in-out"
                    style={{
                      transform: `scale(${scale})`,
                      transitionDuration: `${breathing ? dur : 1}s`,
                    }}
                    aria-hidden="true"
                  />
                )}
                <span
                  className="relative block w-28 h-28 transition-transform ease-in-out"
                  style={{
                    transform: `scale(${breathing && !reduced ? scale : 1})`,
                    transitionDuration: `${breathing ? dur : 0.6}s`,
                  }}
                >
                  <MossCreature className="w-full h-full" />
                </span>
              </div>

              <p className="font-doodle text-3xl text-ink-800 min-h-10" aria-live="polite">
                {breathing ? (phase === 'in' ? 'breathe in…' : phase === 'hold' ? 'hold, gently' : 'and let it go…') : 'ready when you are.'}
              </p>

              <div className="flex items-center gap-4">
                <button
                  type="button"
                  onClick={() => (breathing ? stop() : setBreathing(true))}
                  className="inline-flex items-center gap-2 bg-sky-600 hover:bg-sky-700 text-cream-50 font-bold px-7 py-3.5 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
                >
                  {breathing ? <Pause className="w-4 h-4" /> : <Play className="w-4 h-4" />}
                  {breathing ? 'stop for now' : 'breathe with moss'}
                </button>
                {breathing && (
                  <span className="text-sm font-bold text-sky-700">
                    {Math.floor(seconds / 60)}:{String(seconds % 60).padStart(2, '0')}
                  </span>
                )}
              </div>

              <div className="mt-2 max-w-md mx-auto border-t border-ink-800/10 pt-6">
                <p className="font-doodle text-2xl text-ink-600 leading-snug">"{quote?.text}"</p>
                <p className="mt-1 text-xs font-bold tracking-wide uppercase text-ink-500">{quote?.note}</p>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
