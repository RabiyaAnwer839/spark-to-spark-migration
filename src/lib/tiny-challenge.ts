export const TINY_CHALLENGES = [
  'compliment someone today. make it specific.',
  'draw something in 60 seconds. no erasing allowed.',
  'write down one good thing about today.',
  'send someone a kind message, out of nowhere.',
  'try something you have never tried before, even a tiny thing.',
  'drink a glass of water slowly, like it is a fancy tea.',
  'notice three different sounds around you right now.',
];

/** Same challenge all day; a new one each day. */
export function challengeForDay(day: string): string {
  let h = 0;
  for (const ch of day) h = (h * 31 + ch.charCodeAt(0)) >>> 0;
  return TINY_CHALLENGES[h % TINY_CHALLENGES.length] ?? TINY_CHALLENGES[0] ?? '';
}

export const todayKey = (d = new Date()) =>
  `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
