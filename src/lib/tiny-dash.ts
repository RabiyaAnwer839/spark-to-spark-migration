/** Pure endless-runner physics, obstacle/coin generation, and scoring for Tiny Dash. */

export const DASH_W = 640;
export const DASH_H = 300;
export const GROUND_Y = 238;

export const PLAYER_X = 96;
export const PLAYER_W = 28;
export const PLAYER_H = 34;

export const JUMP_VY = -590;
export const GRAVITY = 1520;
export const BASE_SPEED = 245;
export const MAX_SPEED = 540;

export type ObstacleKind = "stone" | "double-stone" | "stump" | "thistle";

export interface DashObstacle {
  id: number;
  kind: ObstacleKind;
  x: number;
  w: number;
  h: number;
}

export interface DashCoin {
  id: number;
  x: number;
  y: number;
  r: number;
  collected: boolean;
}

export interface TinyDashState {
  phase: "running" | "over";
  playerY: number; // bottom (feet) y coordinate
  vy: number;
  grounded: boolean;
  jumpBuffer: number; // seconds remaining on buffered tap just before landing
  speed: number;
  distancePx: number;
  distanceMeters: number;
  coins: number;
  score: number;
  elapsed: number;
  nextObstacleIn: number; // pixels until next spawn
  nextEntityId: number;
  obstacles: DashObstacle[];
  collectibles: DashCoin[];
}

export function computeDashScore(distanceMeters: number, coins: number): number {
  return distanceMeters * 10 + coins * 25;
}

export function obstacleSize(kind: ObstacleKind): { w: number; h: number } {
  switch (kind) {
    case "stone":
      return { w: 32, h: 34 };
    case "double-stone":
      return { w: 50, h: 30 };
    case "stump":
      return { w: 28, h: 46 };
    case "thistle":
      return { w: 40, h: 36 };
  }
}

export function nextGapForSpeed(speed: number, rng: () => number): number {
  const minGap = speed * 0.85 + 75;
  const extra = rng() * (speed * 0.55 + 95);
  return minGap + extra;
}

export function pickObstacleKind(rng: () => number, speed: number): ObstacleKind {
  const roll = rng();
  if (speed < 300) {
    if (roll < 0.45) return "stone";
    if (roll < 0.78) return "thistle";
    return "double-stone";
  }
  if (roll < 0.3) return "stone";
  if (roll < 0.55) return "double-stone";
  if (roll < 0.8) return "thistle";
  return "stump";
}

export function createTinyDashState(rng: () => number = Math.random): TinyDashState {
  // Spawn a welcome arc of starter coins ahead of the first obstacle
  const starterCoins: DashCoin[] = [
    { id: 1, x: 350, y: GROUND_Y - 26, r: 10, collected: false },
    { id: 2, x: 388, y: GROUND_Y - 26, r: 10, collected: false },
    { id: 3, x: 426, y: GROUND_Y - 26, r: 10, collected: false },
  ];

  return {
    phase: "running",
    playerY: GROUND_Y,
    vy: 0,
    grounded: true,
    jumpBuffer: 0,
    speed: BASE_SPEED,
    distancePx: 0,
    distanceMeters: 0,
    coins: 0,
    score: 0,
    elapsed: 0,
    nextObstacleIn: 240 + rng() * 60,
    nextEntityId: 4,
    obstacles: [],
    collectibles: starterCoins,
  };
}

export function jumpRunner(state: TinyDashState): TinyDashState {
  if (state.phase !== "running") return state;
  if (state.grounded) {
    return {
      ...state,
      vy: JUMP_VY,
      grounded: false,
      jumpBuffer: 0,
    };
  }
  // Small pre-land buffer so tapping just before touchdown still jumps smoothly
  return {
    ...state,
    jumpBuffer: 0.11,
  };
}

function rectsOverlap(
  ax: number,
  ay: number,
  aw: number,
  ah: number,
  bx: number,
  by: number,
  bw: number,
  bh: number,
): boolean {
  return ax < bx + bw && ax + aw > bx && ay < by + bh && ay + ah > by;
}

export function stepTinyDash(
  state: TinyDashState,
  dt: number,
  rng: () => number = Math.random,
): TinyDashState {
  if (state.phase !== "running" || dt <= 0) return state;

  const clampedDt = Math.min(dt, 0.05);
  const nextElapsed = state.elapsed + clampedDt;
  const nextSpeed = Math.min(MAX_SPEED, BASE_SPEED + state.distancePx * 0.042);
  const dx = nextSpeed * clampedDt;
  const nextDistancePx = state.distancePx + dx;
  const nextMeters = Math.floor(nextDistancePx / 20);

  // Player vertical kinematics
  let playerY = state.playerY;
  let vy = state.vy;
  let grounded = state.grounded;
  let jumpBuffer = Math.max(0, state.jumpBuffer - clampedDt);

  if (!grounded) {
    vy += GRAVITY * clampedDt;
    playerY += vy * clampedDt;
    if (playerY >= GROUND_Y) {
      playerY = GROUND_Y;
      vy = 0;
      grounded = true;
      if (jumpBuffer > 0) {
        vy = JUMP_VY;
        grounded = false;
        jumpBuffer = 0;
      }
    }
  }

  // Advance obstacles & collectibles
  const obstacles = state.obstacles
    .map((o) => ({ ...o, x: o.x - dx }))
    .filter((o) => o.x + o.w > -40);

  let collectibles = state.collectibles
    .map((c) => ({ ...c, x: c.x - dx }))
    .filter((c) => !c.collected && c.x + c.r > -30);

  // Spawn new obstacles (and accompanying coins) at varied intervals
  let nextObstacleIn = state.nextObstacleIn - dx;
  let nextEntityId = state.nextEntityId;

  if (nextObstacleIn <= 0) {
    const kind = pickObstacleKind(rng, nextSpeed);
    const { w, h } = obstacleSize(kind);
    const spawnX = DASH_W + 24;
    obstacles.push({
      id: nextEntityId++,
      kind,
      x: spawnX,
      w,
      h,
    });

    const gap = nextGapForSpeed(nextSpeed, rng);
    nextObstacleIn = gap;

    // 70% chance to spawn coins either arcing over the obstacle or sitting in the flat gap
    const coinPattern = rng();
    if (coinPattern < 0.42) {
      // High jump arc over the obstacle
      const centerX = spawnX + w / 2;
      collectibles.push(
        { id: nextEntityId++, x: centerX - 24, y: GROUND_Y - 84, r: 10, collected: false },
        { id: nextEntityId++, x: centerX, y: GROUND_Y - 104, r: 10, collected: false },
        { id: nextEntityId++, x: centerX + 24, y: GROUND_Y - 84, r: 10, collected: false },
      );
    } else if (coinPattern < 0.72) {
      // Flat trail in the safe meadow stretch after the obstacle
      const midX = spawnX + w + gap * 0.45;
      collectibles.push(
        { id: nextEntityId++, x: midX - 20, y: GROUND_Y - 24, r: 10, collected: false },
        { id: nextEntityId++, x: midX + 20, y: GROUND_Y - 24, r: 10, collected: false },
      );
    }
  }

  // Forgiving hitbox inset (5px horizontal, 4px vertical) so near-grazes feel fair
  const hitboxX = PLAYER_X - PLAYER_W / 2 + 5;
  const hitboxY = playerY - PLAYER_H + 4;
  const hitboxW = PLAYER_W - 10;
  const hitboxH = PLAYER_H - 6;

  // Check collectible pickup
  let coinsGained = 0;
  const playerCenterX = PLAYER_X;
  const playerCenterY = playerY - PLAYER_H / 2;

  collectibles = collectibles.map((c) => {
    const dist = Math.hypot(c.x - playerCenterX, c.y - playerCenterY);
    if (dist <= c.r + 18) {
      coinsGained += 1;
      return { ...c, collected: true };
    }
    return c;
  });

  const totalCoins = state.coins + coinsGained;
  const score = computeDashScore(nextMeters, totalCoins);

  // Check obstacle collision
  const hit = obstacles.some((obs) => {
    const obsY = GROUND_Y - obs.h;
    return rectsOverlap(
      hitboxX,
      hitboxY,
      hitboxW,
      hitboxH,
      obs.x + 4,
      obsY + 4,
      obs.w - 8,
      obs.h - 4,
    );
  });

  return {
    phase: hit ? "over" : "running",
    playerY,
    vy,
    grounded,
    jumpBuffer,
    speed: nextSpeed,
    distancePx: nextDistancePx,
    distanceMeters: nextMeters,
    coins: totalCoins,
    score,
    elapsed: nextElapsed,
    nextObstacleIn,
    nextEntityId,
    obstacles,
    collectibles: collectibles.filter((c) => !c.collected),
  };
}
