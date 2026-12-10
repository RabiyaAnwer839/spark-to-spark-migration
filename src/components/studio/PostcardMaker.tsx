import { useEffect, useRef, useState } from 'react';
import { Download, Loader2, Save, Share2 } from 'lucide-react';
import { BACKDROPS, STAMPS, POSTCARD_MAX, drawPostcard, type Backdrop, type Stamp } from '@/lib/postcard';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { cleanTextInput, displayName, safePublicName } from '@/lib/community';
import { announceShared } from '@/lib/community-bus';
import { readLocal, writeLocal } from '@/lib/local-store';
import { consumeRateLimit } from '@/lib/rate-limit';
import { downloadCanvas } from '@/lib/download';
import { ShareChoice, useShareChoice } from '@/components/community/ShareChoice';
import { StudioButton, SavedNote } from './StudioButton';

const PRIVATE_POSTCARDS_KEY = 'wonderloop:private-postcards';

interface PrivatePostcard {
  id: string;
  backdrop: Backdrop;
  stamp: Stamp;
  message: string;
  created_at: string;
}

export function PostcardMaker({ reduced, onSuccess }: { reduced: boolean; onSuccess: () => void }) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const [backdrop, setBackdrop] = useState<Backdrop>('meadow');
  const [stamp, setStamp] = useState<Stamp>('star');
  const [message, setMessage] = useState('');
  const [fontsReady, setFontsReady] = useState(0);
  const [share, setShare] = useShareChoice(false);
  const [status, setStatus] = useState<'idle' | 'saving' | 'downloaded' | 'saved-local' | 'shared' | 'error'>('idle');
  const [errorMsg, setErrorMsg] = useState<string | null>(null);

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
    setStatus('downloaded');
    setErrorMsg(null);
    onSuccess();
  };

  const saveOrShare = async () => {
    setErrorMsg(null);
    const trimmed = cleanTextInput(message, POSTCARD_MAX);

    if (!share.isPublic) {
      const existingRaw = readLocal<unknown>(PRIVATE_POSTCARDS_KEY);
      const existing = Array.isArray(existingRaw)
        ? existingRaw.filter((p): p is PrivatePostcard => Boolean(p && typeof p === 'object' && typeof (p as PrivatePostcard).id === 'string'))
        : [];
      const next: PrivatePostcard[] = [
        {
          id: `private-postcard-${Date.now()}`,
          backdrop,
          stamp,
          message: trimmed,
          created_at: new Date().toISOString(),
        },
        ...existing,
      ].slice(0, 20);
      if (!writeLocal(PRIVATE_POSTCARDS_KEY, next)) {
        setStatus('error');
        setErrorMsg('browser storage is full — try downloading your postcard instead.');
        return;
      }
      setStatus('saved-local');
      onSuccess();
      return;
    }

    if (!hasSupabaseConfig()) {
      setStatus('error');
      setErrorMsg("the town square isn't connected right now — switch to Private to keep it in this browser.");
      return;
    }

    const limit = consumeRateLimit('public-postcard', { minIntervalMs: 5000, maxPerMinute: 6 });
    if (!limit.allowed) {
      setStatus('error');
      setErrorMsg('slow down a breath — give the mail snail a few seconds between postcards.');
      return;
    }

    setStatus('saving');
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const by = displayName(share.name, share.showName);
      const { data, error } = await supabase
        .from('shared_postcards')
        .insert({
          backdrop,
          stamp,
          message: trimmed,
          name: by,
        })
        .select()
        .single();

      if (error || !data) {
        setStatus('error');
        setErrorMsg("the mail snail couldn't deliver that right now — try again in a moment.");
        return;
      }

      announceShared({
        kind: 'postcard',
        id: data.id,
        by: safePublicName(data.name),
        text: cleanTextInput(data.message, POSTCARD_MAX),
        backdrop: data.backdrop,
        stamp: data.stamp,
        created_at: data.created_at,
      });
      setStatus('shared');
      onSuccess();
    } catch {
      setStatus('error');
      setErrorMsg("the mail snail couldn't deliver that right now — try again in a moment.");
    }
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
              onClick={() => { setBackdrop(b.id); setStatus('idle'); }}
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
              onClick={() => { setStamp(s.id); setStatus('idle'); }}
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
        onChange={(e) => { setMessage(e.target.value); setStatus('idle'); setErrorMsg(null); }}
        placeholder="wish you were here…"
        className="mt-1 w-full rounded-full border-2 border-ink-800/15 bg-cream-50 px-4 py-2.5 text-ink-800 placeholder:text-ink-400 focus:border-terra-400 outline-hidden"
      />

      <ShareChoice id="postcard" value={share} onChange={(v) => { setShare(v); setStatus('idle'); setErrorMsg(null); }} />

      <div className="mt-4 flex flex-wrap items-center gap-2">
        <StudioButton tone="soft" onClick={saveOrShare} disabled={status === 'saving'}>
          {status === 'saving' ? (
            <Loader2 className={`w-4 h-4 ${reduced ? '' : 'animate-spin'}`} />
          ) : share.isPublic ? (
            <Share2 className="w-4 h-4" />
          ) : (
            <Save className="w-4 h-4" />
          )}
          {status === 'saving' ? 'Sending…' : share.isPublic ? 'Share to Square' : 'Save Postcard'}
        </StudioButton>
        <StudioButton tone="main" onClick={download}>
          <Download className="w-4 h-4" /> Download Postcard
        </StudioButton>
      </div>
      <div className="mt-2 min-h-6">
        <SavedNote show={status === 'downloaded'} reduced={reduced}>stamped and downloaded ✓</SavedNote>
        <SavedNote show={status === 'saved-local'} reduced={reduced}>tucked privately in your browser ✓</SavedNote>
        <SavedNote show={status === 'shared'} reduced={reduced}>sent to the town square ✓</SavedNote>
        {status === 'error' && errorMsg && (
          <p role="alert" className="text-sm font-semibold text-rose-600">{errorMsg}</p>
        )}
      </div>
    </div>
  );
}
