import { useEffect, useRef, useState } from 'react';
import { Download } from 'lucide-react';
import { BACKDROPS, STAMPS, POSTCARD_MAX, drawPostcard, type Backdrop, type Stamp } from '@/lib/postcard';
import { downloadCanvas } from '@/lib/download';
import { StudioButton, SavedNote } from './StudioButton';

export function PostcardMaker({ reduced, onSuccess }: { reduced: boolean; onSuccess: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [backdrop, setBackdrop] = useState<Backdrop>('meadow');
  const [stamp, setStamp] = useState<Stamp>('star');
  const [message, setMessage] = useState('');
  const [fontsReady, setFontsReady] = useState(0);
  const [sent, setSent] = useState(false);

  // the canvas needs the hand-lettered font loaded before it can use it
  useEffect(() => {
    document.fonts?.load('46px Gaegu').then(() => setFontsReady((n) => n + 1)).catch(() => {});
  }, []);

  useEffect(() => {
    if (canvasRef.current) drawPostcard(canvasRef.current, { backdrop, stamp, message });
  }, [backdrop, stamp, message, fontsReady]);

  const download = () => {
    if (!canvasRef.current) return;
    downloadCanvas(canvasRef.current, 'wonderloop-postcard.png');
    setSent(true);
    onSuccess();
  };

  return (
    <div className="bg-cream-100 border-2 border-ink-800/15 rounded-[2rem] p-5 sm:p-6 shadow-chunk h-full flex flex-col">
      <h3 className="font-doodle font-bold text-3xl text-ink-900">make a postcard</h3>

      <canvas
        ref={canvasRef}
        role="img"
        aria-label={`Postcard preview: ${backdrop} with a ${stamp} stamp`}
        className={`mt-3 w-full aspect-3/2 rounded-xl border-2 border-ink-800/15 ${reduced ? '' : 'transition-transform duration-300 hover:-rotate-1'}`}
      />

      <fieldset className="mt-4">
        <legend className="font-doodle text-lg text-ink-600">picture</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {BACKDROPS.map((b) => (
            <button
              key={b.id}
              type="button"
              aria-pressed={backdrop === b.id}
              onClick={() => setBackdrop(b.id)}
              className={`inline-flex items-center gap-1.5 text-sm font-bold px-3 py-1.5 rounded-full border-2 transition-colors ${backdrop === b.id ? 'border-ink-800 bg-cream-50' : 'border-ink-800/10 hover:bg-cream-200'}`}
            >
              <span className="w-3.5 h-3.5 rounded-full" style={{ backgroundColor: b.swatch }} aria-hidden="true" />
              {b.label}
            </button>
          ))}
        </div>
      </fieldset>

      <fieldset className="mt-3">
        <legend className="font-doodle text-lg text-ink-600">stamp</legend>
        <div className="mt-1 flex flex-wrap gap-2">
          {STAMPS.map((s) => (
            <button
              key={s.id}
              type="button"
              aria-pressed={stamp === s.id}
              onClick={() => setStamp(s.id)}
              className={`text-sm font-bold px-3 py-1.5 rounded-full border-2 border-dashed transition-colors ${stamp === s.id ? 'border-ink-800 bg-cream-50' : 'border-ink-800/20 hover:bg-cream-200'}`}
            >
              {s.label}
            </button>
          ))}
        </div>
      </fieldset>

      <label htmlFor="postcard-message" className="mt-3 font-doodle text-lg text-ink-600">message</label>
      <input
        id="postcard-message"
        value={message}
        maxLength={POSTCARD_MAX}
        onChange={(e) => { setMessage(e.target.value); setSent(false); }}
        placeholder="wish you were here…"
        className="mt-1 w-full rounded-full border-2 border-ink-800/15 bg-cream-50 px-4 py-2.5 text-ink-800 placeholder:text-ink-400 focus:border-terra-400 outline-hidden"
      />

      <div className="mt-4 flex flex-wrap items-center gap-3">
        <StudioButton tone="main" onClick={download}>
          <Download className="w-4 h-4" /> Download Postcard
        </StudioButton>
        <SavedNote show={sent} reduced={reduced}>stamped and sent ✓</SavedNote>
      </div>
    </div>
  );
}
