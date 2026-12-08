import { createContext, useContext, useMemo, useState, type ReactNode } from 'react';

export type Mood = 'happy' | 'curious' | 'calm' | 'dreamy' | 'tired' | 'chaotic' | 'hopeful' | 'existing';

export const MOODS: Record<Mood, { label: string; blurb: string }> = {
  happy: { label: 'Happy', blurb: 'the sun just got a little bigger for you' },
  curious: { label: 'Curious', blurb: 'somewhere, a door you never noticed just unlocked' },
  calm: { label: 'Calm', blurb: 'the world slows down to walk beside you' },
  dreamy: { label: 'Dreamy', blurb: 'the stars lean in closer to listen' },
  tired: { label: 'Tired', blurb: 'the clouds draw a warm blanket over the hills' },
  chaotic: { label: 'Chaotic', blurb: 'the creatures have been waiting for someone like you' },
  hopeful: { label: 'Hopeful', blurb: 'every sprout in the meadow stands a little taller' },
  existing: { label: 'Just existing', blurb: 'existing is a full-time job here. welcome to your office.' },
};

interface MoodContextValue {
  mood: Mood | null;
  setMood: (m: Mood | null) => void;
}

const MoodContext = createContext<MoodContextValue>({ mood: null, setMood: () => {} });

export function MoodProvider({ children }: { children: ReactNode }) {
  const [mood, setMood] = useState<Mood | null>(null);
  const value = useMemo(() => ({ mood, setMood }), [mood]);
  return <MoodContext.Provider value={value}>{children}</MoodContext.Provider>;
}

export const useMood = () => useContext(MoodContext);

/** Extra animation speed multiplier per mood (calm slows, chaotic quickens). */
export const moodTempo = (mood: Mood | null): number =>
  mood === 'calm' ? 1.8 : mood === 'chaotic' ? 0.45 : mood === 'tired' ? 1.5 : 1;

/** Sky tint classes per mood, applied to the hero backdrop. */
export const moodSky = (mood: Mood | null): string => {
  switch (mood) {
    case 'happy': return 'from-sun-100 via-cream-50 to-cream-50';
    case 'dreamy': return 'from-ink-800 via-sky-300/60 to-cream-100';
    case 'calm': return 'from-sky-100 via-sky-100 to-cream-100';
    case 'tired': return 'from-ink-50 via-cream-200 to-cream-100';
    case 'chaotic': return 'from-rose-100 via-sun-100 to-moss-100';
    case 'hopeful': return 'from-moss-100 via-cream-50 to-cream-50';
    case 'curious': return 'from-terra-100 via-cream-50 to-cream-50';
    default: return 'from-sky-100 via-cream-50 to-cream-50';
  }
};
