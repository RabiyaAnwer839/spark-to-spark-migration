/** Stroke history for the studio drawing pad: pure, so undo/redo/clear are testable. */

export type Tool = 'brush' | 'eraser' | 'clear';

export interface Stroke {
  tool: Tool;
  color: string;
  size: number;
  points: [number, number][];
}

export interface History {
  strokes: Stroke[];
  redo: Stroke[];
}

export const emptyHistory = (): History => ({ strokes: [], redo: [] });

/** A finished stroke joins the drawing and wipes the redo stack. */
export function addStroke(h: History, s: Stroke): History {
  if (s.points.length === 0) return h;
  return { strokes: [...h.strokes, s], redo: [] };
}

export function undo(h: History): History {
  const last = h.strokes[h.strokes.length - 1];
  if (!last) return h;
  return { strokes: h.strokes.slice(0, -1), redo: [...h.redo, last] };
}

export function redo(h: History): History {
  const next = h.redo[h.redo.length - 1];
  if (!next) return h;
  return { strokes: [...h.strokes, next], redo: h.redo.slice(0, -1) };
}

/** Clearing is a step in the history, so Undo brings the drawing back. */
export function clear(h: History): History {
  if (isBlank(h.strokes)) return h;
  return { strokes: [...h.strokes, { tool: 'clear', color: '', size: 0, points: [[0, 0]] }], redo: [] };
}

/** True when nothing would show on the page. */
export function isBlank(strokes: Stroke[]): boolean {
  const last = strokes[strokes.length - 1];
  return !last || last.tool === 'clear';
}

export const PAPER = '#FDFAF4';

export function paintStrokes(ctx: CanvasRenderingContext2D, strokes: Stroke[], w: number, h: number) {
  ctx.fillStyle = PAPER;
  ctx.fillRect(0, 0, w, h);
  ctx.lineCap = 'round';
  ctx.lineJoin = 'round';
  for (const s of strokes) {
    if (s.tool === 'clear') {
      ctx.fillStyle = PAPER;
      ctx.fillRect(0, 0, w, h);
      continue;
    }
    ctx.strokeStyle = s.tool === 'eraser' ? PAPER : s.color;
    ctx.fillStyle = ctx.strokeStyle;
    ctx.lineWidth = s.size;
    const [first, ...rest] = s.points;
    if (!first) continue;
    if (rest.length === 0) {
      ctx.beginPath();
      ctx.arc(first[0], first[1], s.size / 2, 0, Math.PI * 2);
      ctx.fill();
      continue;
    }
    ctx.beginPath();
    ctx.moveTo(first[0], first[1]);
    for (const [x, y] of rest) ctx.lineTo(x, y);
    ctx.stroke();
  }
}
