import { useCallback, useEffect, useRef, useState } from 'react';
import { ArrowLeft, ChevronLeft, ChevronRight, Crosshair, RotateCcw, Trophy } from 'lucide-react';
import { readLocal, writeLocal } from '@/lib/local-store';
import {
  ARENA_H,
  ARENA_PAD,
  ARENA_W,
  BALL_R,
  RICOCHET_LEVELS,
  computeAimPreview,
  createLevelState,
  fireShot,
  resolveBoxRect,
  stepRicochet,
  type RicochetRunState,
} from '@/lib/ricochet';

const BEST_SCORE_KEY = 'wonderloop:best-ricochet';
const DEFAULT_ANGLE = -Math.PI / 4;

interface RicochetGameProps {
  reduced: boolean;
  onExit: () => void;
  onBestChange?: (best: number) => void;
}

function drawArena(
  ctx: CanvasRenderingContext2D,
  state: RicochetRunState,
  angle: number,
  reduced: boolean,
  isAimingPointer: boolean,
) {
  const level = RICOCHET_LEVELS[state.levelIndex] ?? RICOCHET_LEVELS[0]!;

  // Parchment board background
  ctx.fillStyle = '#FDFAF4';
  ctx.fillRect(0, 0, ARENA_W, ARENA_H);

  // Faint graph dots for hand-drafted feel
  ctx.fillStyle = 'rgba(78, 72, 60, 0.08)';
  for (let gx = 40; gx < ARENA_W - 20; gx += 40) {
    for (let gy = 40; gy < ARENA_H - 20; gy += 40) {
      ctx.beginPath();
      ctx.arc(gx, gy, 1.4, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Wooden outer border frame
  ctx.strokeStyle = '#C96F42';
  ctx.lineWidth = ARENA_PAD;
  ctx.strokeRect(ARENA_PAD / 2, ARENA_PAD / 2, ARENA_W - ARENA_PAD, ARENA_H - ARENA_PAD);

  ctx.strokeStyle = '#4E483C';
  ctx.lineWidth = 2.5;
  ctx.strokeRect(ARENA_PAD, ARENA_PAD, ARENA_W - ARENA_PAD * 2, ARENA_H - ARENA_PAD * 2);

  // Obstacles
  for (const obs of level.obstacles) {
    if (obs.kind === 'box') {
      const r = resolveBoxRect(obs, state.time);
      ctx.fillStyle = obs.move ? '#E8AE88' : '#E3D2B2';
      ctx.strokeStyle = '#4E483C';
      ctx.lineWidth = 2.5;
      ctx.beginPath();
      ctx.roundRect(r.x, r.y, r.w, r.h, 6);
      ctx.fill();
      ctx.stroke();

      // Subtle wood grain line
      ctx.strokeStyle = 'rgba(78, 72, 60, 0.25)';
      ctx.lineWidth = 1.5;
      ctx.beginPath();
      if (r.w >= r.h) {
        ctx.moveTo(r.x + 8, r.y + r.h / 2);
        ctx.lineTo(r.x + r.w - 8, r.y + r.h / 2);
      } else {
        ctx.moveTo(r.x + r.w / 2, r.y + 8);
        ctx.lineTo(r.x + r.w / 2, r.y + r.h - 8);
      }
      ctx.stroke();
    } else {
      ctx.save();
      ctx.lineCap = 'round';
      ctx.strokeStyle = '#4E483C';
      ctx.lineWidth = obs.thickness + 4;
      ctx.beginPath();
      ctx.moveTo(obs.x1, obs.y1);
      ctx.lineTo(obs.x2, obs.y2);
      ctx.stroke();

      ctx.strokeStyle = '#84AC7C';
      ctx.lineWidth = obs.thickness;
      ctx.beginPath();
      ctx.moveTo(obs.x1, obs.y1);
      ctx.lineTo(obs.x2, obs.y2);
      ctx.stroke();

      // End pegs
      ctx.fillStyle = '#FAE5A8';
      ctx.strokeStyle = '#4E483C';
      ctx.lineWidth = 2;
      for (const [px, py] of [
        [obs.x1, obs.y1],
        [obs.x2, obs.y2],
      ] as const) {
        ctx.beginPath();
        ctx.arc(px, py, 4.5, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Targets
  for (const target of state.targets) {
    if (target.hit) {
      ctx.save();
      ctx.strokeStyle = 'rgba(132, 172, 124, 0.45)';
      ctx.lineWidth = 2;
      ctx.setLineDash([4, 4]);
      ctx.beginPath();
      ctx.arc(target.x, target.y, target.r * 0.75, 0, Math.PI * 2);
      ctx.stroke();
      ctx.restore();
      continue;
    }

    // Bullseye rings
    ctx.fillStyle = '#D88071';
    ctx.strokeStyle = '#4E483C';
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    ctx.fillStyle = '#FDFAF4';
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r * 0.62, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#C96F42';
    ctx.beginPath();
    ctx.arc(target.x, target.y, target.r * 0.28, 0, Math.PI * 2);
    ctx.fill();
  }

  // Aim sightline (initial ray + first bounce preview)
  if (state.phase === 'aiming') {
    const preview = computeAimPreview(state.levelIndex, angle, state.time);
    if (preview.length >= 2) {
      ctx.save();
      ctx.strokeStyle = isAimingPointer ? '#C96F42' : 'rgba(78, 72, 60, 0.55)';
      ctx.lineWidth = 2.5;
      ctx.setLineDash([6, 6]);
      ctx.beginPath();
      ctx.moveTo(preview[0]!.x, preview[0]!.y);
      for (let i = 1; i < preview.length; i++) {
        ctx.lineTo(preview[i]!.x, preview[i]!.y);
      }
      ctx.stroke();

      // Small bounce dot at the first bank point
      if (preview.length >= 3) {
        ctx.setLineDash([]);
        ctx.fillStyle = '#EFB63E';
        ctx.strokeStyle = '#4E483C';
        ctx.lineWidth = 1.5;
        ctx.beginPath();
        ctx.arc(preview[1]!.x, preview[1]!.y, 4, 0, Math.PI * 2);
        ctx.fill();
        ctx.stroke();
      }
      ctx.restore();
    }
  }

  // Ball trail
  if (!reduced && state.ball.trail.length > 1) {
    for (let i = 0; i < state.ball.trail.length; i++) {
      const p = state.ball.trail[i]!;
      const alpha = ((i + 1) / state.ball.trail.length) * 0.35;
      ctx.fillStyle = `rgba(201, 111, 66, ${alpha.toFixed(2)})`;
      ctx.beginPath();
      ctx.arc(p.x, p.y, 3.2, 0, Math.PI * 2);
      ctx.fill();
    }
  }

  // Launcher turret
  const lx = level.launcher.x;
  const ly = level.launcher.y;
  ctx.save();
  ctx.translate(lx, ly);
  ctx.rotate(angle);
  ctx.fillStyle = '#4E483C';
  ctx.beginPath();
  ctx.roundRect(0, -6, 26, 12, 5);
  ctx.fill();
  ctx.restore();

  ctx.fillStyle = '#FAE5A8';
  ctx.strokeStyle = '#4E483C';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(lx, ly, 16, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Projectile ball
  const bx = state.ball.active ? state.ball.x : lx;
  const by = state.ball.active ? state.ball.y : ly;
  ctx.fillStyle = '#2E2A22';
  ctx.strokeStyle = '#EFB63E';
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.arc(bx, by, BALL_R, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();
}

export function RicochetGame({ reduced, onExit, onBestChange }: RicochetGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<RicochetRunState>(() => createLevelState(0, 0));
  const [angle, setAngle] = useState<number>(DEFAULT_ANGLE);
  const [bestScore, setBestScore] = useState<number>(0);
  const [newBest, setNewBest] = useState(false);

  const stateRef = useRef(state);
  const angleRef = useRef(angle);
  const reducedRef = useRef(reduced);
  const draggingRef = useRef(false);

  stateRef.current = state;
  angleRef.current = angle;
  reducedRef.current = reduced;

  useEffect(() => {
    const saved = readLocal<number>(BEST_SCORE_KEY);
    if (typeof saved === 'number' && saved > 0) setBestScore(saved);
  }, []);

  const recordBest = useCallback(
    (score: number) => {
      setBestScore((prev) => {
        if (score > prev) {
          writeLocal(BEST_SCORE_KEY, score);
          onBestChange?.(score);
          setNewBest(true);
          return score;
        }
        return prev;
      });
    },
    [onBestChange],
  );

  // Main physics + render loop
  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const prev = stateRef.current;
      const level = RICOCHET_LEVELS[prev.levelIndex] ?? RICOCHET_LEVELS[0]!;
      const hasMoving = level.obstacles.some((o) => o.kind === 'box' && Boolean(o.move));

      if (prev.phase === 'flying' || (prev.phase === 'aiming' && hasMoving)) {
        const next = stepRicochet(prev, dt);
        if (
          next.phase !== prev.phase ||
          next.score !== prev.score ||
          next.shotsLeft !== prev.shotsLeft ||
          next.targets.some((t, idx) => t.hit !== prev.targets[idx]?.hit)
        ) {
          stateRef.current = next;
          setState(next);
          if (next.phase === 'level-clear' || next.phase === 'won') {
            recordBest(next.score);
          }
        } else {
          stateRef.current = next;
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext('2d');
      if (ctx) {
        drawArena(ctx, stateRef.current, angleRef.current, reducedRef.current, draggingRef.current);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, [recordBest]);

  const shoot = useCallback((shotAngle?: number) => {
    const current = stateRef.current;
    if (current.phase !== 'aiming' || current.shotsLeft <= 0) return;
    const next = fireShot(current, shotAngle ?? angleRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const nextLevel = useCallback(() => {
    const nextIdx = Math.min(RICOCHET_LEVELS.length - 1, stateRef.current.levelIndex + 1);
    const next = createLevelState(nextIdx, stateRef.current.score);
    stateRef.current = next;
    setState(next);
    setAngle(DEFAULT_ANGLE);
  }, []);

  const retryLevel = useCallback(() => {
    const baseScore = Math.max(0, stateRef.current.score - stateRef.current.levelScore);
    const next = createLevelState(stateRef.current.levelIndex, baseScore);
    stateRef.current = next;
    setState(next);
  }, []);

  const restartRun = useCallback(() => {
    setNewBest(false);
    const next = createLevelState(0, 0);
    stateRef.current = next;
    setState(next);
    setAngle(DEFAULT_ANGLE);
  }, []);

  const toArenaCoords = (e: React.PointerEvent<HTMLCanvasElement>): { x: number; y: number } => {
    const rect = e.currentTarget.getBoundingClientRect();
    return {
      x: ((e.clientX - rect.left) / rect.width) * ARENA_W,
      y: ((e.clientY - rect.top) / rect.height) * ARENA_H,
    };
  };

  const level = RICOCHET_LEVELS[state.levelIndex] ?? RICOCHET_LEVELS[0]!;
  const targetsLeft = state.targets.filter((t) => !t.hit).length;
  const angleDeg = Math.round((angle * 180) / Math.PI);

  const onPointerDown = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== 'aiming') return;
    e.preventDefault();
    e.currentTarget.setPointerCapture?.(e.pointerId);
    draggingRef.current = true;
    const pt = toArenaCoords(e);
    const dx = pt.x - level.launcher.x;
    const dy = pt.y - level.launcher.y;
    if (Math.hypot(dx, dy) > 8) {
      const nextAngle = Math.atan2(dy, dx);
      angleRef.current = nextAngle;
      setAngle(nextAngle);
    }
  };

  const onPointerMove = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (stateRef.current.phase !== 'aiming') return;
    if (!draggingRef.current && e.pointerType !== 'mouse') return;
    const pt = toArenaCoords(e);
    const dx = pt.x - level.launcher.x;
    const dy = pt.y - level.launcher.y;
    if (Math.hypot(dx, dy) > 8) {
      const nextAngle = Math.atan2(dy, dx);
      angleRef.current = nextAngle;
      setAngle(nextAngle);
    }
  };

  const onPointerUp = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!draggingRef.current) return;
    draggingRef.current = false;
    if (stateRef.current.phase !== 'aiming') return;
    const pt = toArenaCoords(e);
    const dx = pt.x - level.launcher.x;
    const dy = pt.y - level.launcher.y;
    const dist = Math.hypot(dx, dy);
    if (dist < 22) return; // Sliding back onto launcher cancels the shot
    const finalAngle = Math.atan2(dy, dx);
    angleRef.current = finalAngle;
    setAngle(finalAngle);
    shoot(finalAngle);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLDivElement>) => {
    if (e.key === 'ArrowLeft' || e.key === 'a' || e.key === 'A') {
      e.preventDefault();
      setAngle((a) => a - 0.06);
    } else if (e.key === 'ArrowRight' || e.key === 'd' || e.key === 'D') {
      e.preventDefault();
      setAngle((a) => a + 0.06);
    } else if (e.key === ' ' || e.key === 'Enter') {
      if (e.target instanceof HTMLButtonElement || e.target instanceof HTMLAnchorElement) {
        return;
      }
      if (stateRef.current.phase === 'aiming') {
        e.preventDefault();
        shoot();
      } else if (stateRef.current.phase === 'level-clear') {
        e.preventDefault();
        nextLevel();
      }
    }
  };

  return (
    <div
      className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-4 sm:p-6 shadow-chunk"
      onKeyDown={onKeyDown}
    >
      {/* Top bar */}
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
              Ricochet
            </h3>
            <p className="text-xs font-bold text-ink-500">
              Level {level.number} of {RICOCHET_LEVELS.length} · {level.name}
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm font-bold text-ink-700"
          aria-live="polite"
        >
          <span data-testid="ricochet-shots">Shots: {state.shotsLeft}</span>
          <span data-testid="ricochet-targets">Targets: {targetsLeft}</span>
          <span data-testid="ricochet-score">Score: {state.score}</span>
          <span className="inline-flex items-center gap-1 text-terra-600" data-testid="ricochet-best">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            Best: {bestScore}
          </span>
        </div>
      </div>

      {/* Playfield */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-ink-800/15 bg-cream-50">
        <canvas
          ref={canvasRef}
          width={ARENA_W}
          height={ARENA_H}
          tabIndex={0}
          aria-label={`Ricochet arena, level ${level.number}: ${level.name}. Aim with mouse, touch, or arrow keys, then fire.`}
          onPointerDown={onPointerDown}
          onPointerMove={onPointerMove}
          onPointerUp={onPointerUp}
          onPointerCancel={() => {
            draggingRef.current = false;
          }}
          className="block w-full aspect-[640/420] cursor-crosshair touch-none select-none focus:outline-hidden"
        />

        {(state.phase === 'level-clear' || state.phase === 'level-failed' || state.phase === 'won') && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center bg-ink-900/55 px-6 text-center"
          >
            <div
              className={`max-w-sm rounded-3xl border-2 border-ink-800/20 bg-cream-50 px-6 py-6 shadow-chunk-lg ${
                reduced ? '' : 'anim-pop-in'
              }`}
            >
              {state.phase === 'level-clear' && (
                <>
                  <p className="font-doodle text-xl text-moss-600">clean bank!</p>
                  <h4 className="font-display font-semibold text-3xl text-ink-900 mt-1">
                    Level {level.number} cleared
                  </h4>
                  <p className="mt-2 text-sm text-ink-600">
                    Shot bonus: +{state.shotsLeft * 150} pts · Total score: {state.score}
                  </p>
                  <button
                    type="button"
                    onClick={nextLevel}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-terra-500 hover:bg-terra-600 px-6 py-2.5 font-doodle text-2xl font-bold text-cream-50 shadow-chunk"
                  >
                    Next level
                  </button>
                </>
              )}

              {state.phase === 'level-failed' && (
                <>
                  <p className="font-doodle text-xl text-rose-600">out of pebbles</p>
                  <h4 className="font-display font-semibold text-3xl text-ink-900 mt-1">
                    So close
                  </h4>
                  <p className="mt-2 text-sm text-ink-600">
                    {targetsLeft} {targetsLeft === 1 ? 'target' : 'targets'} remaining. Adjust the
                    angle and try another bank.
                  </p>
                  <div className="mt-4 flex flex-wrap justify-center gap-2.5">
                    <button
                      type="button"
                      onClick={retryLevel}
                      className="inline-flex items-center gap-1.5 rounded-full bg-terra-500 hover:bg-terra-600 px-5 py-2 font-doodle text-xl font-bold text-cream-50 shadow-chunk"
                    >
                      <RotateCcw className="w-4 h-4" /> Retry level
                    </button>
                    <button
                      type="button"
                      onClick={restartRun}
                      className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink-800/15 bg-cream-100 hover:bg-cream-200 px-4 py-2 text-sm font-bold text-ink-700"
                    >
                      Restart run
                    </button>
                  </div>
                </>
              )}

              {state.phase === 'won' && (
                <>
                  <p className="font-doodle text-xl text-terra-600">
                    {newBest ? 'new arcade record!' : 'all six rooms cleared!'}
                  </p>
                  <h4 className="font-display font-semibold text-4xl text-ink-900 mt-1">
                    {state.score} pts
                  </h4>
                  <p className="mt-2 text-sm text-ink-600">
                    Every wooden wall conquered. Best score: {bestScore}.
                  </p>
                  <button
                    type="button"
                    onClick={restartRun}
                    className="mt-4 inline-flex items-center gap-2 rounded-full bg-terra-500 hover:bg-terra-600 px-6 py-2.5 font-doodle text-2xl font-bold text-cream-50 shadow-chunk"
                  >
                    <RotateCcw className="w-4 h-4" /> Play again
                  </button>
                </>
              )}
            </div>
          </div>
        )}
      </div>

      {/* Controls & hint */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-doodle text-lg text-ink-600 max-w-md">{level.hint}</p>

        <div className="flex flex-wrap items-center gap-2">
          <button
            type="button"
            aria-label="Aim left"
            onClick={() => setAngle((a) => a - 0.07)}
            disabled={state.phase !== 'aiming'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 disabled:opacity-40 text-ink-700"
          >
            <ChevronLeft className="w-4 h-4" />
          </button>
          <span className="text-xs font-bold text-ink-500 w-11 text-center">{angleDeg}°</span>
          <button
            type="button"
            aria-label="Aim right"
            onClick={() => setAngle((a) => a + 0.07)}
            disabled={state.phase !== 'aiming'}
            className="w-9 h-9 inline-flex items-center justify-center rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 disabled:opacity-40 text-ink-700"
          >
            <ChevronRight className="w-4 h-4" />
          </button>
          <button
            type="button"
            onClick={() => shoot()}
            disabled={state.phase !== 'aiming' || state.shotsLeft <= 0}
            className="inline-flex items-center gap-1.5 rounded-full bg-terra-500 hover:bg-terra-600 disabled:opacity-45 px-5 py-2 font-doodle text-xl font-bold text-cream-50 shadow-chunk"
          >
            <Crosshair className="w-4 h-4" /> Fire shot
          </button>
          <button
            type="button"
            onClick={retryLevel}
            aria-label="Restart level"
            className="inline-flex items-center gap-1 rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 px-3 py-2 text-xs font-bold text-ink-600"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Reset
          </button>
        </div>
      </div>
    </div>
  );
}
