import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, Flame, RotateCcw, Timer, Trophy } from "lucide-react";
import { readLocal, writeLocal } from "@/lib/local-store";
import {
  clearMismatch,
  endPeek,
  flipMemoryCard,
  startMemoryRush,
  tickMemorySecond,
  type MemoryRushState,
  type SymbolId,
} from "@/lib/memory-rush";

const BEST_SCORE_KEY = "wonderloop:best-memory-rush";

interface MemoryRushGameProps {
  reduced: boolean;
  onExit: () => void;
  onBestChange?: (best: number) => void;
}

function SymbolArt({ symbol }: { symbol: SymbolId }) {
  switch (symbol) {
    case "sun":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <circle cx="24" cy="24" r="10" fill="#F5D06F" stroke="#4E483C" strokeWidth="2.4" />
          {[0, 45, 90, 135, 180, 225, 270, 315].map((deg) => (
            <line
              key={deg}
              x1="24"
              y1="6"
              x2="24"
              y2="10"
              stroke="#B0711B"
              strokeWidth="2.4"
              strokeLinecap="round"
              transform={`rotate(${deg} 24 24)`}
            />
          ))}
        </svg>
      );
    case "moon":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M29 10 Q14 12 14 26 Q14 38 28 38 Q36 38 39 32 Q27 33 25 22 Q24 14 29 10Z"
            fill="#AACFD4"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="33" cy="16" r="2.5" fill="#F5D06F" />
        </svg>
      );
    case "sprout":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path d="M24 40 V20" stroke="#446D42" strokeWidth="3" strokeLinecap="round" />
          <path
            d="M24 23 C12 21 10 11 18 9 C25 8 26 16 24 23Z"
            fill="#84AC7C"
            stroke="#4E483C"
            strokeWidth="2"
          />
          <path
            d="M24 27 C36 25 38 15 30 13 C23 12 22 20 24 27Z"
            fill="#5E8C58"
            stroke="#4E483C"
            strokeWidth="2"
          />
        </svg>
      );
    case "teacup":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M10 20 H34 L31 35 Q22 41 13 35 Z"
            fill="#F2CFC6"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M34 22 Q42 24 34 31"
            fill="none"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinecap="round"
          />
          <path
            d="M18 14 Q20 10 18 7 M25 14 Q27 10 25 7"
            fill="none"
            stroke="#8A8273"
            strokeWidth="2.2"
            strokeLinecap="round"
          />
        </svg>
      );
    case "boat":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M9 27 H39 L33 38 H15 Z"
            fill="#FDFAF4"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path
            d="M24 10 L35 25 H24 Z"
            fill="#E7A99C"
            stroke="#4E483C"
            strokeWidth="2.2"
            strokeLinejoin="round"
          />
          <line x1="24" y1="9" x2="24" y2="27" stroke="#4E483C" strokeWidth="2.2" />
        </svg>
      );
    case "star":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M24 7 L28.5 18 L40 19.2 L31.2 27 L33.8 38.5 L24 32.4 L14.2 38.5 L16.8 27 L8 19.2 L19.5 18 Z"
            fill="#F5D06F"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "acorn":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M15 22 Q15 37 24 40 Q33 37 33 22 Z"
            fill="#E3D2B2"
            stroke="#4E483C"
            strokeWidth="2.4"
          />
          <path
            d="M12 22 Q24 11 36 22 Z"
            fill="#C96F42"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <path d="M24 14 V9" stroke="#4E483C" strokeWidth="2.6" strokeLinecap="round" />
        </svg>
      );
    case "cloud":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path
            d="M14 34 H35 Q40 34 40 28 Q40 23 35 22 Q34 14 25 14 Q17 14 15 21 Q9 21 9 28 Q9 34 14 34 Z"
            fill="#D2E6E8"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
        </svg>
      );
    case "lantern":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <path d="M24 6 V14" stroke="#4E483C" strokeWidth="2.4" strokeLinecap="round" />
          <rect
            x="14"
            y="14"
            width="20"
            height="24"
            rx="8"
            fill="#FAE5A8"
            stroke="#4E483C"
            strokeWidth="2.4"
          />
          <path
            d="M19 24 Q24 29 29 24"
            stroke="#B0711B"
            strokeWidth="2.2"
            fill="none"
            strokeLinecap="round"
          />
        </svg>
      );
    case "mushroom":
      return (
        <svg viewBox="0 0 48 48" className="w-9 h-9 sm:w-11 sm:h-11" aria-hidden="true">
          <rect
            x="19"
            y="24"
            width="10"
            height="15"
            rx="3"
            fill="#FDFAF4"
            stroke="#4E483C"
            strokeWidth="2.4"
          />
          <path
            d="M10 25 Q10 10 24 10 Q38 10 38 25 Z"
            fill="#D88071"
            stroke="#4E483C"
            strokeWidth="2.4"
            strokeLinejoin="round"
          />
          <circle cx="19" cy="18" r="2.2" fill="#FDFAF4" />
          <circle cx="28" cy="17" r="2.6" fill="#FDFAF4" />
        </svg>
      );
  }
}

export function MemoryRushGame({ reduced, onExit, onBestChange }: MemoryRushGameProps) {
  const [state, setState] = useState<MemoryRushState>(() => startMemoryRush());
  const [runId, setRunId] = useState(0);
  const [bestScore, setBestScore] = useState(0);
  const [newBest, setNewBest] = useState(false);
  const bestScoreRef = useRef(0);
  const mismatchTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = readLocal<number>(BEST_SCORE_KEY);
    if (typeof saved === "number" && saved > 0) {
      bestScoreRef.current = saved;
      setBestScore(saved);
    }
    return () => {
      if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    };
  }, []);

  useEffect(() => {
    if (state.score > bestScoreRef.current) {
      bestScoreRef.current = state.score;
      setBestScore(state.score);
      setNewBest(true);
      writeLocal(BEST_SCORE_KEY, state.score);
      onBestChange?.(state.score);
    }
  }, [state.score, onBestChange]);

  // Brief reveal at start of every round before flipping face-down
  useEffect(() => {
    if (state.phase !== "peeking") return undefined;
    const t = setTimeout(() => {
      setState((s) => endPeek(s));
    }, state.peekMs);
    return () => clearTimeout(t);
  }, [state.phase, state.round, state.peekMs, runId]);

  // Countdown clock during active play
  useEffect(() => {
    if (state.phase !== "playing") return undefined;
    const t = setInterval(() => {
      setState((s) => tickMemorySecond(s));
    }, 1000);
    return () => clearInterval(t);
  }, [state.phase]);

  // Auto-flip mismatched pair back down after a short beat
  useEffect(() => {
    if (state.mismatchIds.length !== 2) return undefined;
    if (mismatchTimerRef.current) clearTimeout(mismatchTimerRef.current);
    mismatchTimerRef.current = setTimeout(
      () => {
        mismatchTimerRef.current = null;
        setState((s) => clearMismatch(s));
      },
      reduced ? 380 : 550,
    );
    return () => {
      if (mismatchTimerRef.current) {
        clearTimeout(mismatchTimerRef.current);
        mismatchTimerRef.current = null;
      }
    };
  }, [state.mismatchIds, reduced]);

  const handleCardClick = (cardId: string) => {
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setState((s) => flipMemoryCard(s, cardId));
  };

  const replay = useCallback(() => {
    if (mismatchTimerRef.current) {
      clearTimeout(mismatchTimerRef.current);
      mismatchTimerRef.current = null;
    }
    setNewBest(false);
    setRunId((n) => n + 1);
    setState(startMemoryRush());
  }, []);

  const gridColsClass = state.cols === 5 ? "grid-cols-4 sm:grid-cols-5" : "grid-cols-4";

  return (
    <div className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-4 sm:p-6 shadow-chunk">
      {/* Top HUD */}
      <div className="flex flex-wrap items-center justify-between gap-3 mb-4">
        <div className="flex items-center gap-2.5">
          <button
            type="button"
            onClick={onExit}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 px-3.5 py-1.5 text-sm font-bold text-ink-700 transition-colors"
          >
            <ArrowLeft className="w-4 h-4" />
            All games
          </button>
          <div>
            <h3 className="font-doodle font-bold text-2xl sm:text-3xl text-ink-900 leading-none">
              Memory Rush
            </h3>
            <p className="text-xs font-bold text-ink-500" data-testid="memory-round">
              Round {state.round} · {state.cards.length / 2} pairs
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm font-bold text-ink-700"
          aria-live="polite"
        >
          <span
            className={`inline-flex items-center gap-1 ${state.timeLeft <= 10 && state.phase === "playing" ? "text-rose-600" : ""}`}
            data-testid="memory-timer"
          >
            <Timer className="w-4 h-4 text-sky-600" aria-hidden="true" />
            {state.timeLeft}s
          </span>
          {state.combo >= 2 && (
            <span
              className="inline-flex items-center gap-1 text-terra-600"
              data-testid="memory-combo"
            >
              <Flame className="w-4 h-4" aria-hidden="true" />
              {state.combo}x combo
            </span>
          )}
          <span data-testid="memory-score">Score: {state.score}</span>
          <span className="inline-flex items-center gap-1 text-terra-600" data-testid="memory-best">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            Best: {bestScore}
          </span>
        </div>
      </div>

      {/* Phase banner */}
      <p className="text-center font-doodle text-xl text-ink-600 mb-4 min-h-7" role="status">
        {state.phase === "peeking" && "Memorize the symbols before they flip face-down…"}
        {state.phase === "playing" &&
          (state.combo >= 2
            ? `${state.combo} matches in a row — keep the streak going!`
            : "Match every pair to advance to the next grid.")}
        {state.phase === "done" && "Time's up!"}
      </p>

      {/* Card Grid or End Screen */}
      {state.phase !== "done" ? (
        <div
          className={`grid ${gridColsClass} gap-2.5 sm:gap-3.5 max-w-xl mx-auto`}
          role="group"
          aria-label="Memory cards"
        >
          {state.cards.map((card, idx) => {
            const revealed =
              state.phase === "peeking" || card.matched || state.flippedIds.includes(card.id);
            const mismatched = state.mismatchIds.includes(card.id);

            return (
              <button
                key={card.id}
                type="button"
                disabled={state.phase !== "playing" || card.matched}
                onClick={() => handleCardClick(card.id)}
                aria-pressed={revealed}
                aria-label={
                  revealed
                    ? `${card.label}${card.matched ? " (matched)" : ""}`
                    : `Hidden card ${idx + 1}`
                }
                className={`relative h-20 sm:h-24 rounded-2xl border-2 flex flex-col items-center justify-center p-1.5 select-none touch-manipulation transition-transform ${
                  reduced ? "" : "duration-200 hover:-translate-y-0.5 active:translate-y-0"
                } ${
                  card.matched
                    ? "bg-moss-100 border-moss-400/70 opacity-85 cursor-default"
                    : mismatched
                      ? "bg-rose-100 border-rose-500"
                      : revealed
                        ? "bg-cream-50 border-ink-800/30 shadow-chunk"
                        : "bg-terra-400 border-ink-800/20 shadow-chunk cursor-pointer hover:bg-terra-500"
                }`}
              >
                {revealed ? (
                  <div
                    className={`flex flex-col items-center gap-0.5 ${reduced ? "" : "anim-pop-in"}`}
                  >
                    <SymbolArt symbol={card.symbol} />
                    <span className="font-doodle text-sm text-ink-700 leading-none">
                      {card.label}
                    </span>
                  </div>
                ) : (
                  <div
                    className="w-full h-full rounded-xl border-2 border-dashed border-cream-100/70 flex items-center justify-center"
                    aria-hidden="true"
                  >
                    <span className="w-2.5 h-2.5 rounded-full bg-cream-100/80" />
                  </div>
                )}
              </button>
            );
          })}
        </div>
      ) : (
        <div
          role="status"
          className={`max-w-md mx-auto rounded-3xl border-2 border-ink-800/15 bg-cream-50 px-6 py-7 text-center shadow-chunk-lg ${
            reduced ? "" : "anim-pop-in"
          }`}
        >
          <p className="font-doodle text-xl text-terra-600">
            {newBest ? "new arcade record!" : "clock ran out!"}
          </p>
          <h4
            className="font-display font-semibold text-4xl text-ink-900 mt-1"
            data-testid="memory-final-score"
          >
            {state.score} pts
          </h4>
          <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-cream-100 p-3 text-sm">
            <div>
              <dt className="text-xs font-bold text-ink-500">Time</dt>
              <dd className="font-bold text-ink-900" data-testid="memory-final-time">
                {state.elapsedSeconds}s
              </dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-ink-500">Rounds</dt>
              <dd className="font-bold text-ink-900">{state.roundsCleared}</dd>
            </div>
            <div>
              <dt className="text-xs font-bold text-ink-500">Best Score</dt>
              <dd className="font-bold text-terra-600" data-testid="memory-final-best">
                {bestScore}
              </dd>
            </div>
          </dl>
          {state.bestCombo >= 2 && (
            <p className="mt-3 font-doodle text-lg text-moss-600">
              longest streak: {state.bestCombo} matches in a row
            </p>
          )}
          <div className="mt-5 flex flex-wrap justify-center gap-3">
            <button
              type="button"
              onClick={replay}
              className="inline-flex items-center gap-2 rounded-full bg-terra-500 hover:bg-terra-600 px-6 py-2.5 font-doodle text-2xl font-bold text-cream-50 shadow-chunk"
            >
              <RotateCcw className="w-4 h-4" />
              Play again
            </button>
            <button
              type="button"
              onClick={onExit}
              className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink-800/15 bg-cream-100 hover:bg-cream-200 px-4 py-2 text-sm font-bold text-ink-700"
            >
              All games
            </button>
          </div>
        </div>
      )}

      {/* Footer control */}
      {state.phase !== "done" && (
        <div className="mt-5 flex justify-end">
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 px-3.5 py-1.5 text-xs font-bold text-ink-600"
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Restart
          </button>
        </div>
      )}
    </div>
  );
}
