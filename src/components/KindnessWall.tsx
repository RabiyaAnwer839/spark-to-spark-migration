import { useEffect, useState } from 'react';
import { Send, Loader2, Stamp } from 'lucide-react';
import { hasSupabaseConfig } from '@/lib/supabase-safe';
import { ANONYMOUS, cleanTextInput } from '@/lib/community';
import { announceShared } from '@/lib/community-bus';
import { consumeRateLimit } from '@/lib/rate-limit';
import { useReducedMotion } from '@/lib/hooks';
import type { KindnessNote } from '@/lib/types';
import { SectionHeading, Reveal } from '@/components/Reveal';

const PIN_STYLES = [
  'bg-terra-300',
  'bg-sky-300',
  'bg-sun-300',
  'bg-moss-300',
  'bg-rose-300',
];

export function KindnessWall({ notes: initial }: { notes: KindnessNote[] }) {
  const [notes, setNotes] = useState<KindnessNote[]>(initial);
  const [message, setMessage] = useState('');
  const [sender, setSender] = useState('');
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const reduced = useReducedMotion();

  useEffect(() => {
    if (initial.length === 0) return;
    setNotes((prev) => {
      if (prev.length === 0) return initial;
      const seen = new Set(prev.map((n) => n.id));
      const added = initial.filter((n) => !seen.has(n.id));
      return added.length > 0 ? [...prev, ...added] : prev;
    });
  }, [initial]);

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    const cleanedMessage = cleanTextInput(message, 180);
    if (!cleanedMessage || saving) return;
    setError(null);

    if (!hasSupabaseConfig()) {
      setError("the postbox isn't connected right now — try again in a moment.");
      return;
    }

    const limit = consumeRateLimit('public-kindness', { minIntervalMs: 5000, maxPerMinute: 6 });
    if (!limit.allowed) {
      setError('slow down a breath — give the postbox a few seconds between notes.');
      return;
    }

    const cleanedSender = cleanTextInput(sender, 40) || 'someone kind';

    setSaving(true);
    try {
      const { supabase } = await import('@/integrations/supabase/client');
      const { data, error: err } = await supabase
        .from('kindness_notes')
        .insert({
          message: cleanedMessage,
          sender: cleanedSender,
        })
        .select()
        .single();

      setSaving(false);
      if (err || !data) {
        setError('the postbox was full — one moment, try again.');
        return;
      }
      const saved = data as KindnessNote;
      setNotes((n) => [saved, ...n]);
      announceShared({
        kind: 'kindness',
        id: saved.id,
        by: saved.sender === 'someone kind' ? ANONYMOUS : saved.sender,
        text: saved.message,
        created_at: saved.created_at,
      });
      setMessage('');
      setSender('');
    } catch {
      setSaving(false);
      setError('the postbox was full — one moment, try again.');
    }
  };

  return (
    <section id="kindness" className="relative py-24 scroll-mt-16" aria-label="Kindness Wall">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the kindness wall"
          title="leave a note for a stranger"
          blurb="Little postcards of kindness, pinned up by people passing through. Take one if you need it. Leave one if you can."
        />

        <Reveal>
          <form
            onSubmit={submit}
            className="max-w-xl mx-auto bg-cream-100 border-2 border-ink-800/15 rounded-3xl p-6 sm:p-8 shadow-chunk"
          >
            <div className="flex items-center gap-3 mb-4">
              <span className="inline-flex w-11 h-11 items-center justify-center rounded-2xl bg-rose-200 text-rose-600">
                <Stamp className="w-5 h-5" />
              </span>
              <label htmlFor="kind-msg" className="font-doodle font-bold text-3xl text-ink-900">
                pin a postcard
              </label>
            </div>
            <textarea
              id="kind-msg"
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              maxLength={180}
              rows={3}
              required
              placeholder="something you wish someone had said to you…"
              className="w-full resize-none rounded-2xl border-2 border-ink-800/15 bg-cream-50 px-4 py-3 text-ink-800 placeholder:text-ink-400 focus:border-rose-400 focus:outline-hidden transition-colors"
            />
            <div className="mt-4 flex flex-col sm:flex-row gap-3 sm:items-center">
              <input
                type="text"
                value={sender}
                onChange={(e) => setSender(e.target.value)}
                maxLength={40}
                placeholder="signed, ___ (optional)"
                className="flex-1 rounded-full border-2 border-ink-800/15 bg-cream-50 px-4 py-2.5 text-sm text-ink-800 placeholder:text-ink-400 focus:border-rose-400 focus:outline-hidden transition-colors"
                aria-label="Who is this from (optional)"
              />
              <button
                type="submit"
                disabled={saving || !message.trim()}
                className="inline-flex items-center justify-center gap-2 bg-rose-400 hover:bg-rose-500 disabled:opacity-50 disabled:cursor-not-allowed text-cream-50 font-bold px-6 py-3 rounded-full shadow-chunk transition-all duration-200 hover:-translate-y-0.5 active:translate-y-0.5"
              >
                {saving ? <Loader2 className={`w-4 h-4 ${reduced ? '' : 'animate-spin'}`} /> : <Send className="w-4 h-4" />}
                {saving ? 'pinning…' : 'pin it up'}
              </button>
            </div>
            {error && <p className="mt-3 text-sm font-semibold text-rose-600" role="alert">{error}</p>}
          </form>
        </Reveal>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3" aria-live="polite">
          {notes.slice(0, 9).map((note, i) => (
            <Reveal key={note.id} delay={(i % 3) * 100}>
              <article
                className="group relative bg-cream-50 border-2 border-ink-800/12 rounded-2xl p-6 pt-8 shadow-chunk transition-all duration-300 hover:-translate-y-1 hover:rotate-[0.5deg] hover:shadow-chunk-lg"
                style={{ transform: `rotate(${(i % 3) - 1}deg)` }}
              >
                <span
                  className={`absolute -top-2.5 left-1/2 -translate-x-1/2 w-6 h-6 rounded-full border-2 border-ink-800/20 ${PIN_STYLES[i % PIN_STYLES.length]} group-hover:scale-125 transition-transform`}
                  aria-hidden="true"
                />
                <blockquote className="font-doodle text-2xl text-ink-800 leading-snug">
                  "{note.message}"
                </blockquote>
                <p className="mt-4 text-sm font-bold text-ink-500">— {note.sender}</p>
              </article>
            </Reveal>
          ))}
        </div>
      </div>
    </section>
  );
}
