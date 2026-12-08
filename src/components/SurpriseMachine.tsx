import { useCallback, useEffect, useRef, useState } from 'react';
import { Gift, Loader2, Dices } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { useReveal, useReducedMotion } from '@/lib/hooks';
import type { Dream } from '@/lib/types';
import { Sparkle } from '@/components/Creatures';

type SurpriseKind = 'kindness' | 'fact' | 'challenge' | 'prompt' | 'calm' | 'dream';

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
  /** parent-controlled open state (hero "make something" scrolls + opens it) */
  openSignal: number;
}

export function SurpriseMachine({ dreams, openSignal }: SurpriseProps) {
  const [pool, setPool] = useState<{ kind: SurpriseKind; text: string }[]>([]);
  const [current, setCurrent] = useState<{ kind: SurpriseKind; text: string } | null>(null);
  const [drawing, setDrawing] = useState(false);
  const [drawn, setDrawn] = useState(0);
  const sectionRef = useRef<HTMLDivElement | null>(null);
  const reduced = useReducedMotion();
  const { ref, visible } = useReveal<HTMLDivElement>(0.3);

  useEffect(() => {
    const load = async () => {
      const { data } = await supabase.from('surprises').select('kind, text');
      if (data) setPool(data.map((s) => ({ kind: s.kind as SurpriseKind, text: s.text })));
    };
    load();
  }, []);

  const draw = useCallback(() => {
    if (drawing) return;
    setDrawing(true);
    setCurrent(null);

    // theater: a beat of suspense before the reveal
    const delay = reduced ? 150 : 900;
    setTimeout(() => {
      const roll = Math.random();
      const dreamCount = dreams.length;
      // one in six chances: grant a real stranger's dream (when any exist)
      const d = dreams[Math.floor(Math.random() * dreamCount)];
      const s = pool[Math.floor(Math.random() * pool.length)];
      if (roll < 0.166 && d) {
        setCurrent({ kind: 'dream', text: `“${d.message}” — ${d.name}` });
      } else if (s) {
        setCurrent({ kind: s.kind, text: s.text });
      } else {
        setCurrent({ kind: 'kindness', text: 'you opened a machine in a tiny world, and it noticed you.' });
      }
      setDrawing(false);
      setDrawn((n) => n + 1);
    }, delay);
  }, [drawing, pool, dreams, reduced]);

  // hero "make something" scrolls here and pulls the lever once
  useEffect(() => {
    if (openSignal > 0) {
      sectionRef.current?.scrollIntoView({ behavior: reduced ? 'auto' : 'smooth', block: 'center' });
      const t = setTimeout(draw, reduced ? 100 : 600);
      return () => clearTimeout(t);
    }
    return undefined;
  }, [openSignal, draw, reduced]);

  return (
    <section id="surprise" ref={sectionRef} className="relative py-24 scroll-mt-16" aria-label="Surprise machine">
      <div ref={ref} className={`max-w-2xl mx-auto px-5 sm:px-8 transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <div className="text-center mb-8">
          <span className="font-doodle text-2xl text-terra-600 italic">the wonder machine</span>
          <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mt-1">surprise me</h2>
          <p className="mt-3 text-ink-600">
            Pull the lever and the machine hands you one small thing: a kindness, a strange fact,
            a tiny challenge, a drawing prompt, a calming thought — or a stranger's actual dream.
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

          <div className="mt-4 min-h-40 flex flex-col items-center justify-center">
            {drawing && (
              <div className="flex flex-col items-center gap-3" role="status">
                <Sparkle className={`w-10 h-10 text-sun-400 ${reduced ? '' : 'anim-wobble'}`} />
                <p className="font-doodle text-2xl text-ink-500">the machine is deciding…</p>
              </div>
            )}
            {!drawing && current && (
              <div key={drawn} className="anim-pop-in flex flex-col items-center gap-3">
                <span className={`inline-block text-xs font-bold uppercase tracking-wide px-4 py-1.5 rounded-full ${KIND_COLOR[current.kind]}`}>
                  {KIND_LABEL[current.kind]}
                </span>
                <p className="font-doodle text-3xl text-ink-800 leading-snug max-w-md">{current.text}</p>
              </div>
            )}
            {!drawing && !current && (
              <p className="font-doodle text-2xl text-ink-400">the machine hums, waiting…</p>
            )}
          </div>

          <button
            onClick={draw}
            disabled={drawing}
            className="mt-6 inline-flex items-center gap-2 bg-terra-500 hover:bg-terra-600 disabled:opacity-60 text-cream-50 font-bold font-doodle text-2xl px-8 py-3.5 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-1 active:translate-y-0 active:shadow-chunk disabled:cursor-wait"
          >
            {drawing ? <Loader2 className="w-5 h-5 animate-spin" /> : current ? <Dices className="w-5 h-5" /> : <Gift className="w-5 h-5" />}
            {drawing ? 'deciding…' : current ? 'another one' : 'pull the lever'}
          </button>
        </div>
      </div>
    </section>
  );
}
