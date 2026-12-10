import { useCallback, useEffect, useRef, useState } from 'react';
import { Brush, Eraser, Undo2, Redo2, Trash2, Save, Download, Share2, Loader2 } from 'lucide-react';
import {
  addStroke,
  canvasToShareableJpeg,
  clear,
  DRAWING_MAX_BYTES,
  emptyHistory,
  isBlank,
  paintStrokes,
  redo,
  undo,
  type History,
  type Stroke,
  type Tool,
} from '@/lib/drawing';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { displayName, safePublicName } from '@/lib/community';
import { announceShared } from '@/lib/community-bus';
import { readLocal, writeLocal } from '@/lib/local-store';
import { consumeRateLimit } from '@/lib/rate-limit';
import { downloadCanvas } from '@/lib/download';
import { ShareChoice, useShareChoice } from '@/components/community/ShareChoice';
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
  const [share, setShare] = useShareChoice(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'saved-local' | 'shared' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

  const repaint = useCallback((strokes: Stroke[]) => {
    const ctx = canvasRef.current?.getContext('2d');
    if (!ctx) return;
    paintStrokes(ctx, live.current ? [...strokes, live.current] : strokes, W, H);
  }, []);

  useEffect(() => repaint(history.strokes), [history, repaint]);

  useEffect(() => {
    const prev = readLocal<unknown>(KEY);
    if (Array.isArray(prev)) {
      const valid = prev.filter(
        (s): s is Stroke =>
          Boolean(s && typeof s === 'object' && Array.isArray((s as Stroke).points) && typeof (s as Stroke).tool === 'string'),
      );
      setHistory({ strokes: valid, redo: [] });
    }
  }, []);

  const toCanvas = (e: React.PointerEvent<HTMLCanvasElement>): [number, number] => {
    const r = e.currentTarget.getBoundingClientRect();
    return [Math.round(((e.clientX - r.left) / r.width) * W), Math.round(((e.clientY - r.top) / r.height) * H)];
  };

  const down = (e: React.PointerEvent<HTMLCanvasElement>) => {
    e.preventDefault();
    e.currentTarget.setPointerCapture(e.pointerId);
    live.current = { tool, color, size: tool === 'eraser' ? size * 2 : size, points: [toCanvas(e)] };
    setStatus('idle');
    setErrorMsg(null);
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

  const save = async () => {
    setErrorMsg(null);
    if (!share.isPublic) {
      const ok = writeLocal(KEY, history.strokes);
      if (!ok) {
        setStatus('error');
        setErrorMsg('the studio wall is full — try downloading instead.');
        return;
      }
      setStatus('saved-local');
      onSuccess();
      return;
    }

    const canvas = canvasRef.current;
    if (!canvas) return;
    const jpeg = canvasToShareableJpeg(canvas, DRAWING_MAX_BYTES);
    if (!jpeg.ok) {
      setStatus('error');
      setErrorMsg(
        jpeg.reason === 'too-large'
          ? 'this drawing is a bit too detailed for the square wall (over 200KB) — try simplifying a little or download it instead.'
          : 'could not prepare a JPEG for sharing — try downloading instead.',
      );
      return;
    }

    if (!hasSupabaseConfig()) {
      setStatus('error');
      setErrorMsg("the town square isn't connected right now — switch to Private to keep it in this browser.");
      return;
    }

    const limit = consumeRateLimit('public-drawing', { minIntervalMs: 5000, maxPerMinute: 6 });
    if (!limit.allowed) {
      setStatus('error');
      setErrorMsg('slow down a breath — give the studio wall a few seconds between shared drawings.');
      return;
    }

    setStatus('saving');
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const by = displayName(share.name, share.showName);
      const { data, error } = await supabase
        .from('shared_drawings')
        .insert({ image: jpeg.dataUrl, name: by })
        .select()
        .single();

      if (error || !data) {
        setStatus('error');
        setErrorMsg("couldn't hang your drawing in the square just now — try again in a moment.");
        return;
      }

      writeLocal(KEY, history.strokes);
      announceShared({
        kind: 'drawing',
        id: data.id,
        by: safePublicName(data.name),
        text: '',
        image: data.image,
        created_at: data.created_at,
      });
      setStatus('shared');
      onSuccess();
    } catch {
      setStatus('error');
      setErrorMsg("couldn't hang your drawing in the square just now — try again in a moment.");
    }
  };

  const download = () => {
    if (canvasRef.current) downloadCanvas(canvasRef.current, 'wonderloop-drawing.png');
  };

  const blank = isBlank(history.strokes);

  return (
    <div className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-4 sm:p-6 shadow-chunk">
      <div className="flex flex-wrap items-baseline justify-between gap-3 mb-3">
        <h3 className="font-doodle font-bold text-3xl text-ink-900">draw something</h3>
        <SavedNote show={status === 'saved-local'} reduced={reduced}>pinned privately to the studio wall ✓</SavedNote>
        <SavedNote show={status === 'shared'} reduced={reduced}>hung in the town square ✓</SavedNote>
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

      <ShareChoice id="drawing" value={share} onChange={(v) => { setShare(v); setStatus('idle'); setErrorMsg(null); }} />

      <div className="mt-4 flex flex-wrap gap-2 justify-end">
        <StudioButton tone="soft" onClick={save} disabled={blank || status === 'saving'}>
          {status === 'saving' ? (
            <Loader2 className={`w-4 h-4 ${reduced ? '' : 'animate-spin'}`} />
          ) : share.isPublic ? (
            <Share2 className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {status === 'saving' ? 'Sharing…' : share.isPublic ? 'Share to Square' : 'Save Drawing'}
        </StudioButton>
        <StudioButton tone="main" onClick={download} disabled={blank}>
          <Download className="w-4 h-4" /> Download
        </StudioButton>
      </div>
      {status === 'error' && errorMsg && (
        <p role="alert" className="mt-3 text-right text-sm font-semibold text-rose-600">{errorMsg}</p>
      )}
    </div>
  );
}
