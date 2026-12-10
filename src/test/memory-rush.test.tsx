import { act, fireEvent, render, screen, within } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";
import {
  clearMismatch,
  endPeek,
  flipMemoryCard,
  getRoundConfig,
  INITIAL_SECONDS,
  startMemoryRush,
  tickMemorySecond,
} from "@/lib/memory-rush";
import { MemoryRushGame } from "@/components/arcade/MemoryRushGame";

function findPairIds(state: ReturnType<typeof startMemoryRush>, pairIndex = 0) {
  const symbols = Array.from(new Set(state.cards.map((c) => c.symbol)));
  const sym = symbols[pairIndex]!;
  return state.cards.filter((c) => c.symbol === sym).map((c) => c.id);
}

describe("Memory Rush pure rules", () => {
  it("starts in peeking phase with 4 pairs and 45 seconds", () => {
    const state = startMemoryRush(() => 0.42);
    expect(state.phase).toBe("peeking");
    expect(state.round).toBe(1);
    expect(state.cards).toHaveLength(8);
    expect(state.timeLeft).toBe(INITIAL_SECONDS);
    expect(state.score).toBe(0);
    expect(state.combo).toBe(0);
  });

  it("does not count down timer while peeking, only while playing", () => {
    const peeking = startMemoryRush(() => 0.3);
    expect(tickMemorySecond(peeking)).toEqual(peeking);

    const playing = endPeek(peeking);
    expect(playing.phase).toBe("playing");
    const ticked = tickMemorySecond(playing);
    expect(ticked.timeLeft).toBe(INITIAL_SECONDS - 1);
    expect(ticked.elapsedSeconds).toBe(1);
  });

  it("builds consecutive combo points and resets combo on mismatch", () => {
    let state = endPeek(startMemoryRush(() => 0.25));
    const [a1, a2] = findPairIds(state, 0);
    const [b1, b2] = findPairIds(state, 1);

    // Match 1 -> +100, combo 1
    state = flipMemoryCard(state, a1!);
    state = flipMemoryCard(state, a2!);
    expect(state.score).toBe(100);
    expect(state.combo).toBe(1);

    // Match 2 -> +150, combo 2
    state = flipMemoryCard(state, b1!);
    state = flipMemoryCard(state, b2!);
    expect(state.score).toBe(250);
    expect(state.combo).toBe(2);
    expect(state.bestCombo).toBe(2);

    // Mismatch resets combo to 0 and records mismatchIds
    const [c1] = findPairIds(state, 2);
    const [d1] = findPairIds(state, 3);
    state = flipMemoryCard(state, c1!);
    state = flipMemoryCard(state, d1!);
    expect(state.combo).toBe(0);
    expect(state.mismatchIds).toEqual([c1, d1]);

    // Clicking another card mid-mismatch snaps mismatch shut and opens new card
    const [, d2] = findPairIds(state, 3);
    state = flipMemoryCard(state, d2!);
    expect(state.mismatchIds).toEqual([]);
    expect(state.flippedIds).toEqual([d2]);

    // Clear helper also closes mismatch cleanly
    const mismatchAgain = flipMemoryCard(state, c1!);
    expect(clearMismatch(mismatchAgain).flippedIds).toEqual([]);
  });

  it("advances rounds with larger grids, bonus time, and faster peeks", () => {
    let state = endPeek(startMemoryRush(() => 0.1));
    for (let i = 0; i < 4; i++) {
      const [id1, id2] = findPairIds(state, i);
      state = flipMemoryCard(state, id1!);
      state = flipMemoryCard(state, id2!);
    }

    expect(state.round).toBe(2);
    expect(state.roundsCleared).toBe(1);
    expect(state.phase).toBe("peeking");
    expect(state.cards).toHaveLength(12);
    expect(state.timeLeft).toBe(INITIAL_SECONDS + 18);
    expect(state.score).toBe(100 + 150 + 200 + 250 + 250);

    expect(getRoundConfig(3).pairs).toBe(8);
    expect(getRoundConfig(4).pairs).toBe(10);
    expect(getRoundConfig(4).cols).toBe(5);
    expect(getRoundConfig(5).peekMs).toBeLessThan(getRoundConfig(4).peekMs);
  });

  it("ends the run with elapsedSeconds when timer reaches 0", () => {
    let state = { ...endPeek(startMemoryRush(() => 0.5)), timeLeft: 1, elapsedSeconds: 44 };
    state = tickMemorySecond(state);
    expect(state.phase).toBe("done");
    expect(state.timeLeft).toBe(0);
    expect(state.elapsedSeconds).toBe(45);
  });
});

describe("MemoryRushGame UI", () => {
  beforeEach(() => {
    localStorage.clear();
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("briefly peeks symbols, flips face-down, scores combos, and persists best on end screen", () => {
    const onBestChange = vi.fn();
    render(<MemoryRushGame reduced={false} onExit={vi.fn()} onBestChange={onBestChange} />);

    const grid = screen.getByRole("group", { name: "Memory cards" });
    const initialButtons = within(grid).getAllByRole("button");
    expect(initialButtons).toHaveLength(8);
    expect(screen.getByTestId("memory-round")).toHaveTextContent("Round 1 · 4 pairs");

    // Capture symbol positions while peeking before they flip face-down
    const indexByLabel = new Map<string, number[]>();
    initialButtons.forEach((btn, idx) => {
      const label = btn.getAttribute("aria-label") ?? "";
      const list = indexByLabel.get(label) ?? [];
      list.push(idx);
      indexByLabel.set(label, list);
      expect(btn).toBeDisabled();
    });

    // Advance past peek duration (2100ms)
    act(() => {
      vi.advanceTimersByTime(2150);
    });

    const hiddenButtons = within(grid).getAllByRole("button");
    expect(hiddenButtons[0]).toHaveAccessibleName("Hidden card 1");
    expect(hiddenButtons[0]).not.toBeDisabled();

    const pairs = Array.from(indexByLabel.values());
    const [p1a, p1b] = pairs[0]!;
    const [p2a, p2b] = pairs[1]!;

    // First match -> +100
    fireEvent.click(within(grid).getAllByRole("button")[p1a!]!);
    fireEvent.click(within(grid).getAllByRole("button")[p1b!]!);
    expect(screen.getByTestId("memory-score")).toHaveTextContent("Score: 100");

    // Second consecutive match -> +150 & combo badge
    fireEvent.click(within(grid).getAllByRole("button")[p2a!]!);
    fireEvent.click(within(grid).getAllByRole("button")[p2b!]!);
    expect(screen.getByTestId("memory-score")).toHaveTextContent("Score: 250");
    expect(screen.getByTestId("memory-combo")).toHaveTextContent("2x combo");
    expect(onBestChange).toHaveBeenCalledWith(250);

    // Mismatch resets combo and flips back down after 550ms
    const [p3a] = pairs[2]!;
    const [p4a] = pairs[3]!;
    fireEvent.click(within(grid).getAllByRole("button")[p3a!]!);
    fireEvent.click(within(grid).getAllByRole("button")[p4a!]!);
    expect(screen.queryByTestId("memory-combo")).not.toBeInTheDocument();
    expect(within(grid).getAllByRole("button")[p3a!]).toHaveClass("bg-rose-100");

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(within(grid).getAllByRole("button")[p3a!]).toHaveAccessibleName(
      `Hidden card ${p3a! + 1}`,
    );

    // Run remaining clock to 0 to verify End screen + best score + replay
    act(() => {
      vi.advanceTimersByTime(45_000);
    });

    expect(screen.getByTestId("memory-final-score")).toHaveTextContent("250 pts");
    expect(screen.getByTestId("memory-final-time")).toHaveTextContent("45s");
    expect(screen.getByTestId("memory-final-best")).toHaveTextContent("250");
    expect(localStorage.getItem("wonderloop:best-memory-rush")).toBe("250");

    // Replay resets score & grid while keeping best score
    fireEvent.click(screen.getByRole("button", { name: /Play again/i }));
    expect(screen.getByTestId("memory-score")).toHaveTextContent("Score: 0");
    expect(screen.getByTestId("memory-best")).toHaveTextContent("Best: 250");
    expect(screen.getByTestId("memory-round")).toHaveTextContent("Round 1 · 4 pairs");
  });

  it("omits pop-in animations when reduced motion is enabled", () => {
    render(<MemoryRushGame reduced={true} onExit={vi.fn()} />);
    const grid = screen.getByRole("group", { name: "Memory cards" });
    const firstFace = within(grid).getAllByRole("button")[0]?.querySelector("div");
    expect(firstFace).not.toHaveClass("anim-pop-in");
  });
});
