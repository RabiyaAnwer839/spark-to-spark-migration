import { Suspense, lazy, useCallback, useEffect, useState } from 'react';
import { queryOptions, useQuery } from '@tanstack/react-query';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { readLocal, writeLocal } from '@/lib/local-store';
import { isDreamColor } from '@/lib/types';
import type { Dream, KindnessNote, CreaturePet } from '@/lib/types';
import { MoodProvider } from '@/lib/mood';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { MoodSelector } from '@/components/MoodSelector';
import { SurpriseMachine } from '@/components/SurpriseMachine';
import { DiscoverMap } from '@/components/DiscoverMap';
import { FinalCTA } from '@/components/FinalCTA';
import { Footer } from '@/components/Footer';
import { ShyFriend } from '@/components/ShyFriend';

const GamesCorner = lazy(() => import('@/components/GamesCorner').then((m) => ({ default: m.GamesCorner })));
const CreativeStudio = lazy(() => import('@/components/studio/CreativeStudio').then((m) => ({ default: m.CreativeStudio })));
const DreamJar = lazy(() => import('@/components/DreamJar').then((m) => ({ default: m.DreamJar })));
const CreatureMeadow = lazy(() => import('@/components/CreatureMeadow').then((m) => ({ default: m.CreatureMeadow })));
const KindnessWall = lazy(() => import('@/components/KindnessWall').then((m) => ({ default: m.KindnessWall })));
const Community = lazy(() => import('@/components/community/Community').then((m) => ({ default: m.Community })));
const ExploreSection = lazy(() => import('@/components/ExploreSection').then((m) => ({ default: m.ExploreSection })));
const QuietCorner = lazy(() => import('@/components/QuietCorner').then((m) => ({ default: m.QuietCorner })));

const CONTRAST_KEY = 'wonderloop:high-contrast';
const REDUCED_KEY = 'wonderloop:reduced-motion';

const DEFAULT_WORLD_STATE = {
  dreams: [] as Dream[],
  notes: [] as KindnessNote[],
  pets: {} as Record<string, number>,
  dbAvailable: true,
};

export const worldQuery = queryOptions({
  queryKey: ['wonderloop-world'],
  staleTime: 60_000,
  refetchOnWindowFocus: false,
  retry: 1,
  queryFn: async () => {
    if (!hasSupabaseConfig()) {
      return {
        dreams: [] as Dream[],
        notes: [] as KindnessNote[],
        pets: {} as Record<string, number>,
        dbAvailable: false,
      };
    }

    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const [dreamsRes, notesRes, petsRes] = await Promise.all([
        supabase
          .from('dreams')
          .select('id,name,name_shared,message,color,created_at')
          .order('created_at', { ascending: false })
          .limit(60),
        supabase
          .from('kindness_notes')
          .select('id,message,sender,created_at')
          .order('created_at', { ascending: false })
          .limit(24),
        supabase.from('creature_pets').select('name,pets'),
      ]);
      const anyError = Boolean(dreamsRes.error || notesRes.error || petsRes.error);
      const dreams = (dreamsRes.data ?? []).map((d): Dream => ({
        ...d,
        color: isDreamColor(d.color) ? d.color : 'terra',
      }));
      const notes: KindnessNote[] = notesRes.data ?? [];
      const pets: Record<string, number> = Object.fromEntries(
        ((petsRes.data ?? []) as CreaturePet[]).map((p) => [p.name, p.pets]),
      );
      return { dreams, notes, pets, dbAvailable: !anyError };
    } catch {
      return {
        dreams: [] as Dream[],
        notes: [] as KindnessNote[],
        pets: {} as Record<string, number>,
        dbAvailable: false,
      };
    }
  },
});

function SectionFallback({ id, label }: { id: string; label: string }) {
  return (
    <section id={id} className="py-24 scroll-mt-16" aria-busy="true">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div className="rounded-[2rem] border-2 border-ink-800/10 bg-cream-100/70 min-h-64 flex items-center justify-center">
          <span className="font-doodle text-xl text-ink-500">{label}</span>
        </div>
      </div>
    </section>
  );
}

function World() {
  const { data: state = DEFAULT_WORLD_STATE } = useQuery(worldQuery);
  const [highContrast, setHighContrast] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [openSignal, setOpenSignal] = useState(0);

  useEffect(() => {
    const savedHc = readLocal<boolean>(CONTRAST_KEY);
    if (savedHc === true) {
      setHighContrast(true);
      document.documentElement.classList.add('hc');
    }
    const savedReduced = readLocal<boolean>(REDUCED_KEY);
    if (savedReduced === true) {
      setReduced(true);
      document.documentElement.classList.add('reduced');
    }
  }, []);

  const toggleContrast = useCallback(() => {
    setHighContrast((v) => {
      const next = !v;
      document.documentElement.classList.toggle('hc', next);
      writeLocal(CONTRAST_KEY, next);
      return next;
    });
  }, []);

  const toggleReduced = useCallback(() => {
    setReduced((v) => {
      const next = !v;
      document.documentElement.classList.toggle('reduced', next);
      writeLocal(REDUCED_KEY, next);
      return next;
    });
  }, []);

  const triggerSurprise = useCallback(() => setOpenSignal((n) => n + 1), []);

  return (
    <div className="grain min-h-screen bg-cream-50 text-ink-800 antialiased">
      <a href="#mood" className="skip-link">Skip to the mood weather vane</a>

      <Header
        highContrast={highContrast}
        onToggleContrast={toggleContrast}
        reduced={reduced}
        onToggleReduced={toggleReduced}
      />

      <main>
        <Hero onSurprise={triggerSurprise} />
        <MoodSelector />
        <SurpriseMachine dreams={state.dreams} openSignal={openSignal} />
        <DiscoverMap />
        <Suspense fallback={<SectionFallback id="games" label="setting up the meadow arcade…" />}>
          <GamesCorner />
        </Suspense>
        <Suspense fallback={<SectionFallback id="studio" label="tidying the creative studio…" />}>
          <CreativeStudio />
        </Suspense>
        <Suspense fallback={<SectionFallback id="dreams" label="opening the dream jar…" />}>
          <DreamJar dreams={state.dreams} dbAvailable={state.dbAvailable} />
        </Suspense>
        <Suspense fallback={<SectionFallback id="creatures" label="waking the meadow creatures…" />}>
          <CreatureMeadow initialPets={state.pets} />
        </Suspense>
        <Suspense fallback={<SectionFallback id="kindness" label="hanging the kindness wall…" />}>
          <KindnessWall notes={state.notes} />
        </Suspense>
        <Suspense fallback={<SectionFallback id="community" label="lighting the town square…" />}>
          <Community />
        </Suspense>
        <Suspense fallback={<SectionFallback id="explore" label="painting the signpost…" />}>
          <ExploreSection />
        </Suspense>
        <Suspense fallback={<SectionFallback id="quiet" label="quieting the garden…" />}>
          <QuietCorner />
        </Suspense>
        <FinalCTA />
      </main>

      <Footer />
      <ShyFriend />
    </div>
  );
}

export function WonderloopApp() {
  return (
    <MoodProvider>
      <World />
    </MoodProvider>
  );
}
