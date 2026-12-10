import { useEffect, useState } from 'react';
import { Hand, Loader2 } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { consumeRateLimit } from '@/lib/rate-limit';
import { useReducedMotion } from '@/lib/hooks';
import { CREATURE_COMPONENTS, type CreatureName } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';

const CREATURE_INFO: Record<CreatureName, { title: string; blurb: string; chip: string; petLine: string }> = {
  wobble: {
    title: 'wobble',
    blurb: 'Professional fence inspector. Has never once succeeded at catching a butterfly, and remains entirely unbothered by this.',
    chip: 'bg-moss-200 text-moss-700',
    petLine: 'wobble wiggles with joy',
  },
  pip: {
    title: 'pip',
    blurb: 'Collects string, buttons, and interesting insults. Currently building a nest out of one (1) ribbon found near the post office.',
    chip: 'bg-sun-200 text-sun-600',
    petLine: 'pip chirps three whole notes',
  },
  moss: {
    title: 'moss',
    blurb: 'The oldest soul in the meadow. Speaks about twice a year. When it does, everyone gathers round and listens.',
    chip: 'bg-sky-200 text-sky-700',
    petLine: 'moss smiles very, very slowly',
  },
};

const PET_STEPS = 500;

export function CreatureMeadow({ initialPets }: { initialPets: Record<string, number> }) {
  const [pets, setPets] = useState<Record<string, number>>(initialPets);
  const [patted, setPatted] = useState<CreatureName[]>([]);
  const [pending, setPending] = useState<CreatureName | null>(null);
  const [offlineNote, setOfflineNote] = useState<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (Object.keys(initialPets).length === 0) return;
    setPets((prev) => {
      const merged = { ...prev };
      let changed = false;
      for (const [k, v] of Object.entries(initialPets)) {
        if ((merged[k] ?? 0) < v) {
          merged[k] = v;
          changed = true;
        }
      }
      return changed ? merged : prev;
    });
  }, [initialPets]);

  const pet = async (name: CreatureName) => {
    if (pending) return;
    setPatted((p) => (p.includes(name) ? p : [...p, name]));
    setOfflineNote(null);
    if (!hasSupabaseConfig()) {
      setOfflineNote("the meadow's shared counter is offline right now, though the creatures still felt that.");
      return;
    }
    const limit = consumeRateLimit('pet-creature', { minIntervalMs: 650, maxPerMinute: 30 });
    if (!limit.allowed) {
      setOfflineNote(`${CREATURE_INFO[name].title} is soaking that in — give them just a breath.`);
      return;
    }
    const from = pets[name] ?? 0;
    setPets((s) => ({ ...s, [name]: from + 1 }));
    setPending(name);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { error } = await supabase.rpc('pet_creature', { _name: name });
      setPending(null);
      if (error) {
        // roll back visually if the save failed
        setPets((s) => ({ ...s, [name]: from }));
        setOfflineNote("couldn't update the meadow counter just now — try again in a moment.");
      }
    } catch {
      setPending(null);
      setPets((s) => ({ ...s, [name]: from }));
      setOfflineNote("couldn't update the meadow counter just now — try again in a moment.");
    }
  };

  return (
    <section id="creatures" className="relative py-24 scroll-mt-16" aria-label="Creature Meadow">
      {/* meadow backdrop band */}
      <div className="absolute inset-0 bg-linear-to-b from-transparent via-moss-100/60 to-transparent" aria-hidden="true" />

      <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the meadow"
          title="meet the residents"
          blurb="Three creatures live here full-time. They do not have jobs. They are extremely good at being petted — try it."
        />

        <div className="grid gap-6 md:grid-cols-3">
          {(Object.keys(CREATURE_COMPONENTS) as CreatureName[]).map((name, i) => {
            const Creature = CREATURE_COMPONENTS[name];
            const info = CREATURE_INFO[name];
            const count = pets[name] ?? 0;
            return (
              <Reveal key={name} delay={i * 120}>
                <article className="group relative bg-cream-50 border-2 border-ink-800/15 rounded-3xl p-7 pt-9 shadow-chunk text-center transition-shadow hover:shadow-chunk-lg h-full flex flex-col items-center">
                  <span className={`absolute -top-3.5 left-1/2 -translate-x-1/2 inline-block text-xs font-bold px-4 py-1.5 rounded-full border-2 border-ink-800/10 ${info.chip}`}>
                    resident no.{i + 1}
                  </span>

                  <button
                    onClick={() => pet(name)}
                    aria-label={`Pet ${info.title}`}
                    className="w-32 sm:w-36 transition-transform duration-300 hover:scale-105 active:scale-95 focus-visible:scale-105"
                  >
                    <Creature className={`w-full drop-shadow-sm ${reduced ? '' : i === 1 ? 'anim-bob' : 'anim-sway'}`} />
                  </button>

                  {patted.includes(name) && !reduced && (
                    <span className="absolute top-16 left-1/2 -translate-x-1/2 anim-drift-up pointer-events-none text-lg" aria-hidden="true">
                      <Hand className="w-6 h-6 text-terra-400" />
                    </span>
                  )}

                  <h3 className="mt-5 font-doodle font-bold text-4xl text-ink-900">{info.title}</h3>
                  <p className="mt-2 text-sm text-ink-600 leading-relaxed flex-1">{info.blurb}</p>

                  <div className="mt-5 w-full">
                    <div
                      className="h-3.5 rounded-full bg-cream-200 border border-ink-800/10 overflow-hidden"
                      role="progressbar"
                      aria-label={`${info.title} has been petted ${count} times`}
                      aria-valuenow={Math.round(((count % PET_STEPS) / PET_STEPS) * 100)}
                      aria-valuemin={0}
                      aria-valuemax={100}
                    >
                      <div
                        className="h-full rounded-full bg-terra-400 transition-all duration-700"
                        style={{ width: `${((count % PET_STEPS) / PET_STEPS) * 100}%` }}
                      />
                    </div>
                    <p className="mt-2.5 font-doodle text-2xl text-ink-600">
                      {pending === name ? (
                        <Loader2 className={`inline w-4 h-4 ${reduced ? '' : 'animate-spin'}`} />
                      ) : (
                        <>
                          petted {count.toLocaleString()} times
                        </>
                      )}
                    </p>
                  </div>

                  <p className="mt-2 text-xs italic text-ink-500" aria-live="polite">
                    {patted.includes(name) ? info.petLine : `${info.title} is waiting…`}
                  </p>
                </article>
              </Reveal>
            );
          })}
        </div>
        {offlineNote && (
          <p className="mt-6 text-center font-doodle text-xl text-ink-600" role="status">
            {offlineNote}
          </p>
        )}
      </div>
    </section>
  );
}
