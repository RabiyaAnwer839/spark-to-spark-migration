/** Pure physics, levels, and scoring rules for the Ricochet arcade mini-game. */

export const ARENA_W = 640;
export const ARENA_H = 420;
export const ARENA_PAD = 14;
export const BALL_R = 9;
export const BALL_SPEED = 540;
export const MAX_BOUNCES = 9;
export const MAX_SHOT_TIME = 3.4;

export interface BoxObstacle {
  kind: 'box';
  x: number;
  y: number;
  w: number;
  h: number;
  /** Optional oscillating movement */
  move?: {
    axis: 'x' | 'y';
    range: number;
    speed: number;
    phase?: number;
  };
}

export interface PlankObstacle {
  kind: 'plank';
  x1: number;
  y1: number;
  x2: number;
  y2: number;
  thickness: number;
}

export type Obstacle = BoxObstacle | PlankObstacle;

export interface RicochetTarget {
  id: string;
  x: number;
  y: number;
  r: number;
  hit: boolean;
}

export interface RicochetLevel {
  number: number;
  name: string;
  hint: string;
  shots: number;
  launcher: { x: number; y: number };
  targets: Omit<RicochetTarget, 'hit'>[];
  obstacles: Obstacle[];
}

export interface BallState {
  x: number;
  y: number;
  vx: number;
  vy: number;
  bounces: number;
  elapsed: number;
  active: boolean;
  trail: { x: number; y: number }[];
}

export interface RicochetRunState {
  phase: 'aiming' | 'flying' | 'level-clear' | 'level-failed' | 'won';
  levelIndex: number;
  shotsLeft: number;
  score: number;
  levelScore: number;
  time: number;
  targets: RicochetTarget[];
  ball: BallState;
  hitOnCurrentShot: number;
}

export const RICOCHET_LEVELS: RicochetLevel[] = [
  {
    number: 1,
    name: 'First Bank',
    hint: 'Bounce off the ceiling to slip behind the tall post.',
    shots: 4,
    launcher: { x: 110, y: 350 },
    targets: [
      { id: '1a', x: 470, y: 240, r: 19 },
      { id: '1b', x: 540, y: 320, r: 19 },
    ],
    obstacles: [{ kind: 'box', x: 300, y: 155, w: 26, h: 251 }],
  },
  {
    number: 2,
    name: 'Corner Pocket',
    hint: 'Thread through the upper shelf and bank off the right wall.',
    shots: 4,
    launcher: { x: 100, y: 355 },
    targets: [
      { id: '2a', x: 530, y: 95, r: 18 },
      { id: '2b', x: 525, y: 225, r: 18 },
      { id: '2c', x: 420, y: 335, r: 18 },
    ],
    obstacles: [
      { kind: 'box', x: 250, y: 170, w: 22, h: 236 },
      { kind: 'box', x: 250, y: 170, w: 190, h: 22 },
    ],
  },
  {
    number: 3,
    name: 'The Tilted Plank',
    hint: 'Use the mossy ramp to redirect your shot into the lower nook.',
    shots: 4,
    launcher: { x: 105, y: 355 },
    targets: [
      { id: '3a', x: 315, y: 95, r: 17 },
      { id: '3b', x: 525, y: 260, r: 17 },
      { id: '3c', x: 430, y: 345, r: 17 },
    ],
    obstacles: [
      { kind: 'plank', x1: 455, y1: 68, x2: 565, y2: 155, thickness: 14 },
      { kind: 'box', x: 310, y: 215, w: 24, h: 191 },
    ],
  },
  {
    number: 4,
    name: 'Twin Pillars',
    hint: 'Ricochet between the pillars — one clean bank can sweep multiple targets.',
    shots: 5,
    launcher: { x: 95, y: 355 },
    targets: [
      { id: '4a', x: 320, y: 105, r: 17 },
      { id: '4b', x: 320, y: 280, r: 17 },
      { id: '4c', x: 545, y: 115, r: 17 },
      { id: '4d', x: 545, y: 335, r: 17 },
    ],
    obstacles: [
      { kind: 'box', x: 215, y: 130, w: 22, h: 276 },
      { kind: 'box', x: 415, y: 14, w: 22, h: 260 },
    ],
  },
  {
    number: 5,
    name: 'Moving Gate',
    hint: 'Watch the sliding wood block before you fire through the gap.',
    shots: 5,
    launcher: { x: 110, y: 355 },
    targets: [
      { id: '5a', x: 450, y: 100, r: 16 },
      { id: '5b', x: 555, y: 185, r: 16 },
      { id: '5c', x: 455, y: 325, r: 16 },
      { id: '5d', x: 245, y: 95, r: 16 },
    ],
    obstacles: [
      {
        kind: 'box',
        x: 315,
        y: 155,
        w: 24,
        h: 115,
        move: { axis: 'y', range: 90, speed: 1.75, phase: 0 },
      },
      { kind: 'plank', x1: 470, y1: 215, x2: 575, y2: 265, thickness: 12 },
    ],
  },
  {
    number: 6,
    name: 'Clockwork Attic',
    hint: 'Combine the moving beam and angled boards to clear all five targets.',
    shots: 5,
    launcher: { x: 100, y: 355 },
    targets: [
      { id: '6a', x: 215, y: 85, r: 16 },
      { id: '6b', x: 400, y: 85, r: 16 },
      { id: '6c', x: 550, y: 120, r: 16 },
      { id: '6d', x: 540, y: 330, r: 16 },
      { id: '6e', x: 385, y: 335, r: 16 },
    ],
    obstacles: [
      { kind: 'plank', x1: 185, y1: 210, x2: 280, y2: 155, thickness: 12 },
      { kind: 'plank', x1: 485, y1: 205, x2: 585, y2: 255, thickness: 12 },
      {
        kind: 'box',
        x: 335,
        y: 180,
        w: 90,
        h: 20,
        move: { axis: 'x', range: 70, speed: 1.9, phase: 1.1 },
      },
      { kind: 'box', x: 280, y: 265, w: 22, h: 141 },
    ],
  },
];

export function resolveBoxRect(box: BoxObstacle, time: number): { x: number; y: number; w: number; h: number } {
  if (!box.move) return { x: box.x, y: box.y, w: box.w, h: box.h };
  const offset = Math.sin(time * box.move.speed + (box.move.phase ?? 0)) * box.move.range;
  return {
    x: box.move.axis === 'x' ? box.x + offset : box.x,
    y: box.move.axis === 'y' ? box.y + offset : box.y,
    w: box.w,
    h: box.h,
  };
}

export function createLevelState(levelIndex: number, totalScore = 0): RicochetRunState {
  const level = RICOCHET_LEVELS[levelIndex] ?? RICOCHET_LEVELS[0]!;
  return {
    phase: 'aiming',
    levelIndex,
    shotsLeft: level.shots,
    score: totalScore,
    levelScore: 0,
    time: 0,
    targets: level.targets.map((t) => ({ ...t, hit: false })),
    ball: {
      x: level.launcher.x,
      y: level.launcher.y,
      vx: 0,
      vy: 0,
      bounces: 0,
      elapsed: 0,
      active: false,
      trail: [],
    },
    hitOnCurrentShot: 0,
  };
}

export function fireShot(state: RicochetRunState, angleRad: number): RicochetRunState {
  if (state.phase !== 'aiming' || state.shotsLeft <= 0) return state;
  const level = RICOCHET_LEVELS[state.levelIndex] ?? RICOCHET_LEVELS[0]!;
  return {
    ...state,
    phase: 'flying',
    shotsLeft: state.shotsLeft - 1,
    hitOnCurrentShot: 0,
    ball: {
      x: level.launcher.x,
      y: level.launcher.y,
      vx: Math.cos(angleRad) * BALL_SPEED,
      vy: Math.sin(angleRad) * BALL_SPEED,
      bounces: 0,
      elapsed: 0,
      active: true,
      trail: [{ x: level.launcher.x, y: level.launcher.y }],
    },
  };
}

function clamp(v: number, min: number, max: number) {
  return Math.max(min, Math.min(max, v));
}

function bounceAgainstBox(
  ball: BallState,
  rect: { x: number; y: number; w: number; h: number },
): boolean {
  const cx = clamp(ball.x, rect.x, rect.x + rect.w);
  const cy = clamp(ball.y, rect.y, rect.y + rect.h);
  const dx = ball.x - cx;
  const dy = ball.y - cy;
  const distSq = dx * dx + dy * dy;
  if (distSq >= BALL_R * BALL_R) return false;

  let nx = 0;
  let ny = 0;
  let overlap = 0;

  if (distSq > 1e-6) {
    const dist = Math.sqrt(distSq);
    nx = dx / dist;
    ny = dy / dist;
    overlap = BALL_R - dist;
  } else {
    // Ball center is inside the box; push out along the shallowest axis
    const left = ball.x - rect.x;
    const right = rect.x + rect.w - ball.x;
    const top = ball.y - rect.y;
    const bottom = rect.y + rect.h - ball.y;
    const m = Math.min(left, right, top, bottom);
    if (m === left) {
      nx = -1;
      overlap = left + BALL_R;
    } else if (m === right) {
      nx = 1;
      overlap = right + BALL_R;
    } else if (m === top) {
      ny = -1;
      overlap = top + BALL_R;
    } else {
      ny = 1;
      overlap = bottom + BALL_R;
    }
  }

  ball.x += nx * (overlap + 0.5);
  ball.y += ny * (overlap + 0.5);
  const dot = ball.vx * nx + ball.vy * ny;
  if (dot < 0) {
    ball.vx -= 2 * dot * nx;
    ball.vy -= 2 * dot * ny;
    return true;
  }
  return false;
}

function bounceAgainstPlank(ball: BallState, plank: PlankObstacle): boolean {
  const abx = plank.x2 - plank.x1;
  const aby = plank.y2 - plank.y1;
  const abLenSq = abx * abx + aby * aby;
  if (abLenSq < 1e-6) return false;
  const t = clamp(((ball.x - plank.x1) * abx + (ball.y - plank.y1) * aby) / abLenSq, 0, 1);
  const px = plank.x1 + abx * t;
  const py = plank.y1 + aby * t;
  const dx = ball.x - px;
  const dy = ball.y - py;
  const minDist = BALL_R + plank.thickness / 2;
  const distSq = dx * dx + dy * dy;
  if (distSq >= minDist * minDist || distSq < 1e-8) return false;

  const dist = Math.sqrt(distSq);
  const nx = dx / dist;
  const ny = dy / dist;
  const overlap = minDist - dist;
  ball.x += nx * (overlap + 0.5);
  ball.y += ny * (overlap + 0.5);

  const dot = ball.vx * nx + ball.vy * ny;
  if (dot < 0) {
    ball.vx -= 2 * dot * nx;
    ball.vy -= 2 * dot * ny;
    return true;
  }
  return false;
}

export function stepRicochet(state: RicochetRunState, dtSec: number): RicochetRunState {
  const clampedDt = Math.min(dtSec, 0.05);
  const nextTime = state.time + clampedDt;

  if (state.phase !== 'flying') {
    return state.time === nextTime ? state : { ...state, time: nextTime };
  }

  const level = RICOCHET_LEVELS[state.levelIndex] ?? RICOCHET_LEVELS[0]!;
  const substeps = 8;
  const subDt = clampedDt / substeps;

  const ball: BallState = {
    ...state.ball,
    trail: [...state.ball.trail],
  };
  const targets = state.targets.map((t) => ({ ...t }));
  let score = state.score;
  let levelScore = state.levelScore;
  let hitOnCurrentShot = state.hitOnCurrentShot;

  for (let step = 0; step < substeps; step++) {
    ball.x += ball.vx * subDt;
    ball.y += ball.vy * subDt;
    ball.elapsed += subDt;

    let bounced = false;
    const minX = ARENA_PAD + BALL_R;
    const maxX = ARENA_W - ARENA_PAD - BALL_R;
    const minY = ARENA_PAD + BALL_R;
    const maxY = ARENA_H - ARENA_PAD - BALL_R;

    if (ball.x <= minX) {
      ball.x = minX;
      ball.vx = Math.abs(ball.vx);
      bounced = true;
    } else if (ball.x >= maxX) {
      ball.x = maxX;
      ball.vx = -Math.abs(ball.vx);
      bounced = true;
    }
    if (ball.y <= minY) {
      ball.y = minY;
      ball.vy = Math.abs(ball.vy);
      bounced = true;
    } else if (ball.y >= maxY) {
      ball.y = maxY;
      ball.vy = -Math.abs(ball.vy);
      bounced = true;
    }

    const stepTime = state.time + subDt * (step + 1);
    for (const obs of level.obstacles) {
      if (obs.kind === 'box') {
        const rect = resolveBoxRect(obs, stepTime);
        if (bounceAgainstBox(ball, rect)) bounced = true;
      } else {
        if (bounceAgainstPlank(ball, obs)) bounced = true;
      }
    }

    if (bounced) {
      ball.bounces += 1;
    }

    for (const target of targets) {
      if (target.hit) continue;
      const dx = ball.x - target.x;
      const dy = ball.y - target.y;
      const hitRadius = BALL_R + target.r;
      if (dx * dx + dy * dy <= hitRadius * hitRadius) {
        target.hit = true;
        hitOnCurrentShot += 1;
        const points = 100 + ball.bounces * 25 + (hitOnCurrentShot > 1 ? 50 : 0);
        score += points;
        levelScore += points;
      }
    }

    if (targets.every((t) => t.hit)) {
      const shotBonus = state.shotsLeft * 150;
      const isFinalLevel = state.levelIndex >= RICOCHET_LEVELS.length - 1;
      return {
        ...state,
        phase: isFinalLevel ? 'won' : 'level-clear',
        score: score + shotBonus,
        levelScore: levelScore + shotBonus,
        time: nextTime,
        targets,
        hitOnCurrentShot,
        ball: {
          ...ball,
          active: false,
          trail: [...ball.trail.slice(-24), { x: ball.x, y: ball.y }],
        },
      };
    }

    if (ball.bounces >= MAX_BOUNCES || ball.elapsed >= MAX_SHOT_TIME) {
      return {
        ...state,
        phase: state.shotsLeft > 0 ? 'aiming' : 'level-failed',
        score,
        levelScore,
        time: nextTime,
        targets,
        hitOnCurrentShot,
        ball: {
          x: level.launcher.x,
          y: level.launcher.y,
          vx: 0,
          vy: 0,
          bounces: 0,
          elapsed: 0,
          active: false,
          trail: [],
        },
      };
    }
  }

  const lastTrail = ball.trail[ball.trail.length - 1];
  if (
    !lastTrail ||
    Math.hypot(ball.x - lastTrail.x, ball.y - lastTrail.y) >= 10
  ) {
    ball.trail.push({ x: ball.x, y: ball.y });
    if (ball.trail.length > 26) ball.trail.shift();
  }

  return {
    ...state,
    score,
    levelScore,
    time: nextTime,
    targets,
    hitOnCurrentShot,
    ball,
  };
}

/** Computes a preview polyline (launcher -> first bounce -> short continuation) for aiming feedback. */
export function computeAimPreview(
  levelIndex: number,
  angleRad: number,
  time: number,
): { x: number; y: number }[] {
  const level = RICOCHET_LEVELS[levelIndex] ?? RICOCHET_LEVELS[0]!;
  const ball: BallState = {
    x: level.launcher.x,
    y: level.launcher.y,
    vx: Math.cos(angleRad) * BALL_SPEED,
    vy: Math.sin(angleRad) * BALL_SPEED,
    bounces: 0,
    elapsed: 0,
    active: true,
    trail: [],
  };

  const points: { x: number; y: number }[] = [{ x: ball.x, y: ball.y }];
  const dt = 0.004;
  let bouncesSeen = 0;
  let afterBounceDist = 0;

  for (let i = 0; i < 240; i++) {
    const prevX = ball.x;
    const prevY = ball.y;
    ball.x += ball.vx * dt;
    ball.y += ball.vy * dt;

    let hit = false;
    const minX = ARENA_PAD + BALL_R;
    const maxX = ARENA_W - ARENA_PAD - BALL_R;
    const minY = ARENA_PAD + BALL_R;
    const maxY = ARENA_H - ARENA_PAD - BALL_R;

    if (ball.x <= minX) {
      ball.x = minX;
      ball.vx = Math.abs(ball.vx);
      hit = true;
    } else if (ball.x >= maxX) {
      ball.x = maxX;
      ball.vx = -Math.abs(ball.vx);
      hit = true;
    }
    if (ball.y <= minY) {
      ball.y = minY;
      ball.vy = Math.abs(ball.vy);
      hit = true;
    } else if (ball.y >= maxY) {
      ball.y = maxY;
      ball.vy = -Math.abs(ball.vy);
      hit = true;
    }

    for (const obs of level.obstacles) {
      if (obs.kind === 'box') {
        if (bounceAgainstBox(ball, resolveBoxRect(obs, time))) hit = true;
      } else if (bounceAgainstPlank(ball, obs)) {
        hit = true;
      }
    }

    if (hit) {
      points.push({ x: ball.x, y: ball.y });
      bouncesSeen += 1;
      if (bouncesSeen >= 2) break;
    } else if (bouncesSeen >= 1) {
      afterBounceDist += Math.hypot(ball.x - prevX, ball.y - prevY);
      if (afterBounceDist >= 115) {
        points.push({ x: ball.x, y: ball.y });
        break;
      }
    }
  }

  if (points.length === 1) {
    points.push({ x: ball.x, y: ball.y });
  } else if (bouncesSeen === 1) {
    points.push({ x: ball.x, y: ball.y });
  }
  return points;
}
