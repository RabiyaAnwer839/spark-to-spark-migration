import { useCallback, useEffect, useRef, useState } from "react";
import { ArrowLeft, ArrowUp, RotateCcw, Trophy } from "lucide-react";
import { readLocal, writeLocal } from "@/lib/local-store";
import {
  BASE_SPEED,
  DASH_H,
  DASH_W,
  GROUND_Y,
  PLAYER_H,
  PLAYER_X,
  createTinyDashState,
  jumpRunner,
  stepTinyDash,
  type DashCoin,
  type DashObstacle,
  type TinyDashState,
} from "@/lib/tiny-dash";

const BEST_SCORE_KEY = "wonderloop:best-tiny-dash";

interface TinyDashGameProps {
  reduced: boolean;
  onExit: () => void;
  onBestChange?: (best: number) => void;
}

function drawObstacle(ctx: CanvasRenderingContext2D, obs: DashObstacle) {
  const y = GROUND_Y - obs.h;

  if (obs.kind === "stone") {
    ctx.fillStyle = "#C9AE85";
    ctx.strokeStyle = "#4E483C";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.moveTo(obs.x, GROUND_Y);
    ctx.quadraticCurveTo(obs.x + 2, y, obs.x + obs.w * 0.5, y);
    ctx.quadraticCurveTo(obs.x + obs.w - 2, y, obs.x + obs.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Moss cap
    ctx.fillStyle = "#84AC7C";
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.w * 0.45, y + 6, obs.w * 0.3, 4.5, -0.1, 0, Math.PI * 2);
    ctx.fill();
    return;
  }

  if (obs.kind === "double-stone") {
    // Back boulder
    ctx.fillStyle = "#B89A70";
    ctx.strokeStyle = "#4E483C";
    ctx.lineWidth = 2.4;
    ctx.beginPath();
    ctx.moveTo(obs.x + 18, GROUND_Y);
    ctx.quadraticCurveTo(obs.x + 22, y + 4, obs.x + 35, y + 4);
    ctx.quadraticCurveTo(obs.x + obs.w, y + 4, obs.x + obs.w, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();

    // Front boulder
    ctx.fillStyle = "#C9AE85";
    ctx.beginPath();
    ctx.moveTo(obs.x, GROUND_Y);
    ctx.quadraticCurveTo(obs.x + 2, y, obs.x + 16, y);
    ctx.quadraticCurveTo(obs.x + 30, y, obs.x + 32, GROUND_Y);
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
    return;
  }

  if (obs.kind === "stump") {
    ctx.fillStyle = "#C98E62";
    ctx.strokeStyle = "#4E483C";
    ctx.lineWidth = 2.5;
    ctx.beginPath();
    ctx.roundRect(obs.x + 2, y + 4, obs.w - 4, obs.h - 4, [6, 6, 2, 2]);
    ctx.fill();
    ctx.stroke();

    // Top ring
    ctx.fillStyle = "#FAE5A8";
    ctx.beginPath();
    ctx.ellipse(obs.x + obs.w / 2, y + 6, (obs.w - 6) / 2, 4.5, 0, 0, Math.PI * 2);
    ctx.fill();
    ctx.stroke();

    // Bark notch
    ctx.strokeStyle = "rgba(78, 72, 60, 0.35)";
    ctx.lineWidth = 1.6;
    ctx.beginPath();
    ctx.moveTo(obs.x + obs.w * 0.45, y + 16);
    ctx.lineTo(obs.x + obs.w * 0.45, GROUND_Y - 8);
    ctx.stroke();
    return;
  }

  // Thistle bush
  ctx.fillStyle = "#5E8C58";
  ctx.strokeStyle = "#4E483C";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(obs.x + 2, GROUND_Y);
  ctx.quadraticCurveTo(obs.x - 2, y + 10, obs.x + obs.w * 0.28, y + 8);
  ctx.quadraticCurveTo(obs.x + obs.w * 0.5, y - 4, obs.x + obs.w * 0.72, y + 8);
  ctx.quadraticCurveTo(obs.x + obs.w + 2, y + 10, obs.x + obs.w - 2, GROUND_Y);
  ctx.closePath();
  ctx.fill();
  ctx.stroke();

  // Tiny coral flowers on bush
  ctx.fillStyle = "#E7A99C";
  ctx.beginPath();
  ctx.arc(obs.x + obs.w * 0.32, y + 14, 3.2, 0, Math.PI * 2);
  ctx.arc(obs.x + obs.w * 0.66, y + 16, 3, 0, Math.PI * 2);
  ctx.fill();
}

function drawCoin(
  ctx: CanvasRenderingContext2D,
  coin: DashCoin,
  elapsed: number,
  reduced: boolean,
) {
  const bob = reduced ? 0 : Math.sin(elapsed * 5 + coin.x * 0.05) * 2.5;
  const cy = coin.y + bob;

  ctx.fillStyle = "#F5D06F";
  ctx.strokeStyle = "#4E483C";
  ctx.lineWidth = 2.2;
  ctx.beginPath();
  ctx.arc(coin.x, cy, coin.r, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Inner stamp
  ctx.strokeStyle = "#B0711B";
  ctx.lineWidth = 2;
  ctx.lineCap = "round";
  ctx.beginPath();
  ctx.moveTo(coin.x, cy - 4.5);
  ctx.lineTo(coin.x, cy + 4.5);
  ctx.stroke();
}

function drawRunner(ctx: CanvasRenderingContext2D, state: TinyDashState, reduced: boolean) {
  const feetY = state.playerY;
  const bodyCenterY = feetY - PLAYER_H + 14;
  const stride = state.grounded ? Math.sin(state.distancePx * 0.14) : 0.7;
  const bounce = state.grounded && !reduced ? Math.abs(Math.sin(state.distancePx * 0.14)) * 2.5 : 0;

  // Ground shadow shrinks during high jump
  const heightAboveGround = Math.max(0, GROUND_Y - feetY);
  const shadowScale = Math.max(0.45, 1 - heightAboveGround / 160);
  ctx.fillStyle = "rgba(78, 72, 60, 0.16)";
  ctx.beginPath();
  ctx.ellipse(PLAYER_X, GROUND_Y + 3, 15 * shadowScale, 4 * shadowScale, 0, 0, Math.PI * 2);
  ctx.fill();

  // Running / tucked legs
  ctx.strokeStyle = "#4E483C";
  ctx.lineWidth = 3;
  ctx.lineCap = "round";
  ctx.beginPath();
  if (state.grounded) {
    ctx.moveTo(PLAYER_X - 5, bodyCenterY + 9 - bounce);
    ctx.lineTo(PLAYER_X - 5 - stride * 7, feetY);
    ctx.moveTo(PLAYER_X + 5, bodyCenterY + 9 - bounce);
    ctx.lineTo(PLAYER_X + 5 + stride * 7, feetY);
  } else {
    ctx.moveTo(PLAYER_X - 5, bodyCenterY + 9);
    ctx.lineTo(PLAYER_X - 9, feetY - 3);
    ctx.moveTo(PLAYER_X + 5, bodyCenterY + 9);
    ctx.lineTo(PLAYER_X + 10, feetY - 5);
  }
  ctx.stroke();

  // Little sprout on top
  ctx.strokeStyle = "#446D42";
  ctx.lineWidth = 2.4;
  ctx.beginPath();
  ctx.moveTo(PLAYER_X - 2, bodyCenterY - 12 - bounce);
  ctx.quadraticCurveTo(
    PLAYER_X - 5,
    bodyCenterY - 21 - bounce,
    PLAYER_X + 3,
    bodyCenterY - 22 - bounce,
  );
  ctx.stroke();
  ctx.fillStyle = "#5E8C58";
  ctx.beginPath();
  ctx.ellipse(PLAYER_X + 4, bodyCenterY - 21 - bounce, 5, 3, -0.35, 0, Math.PI * 2);
  ctx.fill();

  // Round mossy creature body
  ctx.fillStyle = "#84AC7C";
  ctx.strokeStyle = "#4E483C";
  ctx.lineWidth = 2.5;
  ctx.beginPath();
  ctx.ellipse(PLAYER_X, bodyCenterY - bounce, 14, 13, 0, 0, Math.PI * 2);
  ctx.fill();
  ctx.stroke();

  // Cheek & bright eye
  ctx.fillStyle = "#F2CFC6";
  ctx.beginPath();
  ctx.arc(PLAYER_X + 3, bodyCenterY + 2 - bounce, 2.8, 0, Math.PI * 2);
  ctx.fill();

  ctx.fillStyle = "#1E1B15";
  ctx.beginPath();
  ctx.arc(PLAYER_X + 7, bodyCenterY - 3 - bounce, 2.3, 0, Math.PI * 2);
  ctx.fill();
}

function drawScene(ctx: CanvasRenderingContext2D, state: TinyDashState, reduced: boolean) {
  // Meadow sky
  ctx.fillStyle = "#EAF3E6";
  ctx.fillRect(0, 0, DASH_W, DASH_H);

  // Warm sun peeking top-right
  ctx.fillStyle = "#FAE5A8";
  ctx.beginPath();
  ctx.arc(560, 54, 24, 0, Math.PI * 2);
  ctx.fill();

  // Slow-drifting paper clouds
  const cloudDrift = reduced ? 0 : (state.distancePx * 0.12) % (DASH_W + 140);
  const drawCloud = (baseX: number, y: number) => {
    const cx = ((((baseX - cloudDrift) % (DASH_W + 140)) + (DASH_W + 140)) % (DASH_W + 140)) - 70;
    ctx.fillStyle = "#FDFAF4";
    ctx.strokeStyle = "rgba(78, 72, 60, 0.18)";
    ctx.lineWidth = 2;
    ctx.beginPath();
    ctx.roundRect(cx, y, 56, 20, 10);
    ctx.fill();
    ctx.stroke();
  };
  drawCloud(140, 44);
  drawCloud(410, 72);

  // Rolling distant hills
  const hillOffset = (state.distancePx * 0.25) % 320;
  ctx.fillStyle = "#D4E4C8";
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  for (let x = -320; x <= DASH_W + 320; x += 160) {
    const hx = x - hillOffset;
    ctx.quadraticCurveTo(hx + 80, GROUND_Y - 46, hx + 160, GROUND_Y);
  }
  ctx.lineTo(DASH_W, GROUND_Y);
  ctx.closePath();
  ctx.fill();

  // Ground earth & grass top
  ctx.fillStyle = "#E8DFCC";
  ctx.fillRect(0, GROUND_Y, DASH_W, DASH_H - GROUND_Y);

  ctx.strokeStyle = "#4E483C";
  ctx.lineWidth = 2.8;
  ctx.beginPath();
  ctx.moveTo(0, GROUND_Y);
  ctx.lineTo(DASH_W, GROUND_Y);
  ctx.stroke();

  // Scrolling pebble & grass tufts
  const tuftStep = 48;
  const tuftOffset = state.distancePx % tuftStep;
  ctx.strokeStyle = "#5E8C58";
  ctx.lineWidth = 2;
  for (let gx = -tuftStep; gx < DASH_W + tuftStep; gx += tuftStep) {
    const x = gx - tuftOffset;
    ctx.beginPath();
    ctx.moveTo(x, GROUND_Y);
    ctx.lineTo(x - 3, GROUND_Y - 6);
    ctx.moveTo(x + 3, GROUND_Y);
    ctx.lineTo(x + 6, GROUND_Y - 5);
    ctx.stroke();
  }

  for (const coin of state.collectibles) {
    drawCoin(ctx, coin, state.elapsed, reduced);
  }
  for (const obs of state.obstacles) {
    drawObstacle(ctx, obs);
  }
  drawRunner(ctx, state, reduced);
}

export function TinyDashGame({ reduced, onExit, onBestChange }: TinyDashGameProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [state, setState] = useState<TinyDashState>(() => createTinyDashState());
  const [bestScore, setBestScore] = useState(0);
  const [newBest, setNewBest] = useState(false);

  const stateRef = useRef(state);
  const bestScoreRef = useRef(0);
  const reducedRef = useRef(reduced);

  stateRef.current = state;
  reducedRef.current = reduced;

  useEffect(() => {
    const saved = readLocal<number>(BEST_SCORE_KEY);
    if (typeof saved === "number" && saved > 0) {
      bestScoreRef.current = saved;
      setBestScore(saved);
    }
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

  const jump = useCallback(() => {
    const next = jumpRunner(stateRef.current);
    stateRef.current = next;
    setState(next);
  }, []);

  const replay = useCallback(() => {
    setNewBest(false);
    const next = createTinyDashState();
    stateRef.current = next;
    setState(next);
  }, []);

  // Main animation loop
  useEffect(() => {
    let raf = 0;
    let lastTs = performance.now();

    const frame = (ts: number) => {
      const dt = Math.min((ts - lastTs) / 1000, 0.05);
      lastTs = ts;

      const prev = stateRef.current;
      if (prev.phase === "running") {
        const next = stepTinyDash(prev, dt);
        stateRef.current = next;
        if (
          next.phase !== prev.phase ||
          next.distanceMeters !== prev.distanceMeters ||
          next.coins !== prev.coins ||
          next.score !== prev.score ||
          Math.round((next.speed / BASE_SPEED) * 10) !== Math.round((prev.speed / BASE_SPEED) * 10)
        ) {
          setState(next);
        }
      }

      const canvas = canvasRef.current;
      const ctx = canvas?.getContext("2d");
      if (ctx) {
        drawScene(ctx, stateRef.current, reducedRef.current);
      }

      raf = requestAnimationFrame(frame);
    };

    raf = requestAnimationFrame(frame);
    return () => cancelAnimationFrame(raf);
  }, []);

  // Keyboard support while Tiny Dash is mounted
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === "ArrowUp" || e.key === "w" || e.key === "W") {
        e.preventDefault();
        if (stateRef.current.phase === "running") jump();
        return;
      }
      if (e.key === " " || e.code === "Space") {
        const activeTag = document.activeElement?.tagName;
        const isJumpBtn = document.activeElement?.getAttribute("data-dash-jump") === "true";
        if (activeTag === "BUTTON" && !isJumpBtn) return;
        e.preventDefault();
        if (stateRef.current.phase === "running") {
          jump();
        } else {
          replay();
        }
      }
    };
    window.addEventListener("keydown", onKeyDown);
    return () => window.removeEventListener("keydown", onKeyDown);
  }, [jump, replay]);

  const pace = (state.speed / BASE_SPEED).toFixed(1);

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
              Tiny Dash
            </h3>
            <p className="text-xs font-bold text-ink-500" data-testid="dash-pace">
              {pace}x pace
            </p>
          </div>
        </div>

        <div
          className="flex flex-wrap items-center gap-3 sm:gap-4 text-sm font-bold text-ink-700"
          aria-live="polite"
        >
          <span data-testid="dash-distance">Distance: {state.distanceMeters}m</span>
          <span data-testid="dash-coins">Coins: {state.coins}</span>
          <span data-testid="dash-score">Score: {state.score}</span>
          <span className="inline-flex items-center gap-1 text-terra-600" data-testid="dash-best">
            <Trophy className="w-4 h-4" aria-hidden="true" />
            Best: {bestScore}
          </span>
        </div>
      </div>

      {/* Playfield */}
      <div className="relative rounded-2xl overflow-hidden border-2 border-ink-800/15 bg-cream-50">
        <canvas
          ref={canvasRef}
          width={DASH_W}
          height={DASH_H}
          tabIndex={0}
          aria-label="Tiny Dash meadow runner. Tap, click, or press Space to jump over obstacles and collect coins."
          onPointerDown={(e) => {
            if (stateRef.current.phase !== "running") return;
            e.preventDefault();
            jump();
          }}
          className="block w-full aspect-[640/300] cursor-pointer touch-none select-none focus:outline-hidden"
        />

        {state.phase === "over" && (
          <div
            role="status"
            className="absolute inset-0 flex flex-col items-center justify-center bg-ink-900/55 px-6 text-center"
          >
            <div
              className={`max-w-sm rounded-3xl border-2 border-ink-800/20 bg-cream-50 px-6 py-6 shadow-chunk-lg ${
                reduced ? "" : "anim-pop-in"
              }`}
            >
              <p className="font-doodle text-xl text-terra-600">
                {newBest ? "new arcade record!" : "bumped a meadow stone!"}
              </p>
              <h4
                className="font-display font-semibold text-4xl text-ink-900 mt-1"
                data-testid="dash-final-score"
              >
                {state.score} pts
              </h4>
              <dl className="mt-4 grid grid-cols-3 gap-2 rounded-2xl bg-cream-100 p-3 text-sm">
                <div>
                  <dt className="text-xs font-bold text-ink-500">Distance</dt>
                  <dd className="font-bold text-ink-900" data-testid="dash-final-distance">
                    {state.distanceMeters}m
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-ink-500">Coins</dt>
                  <dd className="font-bold text-ink-900" data-testid="dash-final-coins">
                    {state.coins}
                  </dd>
                </div>
                <div>
                  <dt className="text-xs font-bold text-ink-500">Best Score</dt>
                  <dd className="font-bold text-terra-600" data-testid="dash-final-best">
                    {bestScore}
                  </dd>
                </div>
              </dl>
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
          </div>
        )}
      </div>

      {/* Controls */}
      <div className="mt-4 flex flex-wrap items-center justify-between gap-3">
        <p className="font-doodle text-lg text-ink-600">
          Tap, click, or press Space to hop over obstacles and catch sun-coins.
        </p>

        <div className="flex items-center gap-2.5">
          <button
            type="button"
            data-dash-jump="true"
            onClick={jump}
            disabled={state.phase !== "running"}
            className="inline-flex items-center gap-1.5 rounded-full bg-terra-500 hover:bg-terra-600 disabled:opacity-45 px-5 py-2 font-doodle text-xl font-bold text-cream-50 shadow-chunk"
          >
            <ArrowUp className="w-4 h-4" /> Jump
          </button>
          <button
            type="button"
            onClick={replay}
            className="inline-flex items-center gap-1.5 rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 px-3.5 py-2 text-xs font-bold text-ink-600"
          >
            <RotateCcw className="w-3.5 h-3.5" /> Restart
          </button>
        </div>
      </div>
    </div>
  );
}
