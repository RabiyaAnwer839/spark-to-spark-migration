/** Pure rules, deck generation, combo scoring, and progression for Memory Rush. */

export type SymbolId =
  | "sun"
  | "moon"
  | "sprout"
  | "teacup"
  | "boat"
  | "star"
  | "acorn"
  | "cloud"
  | "lantern"
  | "mushroom";

export interface MemorySymbolDef {
  id: SymbolId;
  label: string;
}

export const MEMORY_SYMBOLS: MemorySymbolDef[] = [
  { id: "sun", label: "Sun" },
  { id: "moon", label: "Moon" },
  { id: "sprout", label: "Sprout" },
  { id: "teacup", label: "Teacup" },
  { id: "boat", label: "Paper Boat" },
  { id: "star", label: "Star" },
  { id: "acorn", label: "Acorn" },
  { id: "cloud", label: "Cloud" },
  { id: "lantern", label: "Lantern" },
  { id: "mushroom", label: "Mushroom" },
];

export interface MemoryCard {
  id: string;
  symbol: SymbolId;
  label: string;
  matched: boolean;
}

export interface RoundConfig {
  pairs: number;
  cols: 4 | 5;
  peekMs: number;
  timeBonus: number;
}

export interface MemoryRushState {
  phase: "peeking" | "playing" | "done";
  round: number;
  roundsCleared: number;
  cols: 4 | 5;
  peekMs: number;
  cards: MemoryCard[];
  flippedIds: string[];
  mismatchIds: string[];
  score: number;
  combo: number;
  bestCombo: number;
  timeLeft: number;
  elapsedSeconds: number;
}

export const INITIAL_SECONDS = 45;

export function getRoundConfig(round: number): RoundConfig {
  if (round <= 1) return { pairs: 4, cols: 4, peekMs: 2100, timeBonus: INITIAL_SECONDS };
  if (round === 2) return { pairs: 6, cols: 4, peekMs: 1900, timeBonus: 18 };
  if (round === 3) return { pairs: 8, cols: 4, peekMs: 1800, timeBonus: 20 };
  const peekMs = Math.max(1100, 1700 - (round - 4) * 150);
  return { pairs: 10, cols: 5, peekMs, timeBonus: 22 };
}

export function shuffleWithRng<T>(items: T[], rng: () => number = Math.random): T[] {
  const arr = [...items];
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(rng() * (i + 1));
    const tmp = arr[i]!;
    arr[i] = arr[j]!;
    arr[j] = tmp;
  }
  return arr;
}

export function buildDeck(
  pairs: number,
  round: number,
  rng: () => number = Math.random,
): MemoryCard[] {
  const chosen = shuffleWithRng(MEMORY_SYMBOLS, rng).slice(0, pairs);
  const doubled = chosen.flatMap((sym, idx) => [
    { id: `r${round}-${sym.id}-a-${idx}`, symbol: sym.id, label: sym.label, matched: false },
    { id: `r${round}-${sym.id}-b-${idx}`, symbol: sym.id, label: sym.label, matched: false },
  ]);
  return shuffleWithRng(doubled, rng);
}

export function startMemoryRush(rng: () => number = Math.random): MemoryRushState {
  const cfg = getRoundConfig(1);
  return {
    phase: "peeking",
    round: 1,
    roundsCleared: 0,
    cols: cfg.cols,
    peekMs: cfg.peekMs,
    cards: buildDeck(cfg.pairs, 1, rng),
    flippedIds: [],
    mismatchIds: [],
    score: 0,
    combo: 0,
    bestCombo: 0,
    timeLeft: INITIAL_SECONDS,
    elapsedSeconds: 0,
  };
}

export function endPeek(state: MemoryRushState): MemoryRushState {
  if (state.phase !== "peeking") return state;
  return { ...state, phase: "playing" };
}

export function clearMismatch(state: MemoryRushState): MemoryRushState {
  if (state.mismatchIds.length === 0) return state;
  return { ...state, flippedIds: [], mismatchIds: [] };
}

export function flipMemoryCard(
  state: MemoryRushState,
  cardId: string,
  rng: () => number = Math.random,
): MemoryRushState {
  if (state.phase !== "playing") return state;

  const target = state.cards.find((c) => c.id === cardId);
  if (!target || target.matched) return state;

  // If a mismatch pair is currently lingering, snap it shut and open the newly clicked card
  const baseFlipped = state.mismatchIds.length > 0 ? [] : state.flippedIds;
  if (baseFlipped.includes(cardId)) return state;

  if (baseFlipped.length === 0) {
    return {
      ...state,
      flippedIds: [cardId],
      mismatchIds: [],
    };
  }

  const firstId = baseFlipped[0]!;
  const firstCard = state.cards.find((c) => c.id === firstId);
  if (!firstCard) {
    return { ...state, flippedIds: [cardId], mismatchIds: [] };
  }

  if (firstCard.symbol === target.symbol) {
    const nextCombo = state.combo + 1;
    const nextBestCombo = Math.max(state.bestCombo, nextCombo);
    const matchPoints = 100 + (nextCombo - 1) * 50;
    const nextCards = state.cards.map((c) =>
      c.id === firstId || c.id === cardId ? { ...c, matched: true } : c,
    );
    const boardCleared = nextCards.every((c) => c.matched);

    if (boardCleared) {
      const nextRound = state.round + 1;
      const nextCfg = getRoundConfig(nextRound);
      const clearBonus = 200 + state.round * 50;
      return {
        ...state,
        phase: "peeking",
        round: nextRound,
        roundsCleared: state.roundsCleared + 1,
        cols: nextCfg.cols,
        peekMs: nextCfg.peekMs,
        cards: buildDeck(nextCfg.pairs, nextRound, rng),
        flippedIds: [],
        mismatchIds: [],
        score: state.score + matchPoints + clearBonus,
        combo: nextCombo,
        bestCombo: nextBestCombo,
        timeLeft: state.timeLeft + nextCfg.timeBonus,
      };
    }

    return {
      ...state,
      cards: nextCards,
      flippedIds: [],
      mismatchIds: [],
      score: state.score + matchPoints,
      combo: nextCombo,
      bestCombo: nextBestCombo,
    };
  }

  // Mismatch resets consecutive combo
  return {
    ...state,
    flippedIds: [firstId, cardId],
    mismatchIds: [firstId, cardId],
    combo: 0,
  };
}

export function tickMemorySecond(state: MemoryRushState): MemoryRushState {
  if (state.phase !== "playing") return state;
  const nextTime = Math.max(0, state.timeLeft - 1);
  const nextElapsed = state.elapsedSeconds + 1;
  if (nextTime === 0) {
    return {
      ...state,
      phase: "done",
      timeLeft: 0,
      elapsedSeconds: nextElapsed,
      flippedIds: [],
      mismatchIds: [],
    };
  }
  return {
    ...state,
    timeLeft: nextTime,
    elapsedSeconds: nextElapsed,
  };
}
