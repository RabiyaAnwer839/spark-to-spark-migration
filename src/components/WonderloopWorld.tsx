import { useState } from 'react';
import { queryOptions, useSuspenseQuery } from '@tanstack/react-query';
import { supabase } from '@/integrations/supabase/client';
import { isDreamColor } from '@/lib/types';
import type { Dream, KindnessNote, CreaturePet } from '@/lib/types';
import { MoodProvider } from '@/lib/mood';
import { Header } from '@/components/Header';
import { Hero } from '@/components/Hero';
import { MoodSelector } from '@/components/MoodSelector';
import { SurpriseMachine } from '@/components/SurpriseMachine';
import { DiscoverMap } from '@/components/DiscoverMap';
import { GamesCorner } from '@/components/GamesCorner';
import { CreativeStudio } from '@/components/studio/CreativeStudio';
import { DreamJar } from '@/components/DreamJar';
import { CreatureMeadow } from '@/components/CreatureMeadow';
import { KindnessWall } from '@/components/KindnessWall';
import { QuietCorner } from '@/components/QuietCorner';
import { FinalCTA } from '@/components/FinalCTA';
import { Footer } from '@/components/Footer';
import { ShyFriend } from '@/components/ShyFriend';
import { Sparkle } from '@/components/Creatures';

export const worldQuery = queryOptions({
  queryKey: ['wonderloop-world'],
  queryFn: async () => {
    const [dreamsRes, notesRes, petsRes] = await Promise.all([
      supabase.from('dreams').select('*').order('created_at', { ascending: false }).limit(60),
      supabase.from('kindness_notes').select('*').order('created_at', { ascending: false }).limit(24),
      supabase.from('creature_pets').select('*'),
    ]);
    const dreams = (dreamsRes.data ?? []).map((d): Dream => ({
      ...d,
      color: isDreamColor(d.color) ? d.color : 'terra',
    }));
    const notes: KindnessNote[] = notesRes.data ?? [];
    const pets: Record<string, number> = Object.fromEntries(
      ((petsRes.data ?? []) as CreaturePet[]).map((p) => [p.name, p.pets]),
    );
    return { dreams, notes, pets };
  },
});

function World() {
  const { data: state } = useSuspenseQuery(worldQuery);
  const [highContrast, setHighContrast] = useState(false);
  const [reduced, setReduced] = useState(false);
  const [openSignal, setOpenSignal] = useState(0);


  const toggleContrast = () => {
    setHighContrast((v) => {
      document.documentElement.classList.toggle('hc', !v);
      return !v;
    });
  };
  const toggleReduced = () => {
    setReduced((v) => {
      document.documentElement.classList.toggle('reduced', !v);
      return !v;
    });
  };

  const makeSomething = () => setOpenSignal((n) => n + 1);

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
        <Hero onSurprise={makeSomething} />
        <MoodSelector />
        <SurpriseMachine dreams={state.dreams} openSignal={openSignal} />
        <DiscoverMap />
        <GamesCorner />
        <CreativeStudio />
        <DreamJar dreams={state.dreams} />
        <CreatureMeadow initialPets={state.pets} />
        <KindnessWall notes={state.notes} />
        <QuietCorner />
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
