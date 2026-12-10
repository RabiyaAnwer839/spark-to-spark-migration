import { useEffect, useRef, useState } from 'react';
import { Dices, Feather, Loader2, Lock, RotateCw, X } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { ANONYMOUS, cleanTextInput, displayName } from '@/lib/community';
import { announceShared } from '@/lib/community-bus';
import { readLocal, writeLocal } from '@/lib/local-store';
import { consumeRateLimit } from '@/lib/rate-limit';
import { useReducedMotion } from '@/lib/hooks';
import { DREAM_COLORS, isDreamColor } from '@/lib/types';
import type { Dream, DreamColor } from '@/lib/types';
import { Sparkle } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';
import { ShareChoice, useShareChoice } from '@/components/community/ShareChoice';

const PRIVATE_DREAMS_KEY = 'wonderloop:private-dreams';
const MAX_VISIBLE_SLIPS = 28;

const SLIP_STYLES: Record<
  DreamColor,
  { paper: string; fold: string; ink: string; ribbon: string }
> = {
  terra: {
    paper: 'bg-terra-100 border-terra-400/70',
    fold: 'bg-terra-200',
    ink: 'bg-terra-400/55',
    ribbon: 'bg-terra-300',
  },
  sky: {
    paper: 'bg-sky-100 border-sky-400/70',
    fold: 'bg-sky-200',
    ink: 'bg-sky-500/45',
    ribbon: 'bg-sky-300',
  },
  moss: {
    paper: 'bg-moss-100 border-moss-400/70',
    fold: 'bg-moss-200',
    ink: 'bg-moss-500/45',
    ribbon: 'bg-moss-300',
  },
  sun: {
    paper: 'bg-sun-100 border-sun-400/80',
    fold: 'bg-sun-200',
    ink: 'bg-sun-500/50',
    ribbon: 'bg-sun-300',
  },
  rose: {
    paper: 'bg-rose-100 border-rose-400/70',
    fold: 'bg-rose-200',
    ink: 'bg-rose-400/50',
    ribbon: 'bg-rose-300',
  },
};

const SLIP_ROTATIONS = [
  '-10deg',
  '7deg',
  '-4deg',
  '11deg',
  '-8deg',
  '5deg',
  '-12deg',
  '9deg',
  '-3deg',
  '6deg',
];

const SLIP_LIFTS = ['0px', '-6px', '3px', '-9px', '2px', '-4px'];

function dreamAuthor(d: Dream): string {
  if (d.isPrivate) return 'only you (private)';
  return displayName(d.name, Boolean(d.name_shared));
}

function slipPlacement(id: string, index: number) {
  let hash = index;
  for (let i = 0; i < id.length; i++) {
    hash = (hash * 31 + id.charCodeAt(i)) | 0;
  }
  const abs = Math.abs(hash);
  return {
    rotate: SLIP_ROTATIONS[abs % SLIP_ROTATIONS.length] ?? '0deg',
    lift: SLIP_LIFTS[(abs >> 2) % SLIP_LIFTS.length] ?? '0px',
    zIndex: 1 + (index % 4),
  };
}

export function DreamJar({
  dreams: initial,
  dbAvailable = true,
}: {
  dreams: Dream[];
  dbAvailable?: boolean;
}) {
  const [publicDreams, setPublicDreams] = useState<Dream[]>(() =>
    initial.filter((d) => !d.isPrivate),
  );
  const [privateDreams, setPrivateDreams] = useState<Dream[]>([]);
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<DreamColor>('terra');
  const [share, setShare] = useShareChoice(false);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [notice, setNotice] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);
  const [jarNudgeCount, setJarNudgeCount] = useState(0);
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const reduced = useReducedMotion();
  const addedTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    const saved = readLocal<unknown>(PRIVATE_DREAMS_KEY);
    if (Array.isArray(saved)) {
      const valid = saved
        .filter((d): d is Dream => Boolean(d && typeof d === 'object' && typeof (d as Dream).id === 'string' && typeof (d as Dream).message === 'string'))
        .map((d) => ({
          ...d,
          message: cleanTextInput(d.message, 240),
          color: isDreamColor(d.color) ? d.color : ('terra' as DreamColor),
          isPrivate: true,
          name_shared: false,
        }))
        .filter((d) => d.message.length > 0);
      setPrivateDreams(valid);
    }
    return () => {
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
    };
  }, []);

  useEffect(() => {
    const incoming = initial.filter((d) => !d.isPrivate);
    if (incoming.length === 0) return;
    setPublicDreams((prev) => {
      if (prev.length === 0) return incoming;
      const seen = new Set(prev.map((d) => d.id));
      const added = incoming.filter((d) => !seen.has(d.id));
      return added.length > 0 ? [...prev, ...added] : prev;
    });
  }, [initial]);

  useEffect(() => {
    if (!selectedId) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setSelectedId(null);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [selectedId]);

  const nudgeJar = () => {
    if (!reduced) setJarNudgeCount((n) => n + 1);
  };

  const openNote = (id: string) => {
    setSelectedId((prev) => (prev === id ? null : id));
    nudgeJar();
  };

  const pickAnotherPublic = () => {
    if (publicDreams.length === 0) return;
    if (publicDreams.length === 1) {
      setSelectedId(publicDreams[0]!.id);
      nudgeJar();
      return;
    }
    const currentIndex = publicDreams.findIndex((d) => d.id === selectedId);
    const nextIndex = currentIndex === -1 ? 0 : (currentIndex + 1) % publicDreams.length;
    setSelectedId(publicDreams[nextIndex]!.id);
    nudgeJar();
  };

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cleanTextInput(message, 240);
    if (!trimmed || saving) return;
    setError(null);
    setNotice(null);

    if (!share.isPublic) {
      const localDream: Dream = {
        id: `private-${Date.now()}-${Math.random().toString(36).slice(2, 7)}`,
        name: ANONYMOUS,
        name_shared: false,
        isPrivate: true,
        message: trimmed,
        color,
        created_at: new Date().toISOString(),
      };
      const next = [localDream, ...privateDreams];
      if (!writeLocal(PRIVATE_DREAMS_KEY, next)) {
        setError('your browser storage is full — try clearing a note or sharing publicly.');
        return;
      }
      setPrivateDreams(next);
      setMessage('');
      setSelectedId(localDream.id);
      setNotice('tucked privately into your browser pocket — only you can see it ✓');
      return;
    }

    if (!hasSupabaseConfig()) {
      setError(
        "the shared jar isn't connected right now — switch to Private to keep it in this browser.",
      );
      return;
    }

    const limit = consumeRateLimit('public-dream', { minIntervalMs: 5000, maxPerMinute: 6 });
    if (!limit.allowed) {
      setError('slow down a breath — give the shared jar a few seconds between dreams.');
      return;
    }

    setSaving(true);
    const author = displayName(share.name, share.showName);
    const nameShared = share.showName && author !== ANONYMOUS;

    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error: err } = await supabase
        .from('dreams')
        .insert({
          name: author,
          name_shared: nameShared,
          message: trimmed,
          color,
        })
        .select()
        .single();

      setSaving(false);
      if (err || !data) {
        setError('the jar lid got stuck — try again in a moment.');
        return;
      }

      const savedDream: Dream = {
        ...data,
        color: isDreamColor(data.color) ? data.color : 'terra',
      };
      setPublicDreams((d) => [savedDream, ...d]);
      announceShared({
        kind: 'dream',
        id: savedDream.id,
        by: displayName(savedDream.name, Boolean(savedDream.name_shared)),
        text: savedDream.message,
        color: savedDream.color,
        created_at: savedDream.created_at,
      });
      setMessage('');
      setShare({ ...share, name: '' });
      setJustAdded(savedDream.id);
      setSelectedId(savedDream.id);
      nudgeJar();
      setNotice('dropped into the shared jar ✓');
      if (addedTimerRef.current) clearTimeout(addedTimerRef.current);
      addedTimerRef.current = setTimeout(() => setJustAdded(null), 4000);
    } catch {
      setSaving(false);
      setError('the jar lid got stuck — try again in a moment.');
    }
  };

  const jarSlips = publicDreams.slice(0, MAX_VISIBLE_SLIPS);
  const selectedDream =
    publicDreams.find((d) => d.id === selectedId) ??
    privateDreams.find((d) => d.id === selectedId) ??
    null;

  return (
    <section id="dreams" className="relative py-24 scroll-mt-16" aria-label="Dream Jar">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the dream jar"
          title="what do you wish for?"
          blurb="A glass jar stuffed with folded paper dreams. Tap any slip inside to pull it out and read it, or fold your own dream and drop it in."
        />

        {/* the glass jar */}
        <Reveal>
          <div className="relative mx-auto max-w-2xl">
            <div
              key={jarNudgeCount}
              className={`relative mx-auto max-w-md sm:max-w-lg ${
                jarNudgeCount > 0 && !reduced ? 'anim-jar-nudge' : ''
              }`}
            >
              {/* cork / wooden jar lid */}
              <div className="relative z-20 mx-auto w-44 sm:w-52">
                <div className="h-9 sm:h-10 rounded-t-2xl rounded-b-md border-2 border-ink-800/25 bg-terra-400 shadow-chunk flex flex-col justify-center items-center overflow-hidden relative">
                  <div className="absolute inset-x-3 top-1.5 h-1 rounded-full bg-cream-50/30" aria-hidden="true" />
                  <div className="w-full border-t border-b border-ink-800/15 py-0.5 text-center">
                    <span className="font-display italic text-cream-50 text-xs sm:text-sm tracking-wide">
                      wishes inside: {publicDreams.length}
                    </span>
                  </div>
                </div>
                {/* glass neck rim */}
                <div className="relative left-1/2 -translate-x-1/2 -mt-0.5 h-4 w-52 sm:w-60 rounded-full border-2 border-ink-800/20 bg-linear-to-b from-cream-50/90 to-sky-100/80 shadow-xs">
                  <span
                    className="absolute left-4 top-1 h-1 w-14 rounded-full bg-white/80"
                    aria-hidden="true"
                  />
                </div>
              </div>

              {/* clear glass jar body */}
              <div
                data-testid="dream-jar-vessel"
                className="relative -mt-1 rounded-t-[3.75rem] rounded-b-[2.75rem] border-2 border-ink-800/20 border-b-[6px] bg-linear-to-b from-sky-100/50 via-cream-50/65 to-sky-100/60 px-5 sm:px-8 pt-7 pb-6 shadow-chunk-lg overflow-hidden"
              >
                {/* glass reflections & inner depth */}
                <div
                  className="pointer-events-none absolute top-6 bottom-8 left-3.5 w-3 rounded-full bg-white/60"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute top-10 bottom-12 right-3.5 w-1.5 rounded-full bg-white/40"
                  aria-hidden="true"
                />
                <div
                  className="pointer-events-none absolute inset-x-4 bottom-2 h-5 rounded-full bg-sky-200/35"
                  aria-hidden="true"
                />

                {/* folded paper wishes settled inside the jar */}
                {jarSlips.length > 0 ? (
                  <div
                    className="relative z-10 min-h-[15rem] sm:min-h-[17rem] flex flex-wrap-reverse justify-center content-start items-end gap-2 sm:gap-2.5 pt-4 pb-2"
                    aria-live="polite"
                    aria-label="Wishes inside the jar"
                  >
                    {jarSlips.map((d, i) => {
                      const c = isDreamColor(d.color) ? d.color : 'terra';
                      const style = SLIP_STYLES[c];
                      const author = dreamAuthor(d);
                      const active = selectedId === d.id;
                      const pos = slipPlacement(d.id, i);
                      return (
                        <button
                          key={d.id}
                          type="button"
                          onClick={() => openNote(d.id)}
                          aria-expanded={active}
                          aria-label={`Dream from ${author}: ${d.message}`}
                          title={`tap to read a wish by ${author}`}
                          className={`group relative w-14 h-10 sm:w-16 sm:h-11 rounded-md border-2 ${style.paper} shadow-xs transition-transform duration-200 hover:-translate-y-1.5 hover:scale-110 focus-visible:-translate-y-1.5 focus-visible:scale-110 ${
                            reduced ? '' : i % 2 === 0 ? 'anim-sway' : 'anim-bob'
                          } ${justAdded === d.id && !reduced ? 'anim-pop-in' : ''} ${
                            active ? 'ring-2 ring-ink-800 -translate-y-2 scale-110 z-20!' : ''
                          }`}
                          style={{
                            transform: active
                              ? undefined
                              : `rotate(${pos.rotate}) translateY(${pos.lift})`,
                            zIndex: active ? 25 : pos.zIndex,
                            animationDelay: reduced ? undefined : `${(i % 7) * 0.45}s`,
                          }}
                        >
                          {/* folded paper corner */}
                          <span
                            className={`absolute top-0 right-0 w-3 h-3 rounded-bl-sm ${style.fold} border-l border-b border-ink-800/15`}
                            aria-hidden="true"
                          />
                          {/* faint handwriting lines — mysterious until opened */}
                          <span className="flex flex-col gap-1 px-2 pt-3" aria-hidden="true">
                            <span className={`block h-1 w-7 rounded-full ${style.ink}`} />
                            <span className={`block h-1 w-5 rounded-full ${style.ink}`} />
                          </span>
                        </button>
                      );
                    })}
                  </div>
                ) : (
                  <div
                    className="relative z-10 min-h-[15rem] flex flex-col items-center justify-center text-center px-4 py-8"
                    aria-live="polite"
                  >
                    <div className="w-16 h-12 rounded-lg border-2 border-dashed border-ink-400/40 bg-cream-50/50 flex items-center justify-center mb-3 rotate-[-4deg]">
                      <Sparkle
                        className={`w-5 h-5 text-sun-400 ${reduced ? '' : 'anim-twinkle'}`}
                      />
                    </div>
                    <p className="font-doodle text-2xl text-ink-600 max-w-xs leading-snug">
                      {dbAvailable
                        ? 'the jar is waiting for its first wish — fold a dream below and drop it in.'
                        : 'the shared jar is resting offline just now. you can still tuck a private dream into your browser below.'}
                    </p>
                  </div>
                )}

                {publicDreams.length > MAX_VISIBLE_SLIPS && (
                  <p className="relative z-10 mt-2 text-center font-doodle text-base text-ink-500">
                    +{publicDreams.length - MAX_VISIBLE_SLIPS} more folded wishes tucked deeper inside
                  </p>
                )}
              </div>
            </div>

            {/* browse / pull-a-wish bar */}
            {publicDreams.length > 0 && (
              <div className="mt-5 flex flex-wrap items-center justify-center gap-3">
                <p className="font-doodle text-xl text-ink-500">
                  tap any folded note in the jar, or
                </p>
                <button
                  type="button"
                  onClick={pickAnotherPublic}
                  className="inline-flex items-center gap-2 rounded-full border-2 border-ink-800/15 bg-cream-50 hover:bg-cream-200 px-4 py-2 font-bold text-sm text-ink-800 shadow-chunk transition-transform hover:-translate-y-0.5"
                >
                  <Dices className="w-4 h-4 text-terra-500" aria-hidden="true" />
                  {selectedDream && !selectedDream.isPrivate ? 'another wish' : 'pull out a wish'}
                </button>
              </div>
            )}

            {/* unfolded dream note */}
            {selectedDream && (
              <div
                key={selectedDream.id}
                role="region"
                aria-label="Selected dream"
                className={`mt-6 mx-auto max-w-lg rounded-2xl border-2 border-ink-800/15 bg-cream-50 px-6 py-5 text-center shadow-chunk-lg relative ${
                  reduced ? '' : 'anim-pop-in'
                }`}
              >
                {/* decorative ribbon & fold */}
                <span
                  className={`mx-auto mb-3 block h-2 w-16 rounded-full ${
                    SLIP_STYLES[isDreamColor(selectedDream.color) ? selectedDream.color : 'terra']
                      .ribbon
                  }`}
                  aria-hidden="true"
                />
                <button
                  type="button"
                  onClick={() => setSelectedId(null)}
                  aria-label="Close dream note"
                  className="absolute top-3 right-3 w-8 h-8 inline-flex items-center justify-center rounded-full text-ink-500 hover:bg-cream-200 hover:text-ink-800"
                >
                  <X className="w-4 h-4" />
                </button>

                <p className="font-display italic text-xl text-ink-900 leading-relaxed px-4">
                  “{selectedDream.message}”
                </p>
                <p className="mt-2.5 inline-flex items-center justify-center gap-1.5 text-xs font-bold text-ink-500">
                  {selectedDream.isPrivate && <Lock className="w-3.5 h-3.5" aria-hidden="true" />}
                  <span>— {dreamAuthor(selectedDream)}</span>
                </p>

                <div className="mt-4 flex flex-wrap items-center justify-center gap-2.5">
                  {publicDreams.length > 1 && (
                    <button
                      type="button"
                      onClick={pickAnotherPublic}
                      className="inline-flex items-center gap-1.5 rounded-full bg-sun-200 hover:bg-sun-300 px-4 py-1.5 text-xs font-bold text-ink-900 transition-colors"
                    >
                      <RotateCw className="w-3.5 h-3.5" aria-hidden="true" />
                      another wish
                    </button>
                  )}
                  <button
                    type="button"
                    onClick={() => setSelectedId(null)}
                    className="inline-flex items-center gap-1.5 rounded-full border border-ink-800/15 hover:bg-cream-200 px-4 py-1.5 text-xs font-bold text-ink-700 transition-colors"
                  >
                    tuck back in
                  </button>
                </div>
              </div>
            )}

            {/* separate browser-local private keepsakes (never placed inside the public jar) */}
            {privateDreams.length > 0 && (
              <div
                className="mt-7 mx-auto max-w-lg rounded-2xl border-2 border-dashed border-ink-800/15 bg-cream-100/75 px-5 py-4"
                aria-label="Your private dreams"
              >
                <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500">
                  <Lock className="w-3.5 h-3.5" aria-hidden="true" />
                  your private pocket (only in this browser — never in the public jar)
                </p>
                <div className="mt-2.5 flex flex-wrap gap-2">
                  {privateDreams.map((d) => {
                    const c = isDreamColor(d.color) ? d.color : 'terra';
                    const style = SLIP_STYLES[c];
                    const active = selectedId === d.id;
                    return (
                      <button
                        key={d.id}
                        type="button"
                        onClick={() => openNote(d.id)}
                        aria-expanded={active}
                        aria-label={`Private dream: ${d.message}`}
                        className={`inline-flex items-center gap-1.5 rounded-lg border-2 ${style.paper} px-3 py-1.5 font-doodle text-lg text-ink-800 transition-transform hover:-translate-y-0.5 ${
                          active ? 'ring-2 ring-ink-800' : ''
                        }`}
                      >
                        <Lock className="w-3 h-3 text-ink-500" aria-hidden="true" />
                        <span className="max-w-44 truncate">{d.message}</span>
                      </button>
                    );
                  })}
                </div>
              </div>
            )}
          </div>
        </Reveal>

        {/* add a dream */}
        <Reveal delay={120}>
          <form
            onSubmit={submit}
            className="mt-10 max-w-xl mx-auto bg-cream-50 border-2 border-ink-800/15 rounded-3xl p-6 sm:p-8 shadow-chunk"
          >
            <label htmlFor="dream-msg" className="block font-doodle font-bold text-3xl text-ink-900 mb-4">
              <Sparkle className="inline w-6 h-6 text-sun-400 mr-1 -mt-1" />
              write your dream
            </label>
            <textarea
              id="dream-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={240}
              rows={3}
              required
              placeholder="to own a bookshop where the cat picks the titles…"
              className="w-full resize-none rounded-2xl border-2 border-ink-800/15 bg-cream-50 focus:bg-white px-4 py-3 text-ink-800 placeholder:text-ink-400 focus:border-terra-400 focus:outline-hidden transition-colors"
            />
            <div className="mt-4">
              <span className="block font-doodle text-2xl text-ink-600 mb-2" id="color-label">
                pick its paper color
              </span>
              <div className="flex gap-2.5" role="radiogroup" aria-labelledby="color-label">
                {(Object.keys(DREAM_COLORS) as DreamColor[]).map((c) => (
                  <button
                    key={c}
                    type="button"
                    role="radio"
                    aria-checked={color === c}
                    aria-label={DREAM_COLORS[c].label}
                    onClick={() => setColor(c)}
                    className={`w-9 h-9 rounded-full transition-all duration-200 ${
                      color === c
                        ? 'ring-2 ring-offset-2 ring-ink-800 scale-110'
                        : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{ background: DREAM_COLORS[c].hex }}
                  />
                ))}
              </div>
            </div>

            <ShareChoice id="dream" value={share} onChange={setShare} />

            <div className="mt-5 flex justify-end">
              <button
                type="submit"
                disabled={saving || !message.trim()}
                className="inline-flex items-center justify-center gap-2 bg-terra-500 hover:bg-terra-600 disabled:opacity-50 disabled:cursor-not-allowed text-cream-50 font-bold px-6 py-3 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {saving ? <Loader2 className={`w-4 h-4 ${reduced ? '' : 'animate-spin'}`} /> : <Feather className="w-4 h-4" />}
                {saving ? 'tucking it in…' : share.isPublic ? 'share to the jar' : 'keep in my jar'}
              </button>
            </div>
            {notice && (
              <p className="mt-3 text-sm font-doodle text-lg text-moss-600" role="status">
                {notice}
              </p>
            )}
            {error && (
              <p className="mt-3 text-sm font-semibold text-rose-600" role="alert">
                {error}
              </p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
