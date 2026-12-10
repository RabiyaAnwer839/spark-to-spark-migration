import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  BASE_SPEED,
  GROUND_Y,
  MAX_SPEED,
  PLAYER_X,
  computeDashScore,
  createTinyDashState,
  jumpRunner,
  stepTinyDash,
} from "@/lib/tiny-dash";
import { TinyDashGame } from "@/components/arcade/TinyDashGame";

describe("Tiny Dash pure physics & scoring", () => {
  it("starts grounded and automatically runs, gaining distance and speed", () => {
    let state = createTinyDashState(() => 0.5);
    expect(state.phase).toBe("running");
    expect(state.grounded).toBe(true);
    expect(state.playerY).toBe(GROUND_Y);
    expect(state.speed).toBe(BASE_SPEED);

    for (let i = 0; i < 40; i++) {
      state = stepTinyDash(state, 0.03, () => 0.5);
    }

    expect(state.distanceMeters).toBeGreaterThan(10);
    expect(state.speed).toBeGreaterThan(BASE_SPEED);
    expect(state.speed).toBeLessThanOrEqual(MAX_SPEED);
    expect(state.score).toBe(computeDashScore(state.distanceMeters, state.coins));
  });

  it("jumps cleanly over ground obstacles and collects coins for bonus points", () => {
    let state = createTinyDashState(() => 0.5);
    // Walk through starter coins at x=350..426
    for (let i = 0; i < 50; i++) {
      state = stepTinyDash(state, 0.03, () => 0.5);
    }
    expect(state.coins).toBe(3);
    expect(state.score).toBe(state.distanceMeters * 10 + 75);

    // Place an obstacle just ahead of the player and jump cleanly over it
    state = {
      ...state,
      obstacles: [{ id: 99, kind: "stone", x: PLAYER_X + 95, w: 32, h: 34 }],
      nextObstacleIn: 500,
    };

    state = jumpRunner(state);
    expect(state.grounded).toBe(false);

    for (let i = 0; i < 40; i++) {
      state = stepTinyDash(state, 0.03, () => 0.5);
    }

    expect(state.phase).toBe("running");
    expect(state.grounded).toBe(true);
    expect(state.obstacles.find((o) => o.id === 99)).toBeUndefined();
  });

  it("buffers a late pre-landing jump and triggers game over on obstacle hit", () => {
    let state = createTinyDashState(() => 0.5);
    state = {
      ...state,
      playerY: GROUND_Y - 8,
      vy: 200,
      grounded: false,
      obstacles: [],
      nextObstacleIn: 999,
    };

    // Tap right before touchdown
    state = jumpRunner(state);
    expect(state.jumpBuffer).toBeGreaterThan(0);
    // Step slightly more than remaining 8px drop -> lands and immediately re-launches
    state = stepTinyDash(state, 0.05, () => 0.5);
    expect(state.grounded).toBe(false);
    expect(state.vy).toBeLessThan(0);

    // Direct obstacle collision ends the run
    const doomed = {
      ...createTinyDashState(() => 0.5),
      obstacles: [{ id: 101, kind: "stump" as const, x: PLAYER_X - 8, w: 28, h: 46 }],
    };
    const afterHit = stepTinyDash(doomed, 0.016, () => 0.5);
    expect(afterHit.phase).toBe("over");
  });
});

describe("TinyDashGame UI", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  afterEach(() => {
    vi.restoreAllMocks();
  });

  it("auto-runs via animation frames, responds to jump controls, and shows game-over + replay", () => {
    const callbacks = new Map<number, FrameRequestCallback>();
    let nextId = 1;
    let now = 1000;
    vi.spyOn(performance, "now").mockImplementation(() => now);
    vi.spyOn(window, "requestAnimationFrame").mockImplementation((cb) => {
      const id = nextId++;
      callbacks.set(id, cb);
      return id;
    });
    vi.spyOn(window, "cancelAnimationFrame").mockImplementation((id) => {
      callbacks.delete(id);
    });

    const onBestChange = vi.fn();
    render(<TinyDashGame reduced={false} onExit={vi.fn()} onBestChange={onBestChange} />);

    const flushFrame = (dtMs = 30) => {
      now += dtMs;
      const entries = Array.from(callbacks.entries());
      callbacks.clear();
      for (const [, cb] of entries) {
        cb(now);
      }
    };

    // Run until starter coins are picked up (~1.4s of runner frames)
    act(() => {
      for (let i = 0; i < 48; i++) {
        flushFrame(30);
      }
    });

    expect(screen.getByTestId("dash-distance").textContent).not.toBe("Distance: 0m");
    expect(screen.getByTestId("dash-coins")).toHaveTextContent("Coins: 3");
    expect(onBestChange).toHaveBeenCalled();

    // Jump via button and keyboard Space
    fireEvent.click(screen.getByRole("button", { name: /Jump/i }));
    fireEvent.keyDown(window, { key: " ", code: "Space" });

    // Advance frames until the runner hits an obstacle cleanly (without jumping over subsequent ones)
    act(() => {
      for (let i = 0; i < 300; i++) {
        if (screen.queryByTestId("dash-final-score")) break;
        flushFrame(40);
      }
    });

    expect(screen.getByTestId("dash-final-score")).toBeInTheDocument();
    expect(screen.getByTestId("dash-final-best").textContent).not.toBe("0");
    expect(Number(localStorage.getItem("wonderloop:best-tiny-dash"))).toBeGreaterThan(0);

    const savedBest = screen.getByTestId("dash-final-best").textContent;
    fireEvent.click(screen.getByRole("button", { name: /Play again/i }));
    expect(screen.getByTestId("dash-distance")).toHaveTextContent("Distance: 0m");
    expect(screen.getByTestId("dash-best")).toHaveTextContent(`Best: ${savedBest}`);
  });
});
