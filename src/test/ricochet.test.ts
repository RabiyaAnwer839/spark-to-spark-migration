import { describe, expect, it } from "vitest";
import {
  ARENA_PAD,
  ARENA_W,
  BALL_R,
  RICOCHET_LEVELS,
  computeAimPreview,
  createLevelState,
  fireShot,
  stepRicochet,
  type RicochetRunState,
} from "@/lib/ricochet";

function simulateSingleShot(state: RicochetRunState, angle: number): RicochetRunState {
  let s = fireShot(state, angle);
  for (let i = 0; i < 400 && s.phase === "flying"; i++) {
    s = stepRicochet(s, 1 / 60);
  }
  return s;
}

describe("Ricochet physics & scoring", () => {
  it("bounces off outer walls and increments bounce count", () => {
    const start = createLevelState(0, 0);
    // Shoot straight up toward top wall
    let s = fireShot(start, -Math.PI / 2);
    for (let i = 0; i < 90 && s.phase === "flying"; i++) {
      s = stepRicochet(s, 1 / 60);
    }
    expect(s.ball.bounces).toBeGreaterThanOrEqual(1);
    expect(s.ball.y).toBeGreaterThanOrEqual(ARENA_PAD + BALL_R);
    expect(s.ball.x).toBeLessThanOrEqual(ARENA_W - ARENA_PAD - BALL_R);
  });

  it("produces an aim preview with initial segment and bounce point", () => {
    const preview = computeAimPreview(0, -Math.PI / 4, 0);
    expect(preview.length).toBeGreaterThanOrEqual(2);
    expect(preview[0]).toEqual(RICOCHET_LEVELS[0]!.launcher);
  });

  it("awards remaining-shot bonus on clearing a level and triggers level-failed when shots run out", () => {
    // Force a 1-target level state directly next to a direct shot
    const base = createLevelState(0, 0);
    const easyState: RicochetRunState = {
      ...base,
      targets: [{ id: "only", x: 110, y: 200, r: 22, hit: false }],
    };

    const cleared = simulateSingleShot(easyState, -Math.PI / 2);
    expect(cleared.phase).toBe("level-clear");
    // 100 base + remaining 3 shots * 150 = 550
    expect(cleared.score).toBe(550);

    // Miss every shot on purpose (shoot straight down-left into corner repeatedly)
    let failing = createLevelState(0, 0);
    for (let i = 0; i < RICOCHET_LEVELS[0]!.shots; i++) {
      failing = simulateSingleShot(failing, (3 * Math.PI) / 4);
    }
    expect(failing.phase).toBe("level-failed");
  });

  it("every handcrafted level (1..6) is genuinely solvable within its shot budget", () => {
    for (let idx = 0; idx < RICOCHET_LEVELS.length; idx++) {
      const level = RICOCHET_LEVELS[idx]!;
      let run = createLevelState(idx, 0);

      // Greedy planner: on each available shot, sample 72 angles and pick the shot that hits the most remaining targets
      for (let shot = 0; shot < level.shots && run.phase === "aiming"; shot++) {
        let bestNext: RicochetRunState | null = null;
        let bestHits = -1;

        for (let a = 0; a < 72; a++) {
          const angle = -Math.PI + (a / 72) * Math.PI * 2;
          const candidate = simulateSingleShot(run, angle);
          const hitsAfter = candidate.targets.filter((t) => t.hit).length;
          if (hitsAfter > bestHits) {
            bestHits = hitsAfter;
            bestNext = candidate;
          }
          if (candidate.phase === "level-clear" || candidate.phase === "won") {
            bestNext = candidate;
            break;
          }
        }
        run = bestNext ?? run;
      }

      expect(
        run.phase === "level-clear" || run.phase === "won",
        `Expected level ${level.number} (${level.name}) to be solvable within ${level.shots} shots`,
      ).toBe(true);
    }
  });
});
