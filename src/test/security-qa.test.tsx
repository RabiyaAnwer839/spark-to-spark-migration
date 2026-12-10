import { fireEvent, render, screen } from "@testing-library/react";
import { beforeEach, describe, expect, it, vi } from "vitest";
import {
  ANONYMOUS,
  cleanTextInput,
  displayName,
  parseSafetyPrefs,
  safePublicName,
} from "@/lib/community";
import { DRAWING_MAX_BYTES, validateShareableJpeg } from "@/lib/drawing";
import { clearRateLimitBuckets, consumeRateLimit } from "@/lib/rate-limit";
import { Header } from "@/components/Header";
import { Hero } from "@/components/Hero";
import { DreamJar } from "@/components/DreamJar";
import { RicochetGame } from "@/components/arcade/RicochetGame";
import { MoodProvider } from "@/lib/mood";

describe("Security, sanitization, privacy, rate limiting, and accessibility QA", () => {
  beforeEach(() => {
    localStorage.clear();
    clearRateLimitBuckets();
  });

  describe("drawing JPEG payload validation", () => {
    it("accepts valid base64 JPEG data URLs under the limit", () => {
      const valid = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQEASABIAAD/2w==";
      expect(validateShareableJpeg(valid)).toEqual({ ok: true, dataUrl: valid });
    });

    it("rejects non-JPEG formats, SVG, empty payloads, invalid base64, and oversized data", () => {
      expect(validateShareableJpeg("data:image/svg+xml;base64,PHN2Zz4=")).toEqual({
        ok: false,
        reason: "invalid-format",
      });
      expect(validateShareableJpeg("data:image/jpeg;base64,")).toEqual({
        ok: false,
        reason: "invalid-format",
      });
      expect(validateShareableJpeg("data:image/jpeg;base64,<script>alert(1)</script>")).toEqual({
        ok: false,
        reason: "invalid-format",
      });
      expect(validateShareableJpeg("https://example.com/evil.jpg")).toEqual({
        ok: false,
        reason: "invalid-format",
      });

      const oversized = `data:image/jpeg;base64,${"A".repeat(DRAWING_MAX_BYTES)}`;
      expect(validateShareableJpeg(oversized)).toEqual({
        ok: false,
        reason: "too-large",
      });
    });
  });

  describe("input sanitization, anonymity, and resilient local storage parsing", () => {
    it("strips invisible control characters, trims whitespace, and caps length", () => {
      const dirty = "  \u0000hello\u200B world\u0007\uFEFF  ";
      expect(cleanTextInput(dirty, 40)).toBe("hello world");
      expect(cleanTextInput("abcdef", 4)).toBe("abcd");
      expect(cleanTextInput(null, 40)).toBe("");
    });

    it("never leaks private creator names when name_shared is false or blank", () => {
      expect(displayName("SecretName", false)).toBe(ANONYMOUS);
      expect(displayName("\u200B   \u0000", true)).toBe(ANONYMOUS);
      expect(displayName("  Lina  ", true)).toBe("Lina");
      expect(safePublicName("\u0007  ")).toBe(ANONYMOUS);
    });

    it("recovers safely from corrupted safety preference objects", () => {
      expect(parseSafetyPrefs(null)).toEqual({ hidden: [], blocked: [] });
      expect(parseSafetyPrefs("corrupted")).toEqual({ hidden: [], blocked: [] });
      expect(
        parseSafetyPrefs({
          hidden: ["dream:1", 42, null, "wish:2"],
          blocked: { not: "an-array" },
        }),
      ).toEqual({
        hidden: ["dream:1", "wish:2"],
        blocked: [],
      });
    });
  });

  describe("client-side rate limiter", () => {
    it("throttles rapid consecutive calls and burst spam, then recovers after the window", () => {
      const opts = { minIntervalMs: 5000, maxPerMinute: 3 };
      const t0 = 1_000_000;

      expect(consumeRateLimit("public-dream", opts, t0).allowed).toBe(true);
      // Inside 5s cooldown -> blocked
      const immediate = consumeRateLimit("public-dream", opts, t0 + 1000);
      expect(immediate.allowed).toBe(false);
      expect(immediate.retryAfterMs).toBe(4000);

      // Next allowed spacing
      expect(consumeRateLimit("public-dream", opts, t0 + 6000).allowed).toBe(true);
      expect(consumeRateLimit("public-dream", opts, t0 + 12_000).allowed).toBe(true);

      // 4th attempt within 60s hits burst cap
      expect(consumeRateLimit("public-dream", opts, t0 + 18_000).allowed).toBe(false);

      // After 60s window expires, allowed again
      expect(consumeRateLimit("public-dream", opts, t0 + 61_000).allowed).toBe(true);
    });
  });

  describe("keyboard, touch, and UI interaction fixes", () => {
    it("does not fire a Ricochet shot when pressing Enter or Space on focused toolbar buttons", () => {
      const onExit = vi.fn();
      render(<RicochetGame reduced={false} onExit={onExit} />);

      expect(screen.getByTestId("ricochet-shots")).toHaveTextContent("Shots: 4");

      const allGamesBtn = screen.getByRole("button", { name: /All games/i });
      allGamesBtn.focus();
      fireEvent.keyDown(allGamesBtn, { key: "Enter" });
      fireEvent.keyDown(allGamesBtn, { key: " " });
      expect(screen.getByTestId("ricochet-shots")).toHaveTextContent("Shots: 4");

      // Focusing the canvas itself and pressing Space DOES fire a shot
      const canvas = screen.getByLabelText(/Ricochet arena/i);
      canvas.focus();
      fireEvent.keyDown(canvas, { key: " " });
      expect(screen.getByTestId("ricochet-shots")).toHaveTextContent("Shots: 3");
    });

    it("activates Hero Pip and Moss creature buttons on click/tap", () => {
      render(
        <MoodProvider>
          <Hero onSurprise={() => {}} />
        </MoodProvider>,
      );

      const pipBtn = screen.getByRole("button", { name: /Pip, a small yellow bird/i });
      const mossBtn = screen.getByRole("button", { name: /Moss, a sleepy round friend/i });

      fireEvent.click(pipBtn);
      expect(pipBtn.className).toContain("anim-bob");

      fireEvent.click(mossBtn);
      expect(mossBtn.className).toContain("anim-sway");
    });

    it("closes the Header mobile menu on Escape and closes unfolded DreamJar notes on Escape", () => {
      render(
        <>
          <Header
            highContrast={false}
            onToggleContrast={() => {}}
            reduced={false}
            onToggleReduced={() => {}}
          />
          <DreamJar
            dreams={[
              {
                id: "d-esc",
                name: "Anonymous",
                name_shared: false,
                message: "fly a kite in April",
                color: "sky",
                created_at: "2026-03-01T10:00:00Z",
              },
            ]}
            dbAvailable={true}
          />
        </>,
      );

      const menuBtn = screen.getByRole("button", { name: /Open menu/i });
      fireEvent.click(menuBtn);
      expect(screen.getByRole("navigation", { name: "Mobile" })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("navigation", { name: "Mobile" })).not.toBeInTheDocument();

      fireEvent.click(
        screen.getByRole("button", { name: /Dream from Anonymous: fly a kite in April/i }),
      );
      expect(screen.getByRole("region", { name: "Selected dream" })).toBeInTheDocument();

      fireEvent.keyDown(window, { key: "Escape" });
      expect(screen.queryByRole("region", { name: "Selected dream" })).not.toBeInTheDocument();
    });
  });
});
