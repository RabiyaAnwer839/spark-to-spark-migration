import { useEffect, useRef, useState } from 'react';
import { useQuery, useQueryClient } from '@tanstack/react-query';
import { Heart, Loader2, MoreHorizontal, RefreshCw, Flag, EyeOff, Ban, Feather, Lock } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { useReducedMotion } from '@/lib/hooks';
import { readLocal, writeLocal } from '@/lib/local-store';
import { consumeRateLimit } from '@/lib/rate-limit';
import { onShared, announceShared } from '@/lib/community-bus';
import {
  ANONYMOUS,
  blockCreator,
  cleanTextInput,
  displayName,
  feelOnce,
  hideItem,
  itemKey,
  markerSpot,
  parseSafetyPrefs,
  parseStringArray,
  safePublicName,
  visibleItems,
  type CommunityItem,
  type ItemKind,
  type SafetyPrefs,
} from '@/lib/community';
import { validateShareableJpeg } from '@/lib/drawing';
import { drawPostcard, type Backdrop, type Stamp } from '@/lib/postcard';
import { DREAM_COLORS, isDreamColor } from '@/lib/types';
import { DreamOrb } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';
import { ShareChoice, useShareChoice } from './ShareChoice';
import { communityQuery } from './community-data';

const SAFETY_KEY = 'wonderloop:community-safety';
const FELT_KEY = 'wonderloop:felt';
const REPORTED_KEY = 'wonderloop:reported';
const PRIVATE_WISHES_KEY = 'wonderloop:private-wishes';

interface PrivateWish {
  id: string;
  message: string;
  created_at: string;
}

const KINDS: { id: ItemKind | 'all'; label: string }[] = [
  { id: 'all', label: 'everything' },
  { id: 'dream', label: 'dreams' },
  { id: 'wish', label: 'wishes' },
  { id: 'drawing', label: 'drawings' },
  { id: 'postcard', label: 'postcards' },
  { id: 'kindness', label: 'kind notes' },
];

const TILTS = ['-rotate-1', 'rotate-1', '-rotate-2', 'rotate-0', 'rotate-2'];

export function Community() {
  const reduced = useReducedMotion();
  const qc = useQueryClient();
  const sectionRef = useRef<HTMLElement | null>(null);
  const [nearViewport, setNearViewport] = useState(
    () => typeof IntersectionObserver === 'undefined' || Boolean(qc.getQueryData(communityQuery.queryKey)),
  );
  const { data, isPending, isError, refetch, isRefetching } = useQuery({
    ...communityQuery,
    enabled: nearViewport,
  });
  const [prefs, setPrefs] = useState<SafetyPrefs>({ hidden: [], blocked: [] });
  const [felt, setFelt] = useState<string[]>([]);
  const [reported, setReported] = useState<string[]>([]);
  const [filter, setFilter] = useState<ItemKind | 'all'>('all');
  const [notice, setNotice] = useState<string | null>(null);
  const feelingInFlightRef = useRef<Set<string>>(new Set());
  const reportingInFlightRef = useRef<Set<string>>(new Set());

  useEffect(() => {
    setPrefs(parseSafetyPrefs(readLocal<unknown>(SAFETY_KEY)));
    setFelt(parseStringArray(readLocal<unknown>(FELT_KEY)));
    setReported(parseStringArray(readLocal<unknown>(REPORTED_KEY)));
  }, []);

  useEffect(() => {
    if (nearViewport) return;
    const el = sectionRef.current;
    if (!el || typeof IntersectionObserver === 'undefined') {
      setNearViewport(true);
      return;
    }
    const obs = new IntersectionObserver(
      (entries) => {
        if (entries.some((e) => e.isIntersecting)) {
          setNearViewport(true);
          obs.disconnect();
        }
      },
      { rootMargin: '400px 0px' },
    );
    obs.observe(el);
    return () => obs.disconnect();
  }, [nearViewport]);

  // new public things made elsewhere on the page show up here straight away
  useEffect(
    () =>
      onShared((item) =>
        qc.setQueryData(communityQuery.queryKey, (old) =>
          old && !old.items.some((i) => itemKey(i) === itemKey(item)) ? { ...old, items: [item, ...old.items] } : old,
        ),
      ),
    [qc],
  );

  const savePrefs = (p: SafetyPrefs, msg: string) => {
    setPrefs(p);
    writeLocal(SAFETY_KEY, p);
    setNotice(msg);
  };

  const feel = async (item: CommunityItem) => {
    const key = itemKey(item);
    if (feelingInFlightRef.current.has(key)) return;
    const next = feelOnce(felt, item);
    if (!next) return;
    if (!hasSupabaseConfig()) {
      setNotice("that feeling didn't land — the square is offline right now.");
      return;
    }
    feelingInFlightRef.current.add(key);
    const prevFelt = felt;
    setFelt(next);
    writeLocal(FELT_KEY, next);
    qc.setQueryData(communityQuery.queryKey, (old) => old && { ...old, counts: { ...old.counts, [key]: (old.counts[key] ?? 0) + 1 } });
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data: n, error } = await supabase.rpc('react_to', { _kind: item.kind, _id: item.id });
      if (error || typeof n !== 'number') {
        setFelt(prevFelt);
        writeLocal(FELT_KEY, prevFelt);
        qc.setQueryData(communityQuery.queryKey, (old) => old && { ...old, counts: { ...old.counts, [key]: Math.max(0, (old.counts[key] ?? 1) - 1) } });
        setNotice("that feeling didn't land — try again in a moment.");
        return;
      }
      qc.setQueryData(communityQuery.queryKey, (old) => old && { ...old, counts: { ...old.counts, [key]: n } });
    } catch {
      setFelt(prevFelt);
      writeLocal(FELT_KEY, prevFelt);
      qc.setQueryData(communityQuery.queryKey, (old) => old && { ...old, counts: { ...old.counts, [key]: Math.max(0, (old.counts[key] ?? 1) - 1) } });
      setNotice("that feeling didn't land — try again in a moment.");
    } finally {
      feelingInFlightRef.current.delete(key);
    }
  };

  const report = async (item: CommunityItem) => {
    const key = itemKey(item);
    if (reportingInFlightRef.current.has(key)) return;
    if (reported.includes(key)) {
      savePrefs(hideItem(prefs, item), "thank you. it's reported and tucked away for you.");
      return;
    }
    if (!hasSupabaseConfig()) {
      setNotice("the report didn't send — the square is offline right now.");
      return;
    }
    const limit = consumeRateLimit('public-report', { minIntervalMs: 1200, maxPerMinute: 12 });
    if (!limit.allowed) {
      setNotice('one moment before filing another report.');
      return;
    }
    reportingInFlightRef.current.add(key);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { error } = await supabase.from('reports').insert({ item_kind: item.kind, item_id: item.id });
      if (error) {
        setNotice("the report didn't send — try again in a moment.");
        return;
      }
      const nextReported = [...reported, key];
      setReported(nextReported);
      writeLocal(REPORTED_KEY, nextReported);
      savePrefs(hideItem(prefs, item), "thank you. it's reported and tucked away for you.");
    } catch {
      setNotice("the report didn't send — try again in a moment.");
    } finally {
      reportingInFlightRef.current.delete(key);
    }
  };

  const all = data ? visibleItems(data.items, prefs) : [];
  const shown = filter === 'all' ? all : all.filter((i) => i.kind === filter);

  return (
    <section id="community" ref={sectionRef} className="relative py-24 scroll-mt-16" aria-label="Community">
      <div className="relative max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the town square"
          title="little things people left behind"
          blurb="Dreams, wishes, drawings and postcards that visitors chose to share. Everyone is Anonymous unless they decided otherwise."
        />

        <Reveal>
          <WishForm />

          <div className="mt-10 flex gap-2 overflow-x-auto pb-1 sm:flex-wrap sm:justify-center" role="group" aria-label="Show">
            {KINDS.map((k) => (
              <button
                key={k.id}
                type="button"
                aria-pressed={filter === k.id}
                onClick={() => setFilter(k.id)}
                className={`shrink-0 font-doodle text-xl px-3 py-0.5 rounded-full transition-colors ${filter === k.id ? 'bg-ink-800 text-cream-50' : 'text-ink-600 hover:bg-cream-200'}`}
              >
                {k.label}
              </button>
            ))}
          </div>

          <p role="status" className="mt-3 min-h-7 text-center font-doodle text-lg text-moss-600">{notice}</p>

          {isPending && (
            <div className="py-16 flex flex-col items-center gap-3 text-ink-500" data-testid="community-loading">
              <Loader2 className={`w-6 h-6 ${reduced ? '' : 'animate-spin'}`} />
              <p className="font-doodle text-xl">gathering what people left in the square…</p>
            </div>
          )}

          {isError && (
            <div className="py-14 text-center" role="alert">
              <p className="font-doodle text-2xl text-ink-700">the square's lanterns flickered out for a moment.</p>
              <p className="text-ink-500 text-sm mt-1">we couldn't reach the shared things just now.</p>
              <button
                type="button"
                onClick={() => refetch()}
                className="mt-4 inline-flex items-center gap-2 bg-terra-500 hover:bg-terra-600 text-cream-50 font-bold px-5 py-2.5 rounded-full shadow-chunk"
              >
                <RefreshCw className={`w-4 h-4 ${isRefetching && !reduced ? 'animate-spin' : ''}`} /> Try again
              </button>
            </div>
          )}

          {data && shown.length === 0 && (
            <p className="py-14 text-center font-doodle text-2xl text-ink-500" data-testid="community-empty">
              {all.length === 0 ? "the square is quiet so far. share something and it'll show up here." : 'nothing of that kind here yet.'}
            </p>
          )}

          {data && shown.length > 0 && (
            <ul className="mt-2 columns-1 sm:columns-2 lg:columns-3 gap-6" aria-label="Shared things">
              {shown.map((item, i) => (
                <li key={itemKey(item)} className="mb-6 break-inside-avoid" data-testid="community-item" data-kind={item.kind}>
                  <Piece item={item} tilt={TILTS[i % TILTS.length] ?? ''} reduced={reduced}>
                    <PieceFooter
                      item={item}
                      count={data.counts[itemKey(item)] ?? 0}
                      felt={felt.includes(itemKey(item))}
                      reduced={reduced}
                      onFeel={() => feel(item)}
                      onReport={() => report(item)}
                      onHide={() => savePrefs(hideItem(prefs, item), 'hidden. you won’t see that one again.')}
                      onBlock={() =>
                        savePrefs(
                          blockCreator(prefs, item),
                          item.by === ANONYMOUS ? "anonymous pieces can't be told apart, so just that one is hidden." : `you won't see anything from ${item.by} again.`,
                        )
                      }
                    />
                  </Piece>
                </li>
              ))}
            </ul>
          )}
        </Reveal>
      </div>
    </section>
  );
}

function Piece({ item, tilt, reduced, children }: { item: CommunityItem; tilt: string; reduced: boolean; children: React.ReactNode }) {
  const motion = reduced ? '' : 'transition-transform duration-300 hover:rotate-0';
  if (item.kind === 'dream') {
    const c = item.color && isDreamColor(item.color) ? item.color : 'terra';
    return (
      <article aria-label={`A dream from ${item.by}`} className={`relative px-2 pt-2 ${tilt} ${motion}`}>
        <DreamOrb color={c} className="w-12 -mb-3 ml-3 relative z-10" />
        <div className="rounded-[2rem] px-5 py-4" style={{ background: `${DREAM_COLORS[c].hex}33` }}>
          <p className="font-display italic text-lg text-ink-800 leading-snug">“{item.text}”</p>
          {children}
        </div>
      </article>
    );
  }
  if (item.kind === 'wish') {
    return (
      <article aria-label={`A wish from ${item.by}`} className={`relative ${tilt} ${motion}`}>
        <div className="mx-auto h-5 w-px bg-ink-800/30" aria-hidden="true" />
        <div className="bg-sun-200 rounded-lg rounded-tl-3xl px-5 py-4 border-2 border-sun-300">
          <span className="font-doodle text-sm text-sun-600 uppercase tracking-wider">a wish</span>
          <p className="font-doodle text-2xl text-ink-900 leading-7">{item.text}</p>
          {children}
        </div>
      </article>
    );
  }
  if (item.kind === 'drawing') {
    const safeImg = item.image && validateShareableJpeg(item.image).ok ? item.image : undefined;
    return (
      <article aria-label={`A drawing by ${item.by}`} className={`bg-cream-50 p-3 pb-2 border-2 border-ink-800/10 shadow-chunk ${tilt} ${motion}`}>
        {safeImg ? (
          <img src={safeImg} alt={`A drawing by ${item.by}`} loading="lazy" decoding="async" width={450} height={300} className="w-full aspect-3/2 object-cover bg-cream-100" />
        ) : (
          <div className="w-full aspect-3/2 bg-cream-100 flex items-center justify-center font-doodle text-ink-500">drawing unavailable</div>
        )}
        {children}
      </article>
    );
  }
  if (item.kind === 'postcard') {
    return (
      <article aria-label={`A postcard from ${item.by}`} className={`${tilt} ${motion}`}>
        <PostcardThumb item={item} />
        <div className="px-2">{children}</div>
      </article>
    );
  }
  return (
    <article aria-label={`A kind note from ${item.by}`} className={`bg-cream-100 border-l-4 border-moss-400 px-5 py-4 rounded-r-2xl ${motion}`}>
      <p className="text-ink-800 leading-relaxed">{item.text}</p>
      {children}
    </article>
  );
}

function PostcardThumb({ item }: { item: CommunityItem }) {
  const ref = useRef<HTMLCanvasElement | null>(null);
  useEffect(() => {
    if (ref.current) drawPostcard(ref.current, { backdrop: (item.backdrop ?? 'meadow') as Backdrop, stamp: (item.stamp ?? 'star') as Stamp, message: item.text });
  }, [item]);
  return <canvas ref={ref} role="img" aria-label={`Postcard: ${item.text || 'wish you were here'}`} className="w-full aspect-3/2 rounded-xl border-2 border-ink-800/15" />;
}

function PieceFooter({
  item, count, felt, reduced, onFeel, onReport, onHide, onBlock,
}: {
  item: CommunityItem; count: number; felt: boolean; reduced: boolean;
  onFeel: () => void; onReport: () => void; onHide: () => void; onBlock: () => void;
}) {
  const [open, setOpen] = useState(false);
  const spot = markerSpot(item.id);
  return (
    <div
      className="mt-3"
      onKeyDown={(e) => {
        if (e.key === 'Escape' && open) setOpen(false);
      }}
    >
      <div className="flex items-center gap-2 text-xs text-ink-500">
        <span className="min-w-0 truncate"><span className="font-bold text-ink-700">{item.by}</span> · from {spot.region}</span>
        <button
          type="button"
          onClick={onFeel}
          disabled={felt}
          aria-pressed={felt}
          aria-label={felt ? `You felt this (${count})` : `I felt this (${count})`}
          className={`ml-auto shrink-0 inline-flex items-center gap-1 rounded-full px-2.5 py-1 font-bold transition-colors ${felt ? 'text-rose-600' : 'text-ink-600 hover:bg-cream-200'}`}
        >
          <Heart key={String(felt)} className={`w-3.5 h-3.5 ${felt ? 'fill-rose-400' : ''} ${felt && !reduced ? 'anim-pop-in' : ''}`} />
          {felt ? 'felt' : 'I felt this'}{count > 0 ? ` · ${count}` : ''}
        </button>
        <button
          type="button"
          aria-label="More options"
          aria-expanded={open}
          onClick={() => setOpen((v) => !v)}
          className="shrink-0 w-7 h-7 inline-flex items-center justify-center rounded-full text-ink-500 hover:bg-cream-200 hover:text-ink-800"
        >
          <MoreHorizontal className="w-4 h-4" />
        </button>
      </div>
      {open && (
        <div className="mt-1 flex flex-wrap justify-end gap-1 text-xs" role="group" aria-label="Safety options">
          {([['Report', Flag, onReport], ['Hide', EyeOff, onHide], ['Block', Ban, onBlock]] as const).map(([label, Icon, fn]) => (
            <button key={label} type="button" onClick={fn} className="inline-flex items-center gap-1 rounded-full px-2.5 py-1 text-ink-600 hover:bg-cream-200">
              <Icon className="w-3 h-3" /> {label}
            </button>
          ))}
        </div>
      )}
    </div>
  );
}

function WishForm() {
  const reduced = useReducedMotion();
  const [text, setText] = useState('');
  const [share, setShare] = useShareChoice(false);
  const [privateWishes, setPrivateWishes] = useState<PrivateWish[]>([]);
  const [state, setState] = useState<'idle' | 'saving' | 'done-public' | 'done-private' | 'rate-limited' | 'failed'>('idle');

  useEffect(() => {
    const saved = readLocal<unknown>(PRIVATE_WISHES_KEY);
    if (Array.isArray(saved)) {
      const valid = saved.filter(
        (w): w is PrivateWish =>
          Boolean(w && typeof w === 'object' && typeof (w as PrivateWish).id === 'string' && typeof (w as PrivateWish).message === 'string'),
      );
      setPrivateWishes(valid);
    }
  }, []);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmed = cleanTextInput(text, 160);
    if (!trimmed || state === 'saving') return;

    if (!share.isPublic) {
      const localWish: PrivateWish = {
        id: `private-wish-${Date.now()}`,
        message: trimmed,
        created_at: new Date().toISOString(),
      };
      const next = [localWish, ...privateWishes].slice(0, 12);
      if (!writeLocal(PRIVATE_WISHES_KEY, next)) {
        setState('failed');
        return;
      }
      setPrivateWishes(next);
      setText('');
      setState('done-private');
      return;
    }

    if (!hasSupabaseConfig()) {
      setState('failed');
      return;
    }

    const limit = consumeRateLimit('public-wish', { minIntervalMs: 5000, maxPerMinute: 6 });
    if (!limit.allowed) {
      setState('rate-limited');
      return;
    }

    setState('saving');
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const by = displayName(share.name, share.showName);
      const { data, error } = await supabase.from('wishes').insert({ message: trimmed, name: by }).select().single();
      if (error || !data) {
        setState('failed');
        return;
      }
      announceShared({ kind: 'wish', id: data.id, by: safePublicName(data.name), text: cleanTextInput(data.message, 160), created_at: data.created_at });
      setText('');
      setState('done-public');
    } catch {
      setState('failed');
    }
  };

  return (
    <div className="max-w-xl mx-auto">
      <form onSubmit={submit}>
        <label htmlFor="wish-msg" className="block text-center font-doodle text-2xl text-ink-700">hang a wish in the square</label>
        <div className="mt-2 flex gap-2">
          <input
            id="wish-msg"
            value={text}
            maxLength={160}
            onChange={(e) => { setText(e.target.value); setState('idle'); }}
            placeholder="that every bus is on time today…"
            className="min-w-0 flex-1 rounded-full border-2 border-ink-800/15 bg-cream-50 px-4 py-2.5 text-ink-800 placeholder:text-ink-400 focus:border-terra-400 outline-hidden"
          />
          <button type="submit" disabled={!text.trim() || state === 'saving'} className="shrink-0 inline-flex items-center gap-1.5 bg-sun-300 hover:bg-sun-400 disabled:opacity-50 text-ink-900 font-bold px-4 rounded-full shadow-chunk">
            {state === 'saving' ? <Loader2 className={`w-4 h-4 ${reduced ? '' : 'animate-spin'}`} /> : <Feather className="w-4 h-4" />}
            {share.isPublic ? 'Hang it' : 'Keep it'}
          </button>
        </div>

        <ShareChoice id="wish" value={share} onChange={(v) => { setShare(v); setState('idle'); }} />

        {state === 'done-public' && <p role="status" className="mt-2 text-center font-doodle text-lg text-moss-600">your wish is swaying in the square ✓</p>}
        {state === 'done-private' && <p role="status" className="mt-2 text-center font-doodle text-lg text-moss-600">your private wish is tucked safely in this browser ✓</p>}
        {state === 'rate-limited' && <p role="alert" className="mt-2 text-center text-sm font-semibold text-rose-600">slow down a breath — give the square a few seconds between wishes.</p>}
        {state === 'failed' && <p role="alert" className="mt-2 text-center text-sm font-semibold text-rose-600">the string snapped — try again in a moment (or keep it Private).</p>}
      </form>

      {privateWishes.length > 0 && (
        <div className="mt-5 rounded-2xl border-2 border-dashed border-ink-800/15 bg-cream-100/70 px-4 py-3" aria-label="Your private wishes">
          <p className="inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide text-ink-500">
            <Lock className="w-3.5 h-3.5" aria-hidden="true" />
            your private wishes (only in this browser)
          </p>
          <ul className="mt-2 space-y-1.5">
            {privateWishes.slice(0, 4).map((w) => (
              <li key={w.id} className="font-doodle text-xl text-ink-800">“{w.message}”</li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
}
