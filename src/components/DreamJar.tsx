import { useState } from 'react';
import { Feather, Loader2 } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { DREAM_COLORS, WANDERER_NAMES, isDreamColor } from '@/lib/types';
import type { Dream, DreamColor } from '@/lib/types';
import { DreamOrb, Sparkle } from '@/components/Creatures';
import { SectionHeading, Reveal } from '@/components/Reveal';

export function DreamJar({ dreams: initial }: { dreams: Dream[] }) {
  const [dreams, setDreams] = useState<Dream[]>(initial);
  const [name, setName] = useState('');
  const [message, setMessage] = useState('');
  const [color, setColor] = useState<DreamColor>('terra');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [justAdded, setJustAdded] = useState<string | null>(null);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!message.trim() || saving) return;
    setSaving(true);
    setError(null);

    const finalName = name.trim() || WANDERER_NAMES[Math.floor(Math.random() * WANDERER_NAMES.length)] || 'a wanderer';
    const { data, error: err } = await supabase
      .from('dreams')
      .insert({ name: finalName, message: message.trim().slice(0, 240), color })
      .select()
      .single();

    setSaving(false);
    if (err || !data) {
      setError('the jar lid got stuck — try again in a moment.');
      return;
    }
    setDreams((d) => [data as Dream, ...d]);
    setMessage('');
    setName('');
    setJustAdded(data.id);
    setTimeout(() => setJustAdded(null), 4000);
  };

  const recent = dreams.slice(0, 5);
  const older = dreams.slice(5, 17);

  return (
    <section id="dreams" className="relative py-24 scroll-mt-16" aria-label="Dream Jar">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the dream jar"
          title="what do you wish for?"
          blurb="Drop a dream into the jar and watch it float alongside everyone else's. No dream is too small — some of the best ones are tiny."
        />

        {/* the jar */}
        <Reveal>
          <div className="relative mx-auto max-w-3xl">
            <div className="rounded-[2.5rem] border-2 border-ink-800/15 bg-cream-100 p-6 sm:p-10 pb-8 shadow-chunk">
              <div className="absolute -top-5 left-1/2 -translate-x-1/2 h-10 w-40 bg-terra-400 rounded-xl border-2 border-ink-800/15 flex items-center justify-center">
                <span className="font-display italic text-cream-50 text-sm">dreams inside: {dreams.length}</span>
              </div>

              <div className="mt-6 flex flex-wrap justify-center gap-4 sm:gap-6" aria-live="polite">
                {recent.map((d, i) => (
                  <button
                    key={d.id}
                    className={`group relative w-16 sm:w-20 transition-transform duration-300 hover:scale-110 focus-visible:scale-110 ${
                      i % 2 === 0 ? 'anim-bob' : 'anim-sway'
                    } ${justAdded === d.id ? 'anim-pop-in scale-110' : ''}`}
                    style={{ animationDelay: `${i * 0.7}s`, marginTop: i % 3 === 1 ? '1rem' : 0 }}
                    title={`a dream by ${d.name}`}
                    aria-label={`Dream from ${d.name}: ${d.message}`}
                  >
                    <DreamOrb color={isDreamColor(d.color) ? d.color : 'terra'} className="w-full drop-shadow-sm" />
                    <span className="pointer-events-none absolute -top-9 left-1/2 -translate-x-1/2 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity bg-ink-800 text-cream-50 text-xs rounded-lg px-3 py-1.5 w-44 leading-snug z-10">
                      "{d.message.length > 64 ? d.message.slice(0, 64) + '…' : d.message}" — {d.name}
                    </span>
                  </button>
                ))}
                {dreams.length === 0 && (
                  <p className="text-ink-400 italic py-6">the jar is empty. be the first to dream.</p>
                )}
              </div>

              {older.length > 0 && (
                <div className="mt-6 pt-5 border-t border-dashed border-ink-800/15 flex flex-wrap justify-center gap-2.5">
                  {older.map((d) => (
                    <span
                      key={d.id}
                      className="w-5 h-5 rounded-full opacity-80"
                      style={{ background: DREAM_COLORS[isDreamColor(d.color) ? d.color : 'terra'].hex }}
                      title={`a dream by ${d.name}`}
                    />
                  ))}
                  {dreams.length > 17 && (
                    <span className="text-xs text-ink-400 self-center ml-1">+{dreams.length - 17} more</span>
                  )}
                </div>
              )}
            </div>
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
              <span className="block font-doodle text-2xl text-ink-600 mb-2" id="color-label">pick its color</span>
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
                      color === c ? 'ring-2 ring-offset-2 ring-ink-800 scale-110' : 'opacity-70 hover:opacity-100 hover:scale-105'
                    }`}
                    style={{ background: DREAM_COLORS[c].hex }}
                  />
                ))}
              </div>
            </div>
            <div className="mt-5 flex flex-col sm:flex-row gap-3 sm:items-center">
              <input
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                maxLength={40}
                placeholder="your name (or stay mysterious)"
                className="flex-1 rounded-full border-2 border-ink-800/15 bg-cream-50 px-4 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-terra-400 focus:outline-hidden transition-colors"
                aria-label="Your name (optional)"
              />
              <button
                type="submit"
                disabled={saving || !message.trim()}
                className="inline-flex items-center justify-center gap-2 bg-terra-500 hover:bg-terra-600 disabled:opacity-50 disabled:cursor-not-allowed text-cream-50 font-bold px-6 py-3 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {saving ? <Loader2 className="w-4 h-4 animate-spin" /> : <Feather className="w-4 h-4" />}
                {saving ? 'tucking it in…' : 'drop it in the jar'}
              </button>
            </div>
            {error && (
              <p className="mt-3 text-sm font-semibold text-rose-600" role="alert">{error}</p>
            )}
          </form>
        </Reveal>
      </div>
    </section>
  );
}
