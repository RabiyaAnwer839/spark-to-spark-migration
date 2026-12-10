import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it } from "vitest";
import { challengeForDay } from "@/lib/tiny-challenge";
import { GamesCorner } from "@/components/GamesCorner";

describe("Wonderloop Arcade & Ricochet UI", () => {
  beforeEach(() => {
    localStorage.clear();
  });

  it("renders 'Pick a game.' and the three distinct game entrances with PLAY buttons", () => {
    render(<GamesCorner />);

    expect(screen.getByRole("heading", { name: "Pick a game." })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Ricochet" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Memory Rush" })).toBeInTheDocument();
    expect(screen.getByRole("heading", { name: "Tiny Dash" })).toBeInTheDocument();

    expect(screen.getByRole("button", { name: "Play Ricochet" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play Memory Rush" })).toBeInTheDocument();
    expect(screen.getByRole("button", { name: "Play Tiny Dash" })).toBeInTheDocument();
  });

  it("launches Ricochet on PLAY, accepts aiming and firing shots, and returns to the arcade", async () => {
    render(<GamesCorner />);

    fireEvent.click(screen.getByRole("button", { name: "Play Ricochet" }));

    expect(await screen.findByText(/Level 1 of 6/i)).toBeInTheDocument();
    expect(screen.getByTestId("ricochet-shots")).toHaveTextContent("Shots: 4");
    expect(screen.getByTestId("ricochet-targets")).toHaveTextContent("Targets: 2");

    // Keyboard / button aim and fire
    fireEvent.click(screen.getByRole("button", { name: "Aim right" }));
    fireEvent.click(screen.getByRole("button", { name: /Fire shot/i }));

    expect(screen.getByTestId("ricochet-shots")).toHaveTextContent("Shots: 3");

    // Return to arcade selection
    fireEvent.click(screen.getByRole("button", { name: /All games/i }));
    expect(screen.getByRole("button", { name: "Play Ricochet" })).toBeInTheDocument();
  });

  it("launches Memory Rush on PLAY and returns to the arcade", async () => {
    render(<GamesCorner />);

    fireEvent.click(screen.getByRole("button", { name: "Play Memory Rush" }));

    expect(await screen.findByRole("heading", { name: "Memory Rush" })).toBeInTheDocument();
    expect(screen.getByTestId("memory-round")).toHaveTextContent("Round 1 · 4 pairs");
    expect(screen.getByRole("group", { name: "Memory cards" })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /All games/i }));
    expect(screen.getByRole("button", { name: "Play Memory Rush" })).toBeInTheDocument();
  });

  it("launches Tiny Dash on PLAY and returns to the arcade", async () => {
    render(<GamesCorner />);

    fireEvent.click(screen.getByRole("button", { name: "Play Tiny Dash" }));

    expect(await screen.findByRole("heading", { name: "Tiny Dash" })).toBeInTheDocument();
    expect(screen.getByTestId("dash-pace")).toHaveTextContent("1.0x pace");
    expect(screen.getByRole("button", { name: /Jump/i })).toBeInTheDocument();

    fireEvent.click(screen.getByRole("button", { name: /All games/i }));
    expect(screen.getByRole("button", { name: "Play Tiny Dash" })).toBeInTheDocument();
  });

  it("keeps Today's Tiny Challenge deterministic within the same day", () => {
    expect(challengeForDay("2026-12-09")).toBe(challengeForDay("2026-12-09"));
  });
});
