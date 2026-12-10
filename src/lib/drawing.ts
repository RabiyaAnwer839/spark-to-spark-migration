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

export const DRAWING_MAX_BYTES = 200_000;
const JPEG_PREFIX = 'data:image/jpeg;base64,';

export type JpegShareResult =
  | { ok: true; dataUrl: string }
  | { ok: false; reason: 'invalid-format' | 'too-large' };

const BASE64_BODY_RE = /^[A-Za-z0-9+/]+={0,2}$/;

export function validateShareableJpeg(
  dataUrl: string,
  maxLength = DRAWING_MAX_BYTES,
): JpegShareResult {
  if (typeof dataUrl !== 'string' || !dataUrl.startsWith(JPEG_PREFIX)) {
    return { ok: false, reason: 'invalid-format' };
  }
  if (dataUrl.length > maxLength) {
    return { ok: false, reason: 'too-large' };
  }
  const body = dataUrl.slice(JPEG_PREFIX.length);
  if (!body || !BASE64_BODY_RE.test(body)) {
    return { ok: false, reason: 'invalid-format' };
  }
  return { ok: true, dataUrl };
}

/** Converts a canvas to a JPEG data URL respecting the database size limit. */
export function canvasToShareableJpeg(
  canvas: HTMLCanvasElement,
  maxLength = DRAWING_MAX_BYTES,
): JpegShareResult {
  const qualities = [0.85, 0.72, 0.58, 0.42];
  let lastResult: JpegShareResult = { ok: false, reason: 'invalid-format' };
  for (const q of qualities) {
    const dataUrl = canvas.toDataURL('image/jpeg', q);
    const res = validateShareableJpeg(dataUrl, maxLength);
    if (res.ok) return res;
    lastResult = res;
    if (res.reason === 'invalid-format') return res;
  }
  return lastResult;
}

