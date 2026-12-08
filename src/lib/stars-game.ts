/** Pure rules for the Catch the Stars mini-game (kept separate so they can be tested). */

export const ROUND_SECONDS = 20;
export const MAX_STARS = 5;
export const STAR_LIFETIME_MS = 1800;

export interface Star {
  id: number;
  /** position inside the play area, in percent (kept away from the edges) */
  x: number;
  y: number;
  bornAt: number;
}

export interface GameState {
  phase: 'idle' | 'playing' | 'done';
  score: number;
  timeLeft: number;
  stars: Star[];
  nextId: number;
}

export const initialGame = (): GameState => ({
  phase: 'idle',
  score: 0,
  timeLeft: ROUND_SECONDS,
  stars: [],
  nextId: 1,
});

export const startGame = (): GameState => ({ ...initialGame(), phase: 'playing' });

/** Collecting a live star removes it and adds exactly one point. */
export function collectStar(state: GameState, id: number): GameState {
  if (state.phase !== 'playing') return state;
  if (!state.stars.some((s) => s.id === id)) return state;
  return { ...state, score: state.score + 1, stars: state.stars.filter((s) => s.id !== id) };
}

/** One second passes; at zero the round ends and the board clears. */
export function tickSecond(state: GameState): GameState {
  if (state.phase !== 'playing') return state;
  const timeLeft = Math.max(0, state.timeLeft - 1);
  if (timeLeft === 0) return { ...state, timeLeft, phase: 'done', stars: [] };
  return { ...state, timeLeft };
}

/** Drops expired stars and adds a new one when there is room. */
export function spawnStar(state: GameState, now: number, rand: () => number = Math.random): GameState {
  if (state.phase !== 'playing') return state;
  const alive = state.stars.filter((s) => now - s.bornAt < STAR_LIFETIME_MS);
  if (alive.length >= MAX_STARS) return { ...state, stars: alive };
  const star: Star = { id: state.nextId, x: 8 + rand() * 84, y: 10 + rand() * 78, bornAt: now };
  return { ...state, stars: [...alive, star], nextId: state.nextId + 1 };
}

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
