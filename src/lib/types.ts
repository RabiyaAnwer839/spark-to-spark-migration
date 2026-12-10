export type DreamColor = 'terra' | 'sky' | 'moss' | 'sun' | 'rose';

export interface Dream {
  id: string;
  name: string;
  name_shared?: boolean;
  isPrivate?: boolean;
  message: string;
  color: DreamColor;
  created_at: string;
}

export interface KindnessNote {
  id: string;
  message: string;
  sender: string;
  created_at: string;
}

export interface CreaturePet {
  name: string;
  pets: number;
}

export const DREAM_COLORS: Record<DreamColor, { label: string; hex: string; deep: string }> = {
  terra: { label: 'clay', hex: '#DD8C5E', deep: '#A85328' },
  sky: { label: 'rain', hex: '#79B0B8', deep: '#3E6F7B' },
  moss: { label: 'fern', hex: '#84AC7C', deep: '#446D42' },
  sun: { label: 'honey', hex: '#EFB63E', deep: '#B0711B' },
  rose: { label: 'petal', hex: '#D88071', deep: '#9A4536' },
};

export const isDreamColor = (v: string): v is DreamColor =>
  ['terra', 'sky', 'moss', 'sun', 'rose'].includes(v);

export const WANDERER_NAMES = [
  'a wanderer', 'a night owl', 'a cloud collector', 'a quiet fox',
  'a tea drinker', 'a star watcher', 'a gentle giant', 'a paper boat captain',
];
