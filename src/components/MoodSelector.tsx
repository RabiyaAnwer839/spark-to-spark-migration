import { useState } from 'react';
import { useMood, MOODS, type Mood } from '@/lib/mood';
import { useReveal, useReducedMotion } from '@/lib/hooks';

/* hand-drawn mood objects — each mood is a small illustrated thing, not an emoji */

function MoodObject({ mood, active }: { mood: Mood; active: boolean }) {
  const stroke = '#4E483C';
  const sw = 2.5;
  const ink = active ? '#1E1B15' : stroke;
  return (
    <svg viewBox="0 0 64 64" className="w-14 h-14" aria-hidden="true">
      {mood === 'happy' && (
        <g>
          <circle cx="32" cy="32" r="20" fill={active ? '#F5D06F' : '#FAE5A8'} stroke={ink} strokeWidth={sw} />
          <path d="M24 28 Q27 31 24 34" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M40 28 Q37 31 40 34" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M24 40 Q32 47 40 40" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
        </g>
      )}
      {mood === 'curious' && (
        <g>
          <circle cx="26" cy="30" r="16" fill="none" stroke={ink} strokeWidth={sw} />
          <path d="M38 42 L50 54" stroke={ink} strokeWidth={sw + 1} strokeLinecap="round" />
          <path d="M20 26 Q26 20 32 26" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" opacity="0.5" />
          <circle cx="26" cy="30" r="4" fill={active ? '#79B0B8' : '#AACFD4'} />
        </g>
      )}
      {mood === 'calm' && (
        <g>
          <path d="M8 40 Q18 32 28 40 T48 40 T58 40" fill="none" stroke={active ? '#568E99' : '#79B0B8'} strokeWidth={sw + 1} strokeLinecap="round" />
          <path d="M12 48 Q20 42 28 48 T44 48 T54 48" fill="none" stroke={active ? '#568E99' : '#79B0B8'} strokeWidth={sw} strokeLinecap="round" opacity="0.6" />
          <circle cx="46" cy="20" r="9" fill={active ? '#F5D06F' : '#FAE5A8'} stroke={ink} strokeWidth={sw} />
        </g>
      )}
      {mood === 'dreamy' && (
        <g>
          <path d="M40 12 Q18 14 18 36 Q18 52 36 52 Q54 52 54 34 Q54 30 50 30 Q46 30 46 26 Q46 12 40 12Z" fill={active ? '#AACFD4' : '#D2E6E8'} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M46 14 L48 19 L53 21 L48 23 L46 28 L44 23 L39 21 L44 19 Z" fill="#F5D06F" stroke={ink} strokeWidth="1.5" />
        </g>
      )}
      {mood === 'tired' && (
        <g>
          <path d="M10 44 Q32 30 54 44" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M16 50 Q32 40 48 50" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M22 56 Q32 50 42 56" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
          <path d="M20 20 Q26 16 32 20" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" opacity="0.5" />
        </g>
      )}
      {mood === 'chaotic' && (
        <g>
          <path d="M30 6 L36 24 L54 26 L40 38 L46 56 L30 44 L14 56 L20 38 L6 26 L24 24 Z" fill={active ? '#E7A99C' : '#F2CFC6'} stroke={ink} strokeWidth={sw} strokeLinejoin="round" />
          <path d="M8 14 L12 18 M56 12 L52 16" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
        </g>
      )}
      {mood === 'hopeful' && (
        <g>
          <path d="M32 54 V34" stroke={ink} strokeWidth={sw + 1} strokeLinecap="round" />
          <path d="M32 36 C18 34 14 22 24 18 C34 15 36 26 32 36Z" fill={active ? '#84AC7C' : '#AECCA9'} stroke={ink} strokeWidth={sw} />
          <path d="M32 42 C46 40 50 28 40 24 C30 21 28 32 32 42Z" fill={active ? '#5E8C58' : '#84AC7C'} stroke={ink} strokeWidth={sw} />
          <circle cx="46" cy="14" r="6" fill="#F5D06F" stroke={ink} strokeWidth={sw} />
        </g>
      )}
      {mood === 'existing' && (
        <g>
          <circle cx="32" cy="36" r="18" fill={active ? '#E3D2B2' : '#F0E5CF'} stroke={ink} strokeWidth={sw} />
          <path d="M24 34 H28 M36 34 H40" stroke={ink} strokeWidth={sw + 1} strokeLinecap="round" />
          <path d="M26 44 Q32 42 38 44" fill="none" stroke={ink} strokeWidth={sw} strokeLinecap="round" />
        </g>
      )}
    </svg>
  );
}

export function MoodSelector() {
  const { mood, setMood } = useMood();
  const [hovered, setHovered] = useState<Mood | null>(null);
  const reduced = useReducedMotion();
  const { ref, visible } = useReveal<HTMLDivElement>(0.2);

  const order: Mood[] = ['happy', 'curious', 'calm', 'dreamy', 'tired', 'chaotic', 'hopeful', 'existing'];

  return (
    <section id="mood" className="relative py-24 scroll-mt-16" aria-label="How are you feeling today?">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <div ref={ref} className={`text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-6'}`}>
          <span className="font-doodle text-2xl text-terra-600 italic">the weather vane</span>
          <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mt-1 mb-3">how are you feeling today?</h2>
          <p className="text-ink-600 max-w-lg mx-auto">
            Pick the object that matches your weather. The world rearranges itself around your answer —
            click it again anytime to put things back.
          </p>
        </div>

        <div
          role="radiogroup"
          aria-label="Choose your mood"
          className="mt-10 grid grid-cols-2 sm:grid-cols-4 gap-4 sm:gap-5"
        >
          {order.map((m, i) => {
            const active = mood === m;
            return (
              <button
                type="button"
                key={m}
                role="radio"
                aria-checked={active}
                onClick={() => setMood(active ? null : m)}
                onMouseEnter={() => setHovered(m)}
                onMouseLeave={() => setHovered(null)}
                className={`group relative flex flex-col items-center gap-2 rounded-3xl border-2 p-5 transition-all duration-300 ${
                  active
                    ? 'border-terra-400 bg-cream-100 shadow-chunk-lg -translate-y-1'
                    : 'border-ink-800/12 bg-cream-50 shadow-chunk hover:-translate-y-1 hover:border-terra-300'
                }`}
              >
                <span
                  className={`block transition-transform duration-300 ${reduced || active ? '' : 'group-hover:-translate-y-1.5 group-hover:rotate-3'}`}
                  style={{ transitionDelay: `${i * 20}ms` }}
                >
                  <MoodObject mood={m} active={active} />
                </span>
                <span className={`font-doodle text-2xl leading-none ${active ? 'text-terra-600' : 'text-ink-700'}`}>
                  {MOODS[m].label}
                </span>
                {hovered === m && !active && (
                  <span className={`absolute -bottom-3 font-doodle text-lg text-ink-500 whitespace-nowrap ${reduced ? '' : 'anim-pop-in'}`} aria-hidden="true">
                    …this one?
                  </span>
                )}
              </button>
            );
          })}
        </div>

        <p className="mt-8 text-center min-h-8 font-doodle text-2xl text-moss-600" aria-live="polite">
          {mood ? MOODS[mood].blurb : mood === null && hovered === null ? '' : ''}
        </p>
      </div>
    </section>
  );
}
