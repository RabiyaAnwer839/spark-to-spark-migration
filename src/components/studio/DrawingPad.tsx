import { useCallback, useEffect, useRef, useState } from 'react';
import { Brush, Eraser, Undo2, Redo2, Trash2, Save, Download } from 'lucide-react';
import { addStroke, clear, emptyHistory, isBlank, paintStrokes, redo, undo, type History, type Stroke, type Tool } from '@/lib/drawing';
import { readLocal, writeLocal } from '@/lib/local-store';
import { downloadCanvas } from '@/lib/download';
import { StudioButton, SavedNote } from './StudioButton';

const W = 900;
const H = 600;
const KEY = 'wonderloop:studio-drawing';
const COLORS = ['#2E2A22', '#C96F42', '#EFB63E', '#5E8C58', '#568E99', '#BE5D4C', '#A9885C'];
const SIZES = [4, 10, 22];

export function DrawingPad({ reduced, onSuccess }: { reduced: boolean; onSuccess: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const live = useRef<Stroke | null>(null);
  const [history, setHistory] = useState<History>(emptyHistory);
  const [tool, setTool] = useState<Tool>('brush');
  const [color, setColor] = useState(COLORS[1] ?? '#C96F42');
  const [size, setSize] = useState(SIZES[1] ?? 10);
  const [saved, setSaved] = useState<'idle' | 'saved' | 'failed'>('idle');

  const repaint = useCallback((strokes: Stroke[]) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    paintStrokes(ctx, live.current ? [...strokes, live.current] : strokes, W, H);
  }, []);

  useEffect(() => repaint(history.strokes), [history, repaint]);

  useEffect(() => {
    const prev = readLocal<Stroke[]>(KEY);
    if (prev && Array.isArray(prev)) setHistory({ strokes: prev, redo: [] });
  }, []);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = { tool, color, size: tool === 'eraser' ? size * 2 : size, points: [toCanvas(e)] };
    setSaved('idle');
    repaint(history.strokes);
  };
  const move = (e: React.PointerEvent<HTMLCanvasElement>) => {
    if (!live.current) return;
    live.current.points.push(toCanvas(e));
    repaint(history.strokes);
  };
  const up = () => {
    const s = live.current;
    live.current = null;
    if (s) setHistory((h) => addStroke(h, s));
  };

  const save = () => {
    const ok = writeLocal(KEY, history.strokes);
    setSaved(ok ? 'saved' : 'failed');
    if (ok) onSuccess();
  };
  const download = () => {
    if (canvasRef.current) downloadCanvas(canvasRef.current, 'wonderloop-drawing.png');
  };

  const blank = isBlank(history.strokes);

  return (
    <div className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-4 sm:p-6 shadow-chunk">
      <div className="flex items-baseline justify-between gap-3 mb-3">
        <h3 className="font-doodle font-bold text-3xl text-ink-900">draw something</h3>
        <SavedNote show={saved === 'saved'} reduced={reduced}>pinned to the studio wall ✓</SavedNote>
        <SavedNote show={saved === 'failed'} reduced={reduced}>the wall is full — try downloading instead</SavedNote>
      </div>

      {/* tools: wraps on desktop, one swipeable row on phones */}
      <div className="flex items-center gap-2 overflow-x-auto pb-2 -mx-1 px-1 sm:flex-wrap sm:overflow-visible" role="toolbar" aria-label="Drawing tools">
        <div className="flex shrink-0 rounded-full border-2 border-ink-800/15 p-0.5">
          {([['brush', Brush, 'Brush'], ['eraser', Eraser, 'Eraser']] as const).map(([id, Icon, label]) => (
            <button
              key={id}
              type="button"
              aria-pressed={tool === id}
              aria-label={label}
              onClick={() => setTool(id)}
              className={`w-9 h-9 inline-flex items-center justify-center rounded-full transition-colors ${tool === id ? 'bg-ink-800 text-cream-50' : 'text-ink-600 hover:bg-cream-200'}`}
            >
              <Icon className="w-4 h-4" />
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1.5 px-1" role="radiogroup" aria-label="Color">
          {COLORS.map((c) => (
            <button
              key={c}
              type="button"
              role="radio"
              aria-checked={color === c}
              aria-label={`Color ${c}`}
              onClick={() => { setColor(c); setTool('brush'); }}
              className={`w-7 h-7 rounded-full border-2 transition-transform hover:scale-110 ${color === c && tool === 'brush' ? 'border-ink-800 scale-110' : 'border-ink-800/10'}`}
              style={{ backgroundColor: c }}
            />
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 px-1" role="radiogroup" aria-label="Brush size">
          {SIZES.map((s) => (
            <button
              key={s}
              type="button"
              role="radio"
              aria-checked={size === s}
              aria-label={`Size ${s}`}
              onClick={() => setSize(s)}
              className={`w-9 h-9 inline-flex items-center justify-center rounded-full ${size === s ? 'bg-cream-300' : 'hover:bg-cream-200'}`}
            >
              <span className="rounded-full bg-ink-800" style={{ width: 4 + s / 2.4, height: 4 + s / 2.4 }} />
            </button>
          ))}
        </div>

        <div className="flex shrink-0 items-center gap-1 sm:ml-auto">
          <StudioButton aria-label="Undo" onClick={() => setHistory(undo)} disabled={history.strokes.length === 0} className="px-2.5!">
            <Undo2 className="w-4 h-4" />
          </StudioButton>
          <StudioButton aria-label="Redo" onClick={() => setHistory(redo)} disabled={history.redo.length === 0} className="px-2.5!">
            <Redo2 className="w-4 h-4" />
          </StudioButton>
          <StudioButton aria-label="Clear" onClick={() => setHistory(clear)} disabled={blank} className="px-2.5!">
            <Trash2 className="w-4 h-4" />
          </StudioButton>
        </div>
      </div>

      <canvas
        ref={canvasRef}
        width={W}
        height={H}
        aria-label="Drawing paper"
        onPointerDown={down}
        onPointerMove={move}
        onPointerUp={up}
        onPointerCancel={up}
        className={`mt-2 block w-full aspect-3/2 rounded-2xl border-2 border-ink-800/15 bg-cream-50 touch-none ${tool === 'eraser' ? 'cursor-cell' : 'cursor-crosshair'}`}
      />

      <div className="mt-4 flex flex-wrap gap-2 justify-end">
        <StudioButton tone="soft" onClick={save} disabled={blank}>
          <Save className="w-4 h-4" /> Save Drawing
        </StudioButton>
        <StudioButton tone="main" onClick={download} disabled={blank}>
          <Download className="w-4 h-4" /> Download
        </StudioButton>
      </div>
    </div>
  );
}
