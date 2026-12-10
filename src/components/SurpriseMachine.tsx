import { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, Loader2, Dices } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { useMood, MOODS } from '@/lib/mood';
import { pickMoodSurprise, type DrawnSurprise, type SurpriseEntry, type SurpriseKind } from '@/lib/mood-surprises';
import { useReveal, useReducedMotion } from '@/lib/hooks';
import type { Dream } from '@/lib/types';
import { Sparkle } from '@/components/Creatures';

const KIND_LABEL: Record<SurpriseKind, string> = {
  kindness: 'a kindness, just for you',
  fact: 'a strange fact',
  challenge: 'a tiny challenge',
  prompt: 'a drawing prompt',
  calm: 'a calming thought',
  dream: 'a stranger’s dream',
};

const KIND_COLOR: Record<SurpriseKind, string> = {
  kindness: 'bg-rose-200 text-rose-600',
  fact: 'bg-sky-200 text-sky-700',
  challenge: 'bg-terra-200 text-terra-600',
  prompt: 'bg-sun-200 text-sun-600',
  calm: 'bg-moss-200 text-moss-700',
  dream: 'bg-cream-200 text-ink-600',
};

interface SurpriseProps {
  /** dreams passed from App so the machine can grant a real visitor dream */
  dreams: Dream[];
  /** parent-controlled open state (hero "surprise me" scrolls + opens it) */
  openSignal: number;
}

export function SurpriseMachine({ dreams, openSignal }: SurpriseProps) {
  const { mood } = useMood();
  const [pool, setPool] = useState<SurpriseEntry[]>([]);
  const [current, setCurrent] = useState<DrawnSurprise | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [drawn, setDrawn] = useState(0);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const drawingRef = useRef(false);
  const drawTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const signalTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);
  const lastSignalRef = useRef(0);
  const lastTextRef = useRef<string | null>(null);
  const lastLeadInRef = useRef<string | null>(null);
  const moodRef = useRef(mood);
  const poolRef = useRef(pool);
  const dreamsRef = useRef(dreams);
  const reduced = useReducedMotion();
  const reducedRef = useRef(reduced);
  const { ref, visible } = useReveal<HTMLDivElement>(0.3);

  moodRef.current = mood;
  poolRef.current = pool;
  dreamsRef.current = dreams;
  reducedRef.current = reduced;

  const fetchedPoolRef = useRef(false);

  useEffect(() => {
    return () => {
      if (drawTimerRef.current) clearTimeout(drawTimerRef.current);
      if (signalTimerRef.current) clearTimeout(signalTimerRef.current);
    };
  }, []);

  const ensureDbSurprises = useCallback(async () => {
    if (fetchedPoolRef.current || !hasSupabaseConfig()) return;
    fetchedPoolRef.current = true;
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data } = await supabase.from('surprises').select('kind, text');
      if (data) {
        const entries = data.map((s) => ({ kind: s.kind as SurpriseKind, text: s.text }));
        poolRef.current = entries;
        setPool(entries);
      }
    } catch {
      // gracefully fall back when surprises cannot be fetched
    }
  }, []);

  const draw = useCallback(() => {
    if (drawingRef.current) return;
    drawingRef.current = true;
    setDrawing(true);
    setCurrent(null);
    void ensureDbSurprises();

    // theater: a beat of suspense before the reveal
    const delay = reducedRef.current ? 150 : 900;
    if (drawTimerRef.current) clearTimeout(drawTimerRef.current);
    drawTimerRef.current = setTimeout(() => {
      drawTimerRef.current = null;
      const picked = pickMoodSurprise({
        mood: moodRef.current,
        dbPool: poolRef.current,
        dreams: dreamsRef.current,
        lastText: lastTextRef.current,
        lastLeadIn: lastLeadInRef.current,
      });
      lastTextRef.current = picked.text;
      lastLeadInRef.current = picked.leadIn;
      setCurrent(picked);
      drawingRef.current = false;
      setDrawing(false);
      setDrawn((n) => n + 1);
    }, delay);
  }, [ensureDbSurprises]);

  // hero "surprise me" scrolls here and pulls the lever exactly once per click
  useEffect(() => {
    if (openSignal > 0 && openSignal !== lastSignalRef.current) {
      lastSignalRef.current = openSignal;
      sectionRef.current?.scrollIntoView?.({ behavior: reducedRef.current ? 'auto' : 'smooth', block: 'center' });
      if (signalTimerRef.current) clearTimeout(signalTimerRef.current);
      signalTimerRef.current = setTimeout(() => {
        signalTimerRef.current = null;
        draw();
      }, reducedRef.current ? 100 : 600);
    }
  }, [openSignal, draw]);

  return (
    <section id="surprise" ref={sectionRef} className="relative py-24 scroll-mt-16" aria-label="Surprise machine">
      <div ref={ref} className={`max-w-2xl mx-auto px-5 sm:px-8 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="text-center mb-8">
          <span className="font-doodle text-2xl text-terra-600 italic">the wonder machine</span>
          <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mt-1">surprise me</h2>
          <p className="mt-3 text-ink-600">
            Pull the lever and the machine hands you one small thing matched to your weather: a kindness, a strange fact,
            a tiny challenge, a drawing prompt, or a calming thought.
          </p>
        </div>

        <div className="relative bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-8 sm:p-10 shadow-chunk text-center overflow-hidden">
          {/* machine marquee lights */}
          <div className="absolute top-4 inset-x-0 flex justify-center gap-2" aria-hidden="true">
            {[...Array(7)].map((_, i) => (
              <span
                key={i}
                className={`w-2 h-2 rounded-full ${reduced ? '' : 'anim-twinkle'} ${(drawn + i) % 2 ? 'bg-sun-300' : 'bg-terra-300'}`}
                style={{ animationDelay: `${i * 0.2}s` }}
              />
            ))}
          </div>

          <p className="mt-3 font-doodle text-lg text-ink-500" data-testid="surprise-mood-status">
            {mood ? `tuned to: ${MOODS[mood].label}` : 'no mood picked yet — anything goes'}
          </p>

          <div className="mt-2 min-h-44 flex flex-col items-center justify-center">
            {drawing && (
              <div className="flex flex-col items-center gap-3" role="status">
                <Sparkle className={`w-10 h-10 text-sun-400 ${reduced ? '' : 'anim-wobble'}`} />
                <p className="font-doodle text-2xl text-ink-500">
                  {mood ? `finding something for ${MOODS[mood].label.toLowerCase()} weather…` : 'the machine is deciding…'}
                </p>
              </div>
            )}
            {!drawing && current && (
              <div key={drawn} className={`${reduced ? '' : 'anim-pop-in '}flex flex-col items-center gap-3`}>
                <span className={`inline-block text-xs font-bold uppercase tracking-wide px-4 py-1.5 rounded-full ${KIND_COLOR[current.kind]}`}>
                  {KIND_LABEL[current.kind]}
                </span>
                <p className="font-display italic text-base sm:text-lg text-ink-600 max-w-md" data-testid="surprise-lead-in">
                  {current.leadIn}
                </p>
                <p className="font-doodle text-3xl text-ink-800 leading-snug max-w-md" data-testid="surprise-text">
                  {current.text}
                </p>
              </div>
            )}
            {!drawing && !current && (
              <p className="font-doodle text-2xl text-ink-500">the machine hums, waiting…</p>
            )}
          </div>

          <button
            type="button"
            onClick={draw}
            disabled={drawing}
            className="mt-6 inline-flex items-center gap-2 bg-terra-500 hover:bg-terra-600 disabled:opacity-60 text-cream-50 font-bold font-doodle text-2xl px-8 py-3.5 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-1 active:translate-y-0 active:shadow-chunk disabled:cursor-wait"
          >
            {drawing ? <Loader2 className={`w-5 h-5 ${reduced ? '' : 'animate-spin'}`} /> : current ? <Dices className="w-5 h-5" /> : <Gift className="w-5 h-5" />}
            {drawing ? 'deciding…' : current ? 'another one' : 'pull the lever'}
          </button>
        </div>
      </div>
    </section>
  );
}
