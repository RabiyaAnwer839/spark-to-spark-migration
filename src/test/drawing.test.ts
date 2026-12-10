import { describe, it, expect, vi } from "vitest";
import {
  addStroke,
  canvasToShareableJpeg,
  clear,
  DRAWING_MAX_BYTES,
  emptyHistory,
  isBlank,
  redo,
  undo,
  validateShareableJpeg,
  type Stroke,
} from "@/lib/drawing";

const s = (n: number): Stroke => ({ tool: "brush", color: "#000", size: 4, points: [[n, n]] });

describe("drawing history", () => {
  it("undo removes the last stroke and redo brings it back", () => {
    let h = addStroke(addStroke(emptyHistory(), s(1)), s(2));
    h = undo(h);
    expect(h.strokes).toEqual([s(1)]);
    h = redo(h);
    expect(h.strokes).toEqual([s(1), s(2)]);
  });

  it("a new stroke after undo drops the redo stack", () => {
    let h = undo(addStroke(addStroke(emptyHistory(), s(1)), s(2)));
    h = addStroke(h, s(3));
    expect(h.redo).toHaveLength(0);
    expect(redo(h).strokes).toEqual([s(1), s(3)]);
  });

  it("clear empties the page and undo brings the drawing back", () => {
    let h = addStroke(addStroke(emptyHistory(), s(1)), s(2));
    h = clear(h);
    expect(isBlank(h.strokes)).toBe(true);
    h = undo(h);
    expect(h.strokes).toEqual([s(1), s(2)]);
  });
});

describe("drawing JPEG sharing validation", () => {
  it("rejects SVG, HTML, PNG, and oversized payloads", () => {
    expect(validateShareableJpeg("data:image/svg+xml,<svg></svg>")).toEqual({
      ok: false,
      reason: "invalid-format",
    });
    expect(validateShareableJpeg("data:image/png;base64,abc")).toEqual({
      ok: false,
      reason: "invalid-format",
    });
    expect(validateShareableJpeg("<script>alert(1)</script>")).toEqual({
      ok: false,
      reason: "invalid-format",
    });
    const tooBig = `data:image/jpeg;base64,${"a".repeat(DRAWING_MAX_BYTES)}`;
    expect(validateShareableJpeg(tooBig)).toEqual({
      ok: false,
      reason: "too-large",
    });
  });

  it("accepts a valid JPEG data URL under the byte limit", () => {
    const valid = "data:image/jpeg;base64,/9j/4AAQSkZJRgABAQAAAQABAAD/";
    expect(validateShareableJpeg(valid)).toEqual({ ok: true, dataUrl: valid });
  });

  it("steps down JPEG quality until the payload fits under the limit", () => {
    const toDataURL = vi
      .fn()
      .mockReturnValueOnce(`data:image/jpeg;base64,${"a".repeat(300)}`)
      .mockReturnValueOnce(`data:image/jpeg;base64,${"a".repeat(50)}`);
    const fakeCanvas = { toDataURL } as unknown as HTMLCanvasElement;

    const result = canvasToShareableJpeg(fakeCanvas, 120);
    expect(result).toEqual({
      ok: true,
      dataUrl: `data:image/jpeg;base64,${"a".repeat(50)}`,
    });
    expect(toDataURL).toHaveBeenCalledTimes(2);
    expect(toDataURL).toHaveBeenNthCalledWith(1, "image/jpeg", 0.85);
    expect(toDataURL).toHaveBeenNthCalledWith(2, "image/jpeg", 0.72);
  });
});

