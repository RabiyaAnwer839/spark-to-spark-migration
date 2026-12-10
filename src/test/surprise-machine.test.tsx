import { act, fireEvent, render, screen } from "@testing-library/react";
import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

vi.mock("@/lib/supabase-safe", () => ({
  hasSupabaseConfig: () => false,
}));

import { MoodProvider } from "@/lib/mood";
import { GENERAL_SURPRISES, MOOD_SURPRISES, pickMoodSurprise } from "@/lib/mood-surprises";
import { MoodSelector } from "@/components/MoodSelector";
import { SurpriseMachine } from "@/components/SurpriseMachine";

function renderWithMood() {
  return render(
    <MoodProvider>
      <MoodSelector />
      <SurpriseMachine dreams={[]} openSignal={0} />
    </MoodProvider>,
  );
}

describe("SurpriseMachine mood connection & stability", () => {
  beforeEach(() => {
    vi.useFakeTimers();
  });

  afterEach(() => {
    vi.useRealTimers();
  });

  it("draws exactly once when openSignal increments and does not loop continuously", () => {
    const { rerender } = render(
      <MoodProvider>
        <SurpriseMachine dreams={[]} openSignal={0} />
      </MoodProvider>,
    );

    expect(screen.getByText(/the machine hums, waiting/i)).toBeInTheDocument();

    rerender(
      <MoodProvider>
        <SurpriseMachine dreams={[]} openSignal={1} />
      </MoodProvider>,
    );

    act(() => {
      vi.advanceTimersByTime(600);
    });
    expect(screen.getByText(/the machine is deciding/i)).toBeInTheDocument();

    act(() => {
      vi.advanceTimersByTime(900);
    });
    expect(screen.getByRole("button", { name: /another one/i })).toBeInTheDocument();
    expect(screen.queryByText(/the machine is deciding/i)).not.toBeInTheDocument();

    // Advancing timers well past several cycles must NOT re-trigger drawing
    act(() => {
      vi.advanceTimersByTime(10_000);
    });
    expect(screen.queryByText(/the machine is deciding/i)).not.toBeInTheDocument();
    expect(screen.getByRole("button", { name: /another one/i })).toBeEnabled();
  });

  it("produces a valid general surprise when no mood is selected", () => {
    renderWithMood();

    expect(screen.getByTestId("surprise-mood-status")).toHaveTextContent(/no mood picked yet/i);
    fireEvent.click(screen.getByRole("button", { name: /pull the lever/i }));

    act(() => {
      vi.advanceTimersByTime(900);
    });

    const leadIn = screen.getByTestId("surprise-lead-in").textContent ?? "";
    const text = screen.getByTestId("surprise-text").textContent ?? "";
    expect(GENERAL_SURPRISES.leadIns).toContain(leadIn);
    expect(GENERAL_SURPRISES.items.map((item) => item.text)).toContain(text);
  });

  it("matches surprises to the selected mood and switches immediately when mood changes", () => {
    renderWithMood();

    // Pick Tired mood in MoodSelector
    fireEvent.click(screen.getByRole("radio", { name: "Tired" }));
    expect(screen.getByTestId("surprise-mood-status")).toHaveTextContent("tuned to: Tired");

    fireEvent.click(screen.getByRole("button", { name: /pull the lever/i }));
    act(() => {
      vi.advanceTimersByTime(900);
    });

    const tiredLeadIn = screen.getByTestId("surprise-lead-in").textContent ?? "";
    const tiredText = screen.getByTestId("surprise-text").textContent ?? "";
    expect(MOOD_SURPRISES.tired.leadIns).toContain(tiredLeadIn);
    expect(MOOD_SURPRISES.tired.items.map((i) => i.text)).toContain(tiredText);

    // Immediately change mood to Chaotic and click Surprise Me ("another one")
    fireEvent.click(screen.getByRole("radio", { name: "Chaotic" }));
    expect(screen.getByTestId("surprise-mood-status")).toHaveTextContent("tuned to: Chaotic");

    fireEvent.click(screen.getByRole("button", { name: /another one/i }));
    act(() => {
      vi.advanceTimersByTime(900);
    });

    const chaoticLeadIn = screen.getByTestId("surprise-lead-in").textContent ?? "";
    const chaoticText = screen.getByTestId("surprise-text").textContent ?? "";
    expect(MOOD_SURPRISES.chaotic.leadIns).toContain(chaoticLeadIn);
    expect(MOOD_SURPRISES.chaotic.items.map((i) => i.text)).toContain(chaoticText);
  });

  it("does not immediately repeat the same surprise on consecutive clicks", () => {
    renderWithMood();
    fireEvent.click(screen.getByRole("radio", { name: "Happy" }));

    let previousText = "";
    for (let i = 0; i < 8; i++) {
      const btn = screen.getByRole("button", {
        name: i === 0 ? /pull the lever/i : /another one/i,
      });
      fireEvent.click(btn);
      act(() => {
        vi.advanceTimersByTime(900);
      });
      const currentText = screen.getByTestId("surprise-text").textContent ?? "";
      expect(MOOD_SURPRISES.happy.items.map((item) => item.text)).toContain(currentText);
      expect(currentText).not.toBe(previousText);
      previousText = currentText;
    }
  });

  it("pickMoodSurprise covers every mood and avoids immediate repeats deterministically", () => {
    const moods = Object.keys(MOOD_SURPRISES) as Array<keyof typeof MOOD_SURPRISES>;
    for (const mood of moods) {
      const first = pickMoodSurprise({ mood, rng: () => 0 });
      const second = pickMoodSurprise({
        mood,
        lastText: first.text,
        lastLeadIn: first.leadIn,
        rng: () => 0,
      });
      expect(first.mood).toBe(mood);
      expect(second.mood).toBe(mood);
      expect(second.text).not.toBe(first.text);
      expect(second.leadIn).not.toBe(first.leadIn);
    }
  });
});
