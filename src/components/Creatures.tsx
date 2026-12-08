import type { DreamColor } from '@/lib/types';

/* Each creature is hand-built from circles and paths — no stock art. */

export function WobbleCreature({ className = '' }: { className?: string }) {
  // a round, bouncy blob with big curious eyes
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <path
        d="M60 8 C95 8 108 38 106 62 C104 88 86 102 60 102 C34 102 16 88 14 62 C12 38 25 8 60 8Z"
        fill="#84AC7C"
      />
      <path d="M30 40 C38 30 52 28 60 34" stroke="#446D42" strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
      <circle cx="44" cy="56" r="11" fill="#FDFAF4" />
      <circle cx="76" cy="56" r="11" fill="#FDFAF4" />
      <circle cx="47" cy="58" r="5" fill="#1E1B15" className="wobble-eye" />
      <circle cx="79" cy="58" r="5" fill="#1E1B15" className="wobble-eye" />
      <circle cx="49" cy="56" r="1.6" fill="#FDFAF4" />
      <circle cx="81" cy="56" r="1.6" fill="#FDFAF4" />
      <path d="M52 78 Q60 85 68 78" stroke="#1E1B15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <circle cx="30" cy="72" r="6" fill="#D88071" opacity="0.55" />
      <circle cx="90" cy="72" r="6" fill="#D88071" opacity="0.55" />
      <path d="M14 62 C6 58 6 48 14 46" stroke="#446D42" strokeWidth="5" fill="none" strokeLinecap="round" />
      <path d="M106 62 C114 58 114 48 106 46" stroke="#446D42" strokeWidth="5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function PipCreature({ className = '' }: { className?: string }) {
  // a small round bird with a twig in its beak
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <path d="M62 22 C58 10 68 4 74 10" stroke="#8A8273" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <ellipse cx="62" cy="62" rx="34" ry="36" fill="#EFB63E" />
      <path d="M40 70 C48 86 76 86 84 70 C80 92 44 92 40 70Z" fill="#FDF3D7" />
      <ellipse cx="24" cy="66" rx="10" ry="7" fill="#F5D06F" transform="rotate(-30 24 66)" />
      <ellipse cx="100" cy="66" rx="10" ry="7" fill="#F5D06F" transform="rotate(30 100 66)" />
      <circle cx="50" cy="50" r="9" fill="#FDFAF4" />
      <circle cx="70" cy="50" r="9" fill="#FDFAF4" />
      <circle cx="52" cy="52" r="4.2" fill="#1E1B15" />
      <circle cx="72" cy="52" r="4.2" fill="#1E1B15" />
      <path d="M56 62 L62 68 L68 62 Z" fill="#C96F42" />
      <line x1="62" y1="68" x2="86" y2="82" stroke="#8A8273" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M86 82 L92 76 M86 82 L93 84 M86 82 L82 89" stroke="#5E8C58" strokeWidth="2.5" strokeLinecap="round" />
      <path d="M42 96 L42 106 M82 96 L82 106" stroke="#8A8273" strokeWidth="3.5" strokeLinecap="round" />
    </svg>
  );
}

export function MossCreature({ className = '' }: { className?: string }) {
  // a sleepy round stone-friend with a sprout
  return (
    <svg viewBox="0 0 120 110" className={className} aria-hidden="true">
      <path d="M60 14 C94 14 106 44 104 68 C102 94 84 102 60 102 C36 102 18 94 16 68 C14 44 26 14 60 14Z" fill="#79B0B8" />
      <path d="M60 14 C48 12 40 16 38 22 C48 18 54 18 60 14Z" fill="#AECCA9" />
      <path d="M60 14 V2 M60 4 C68 4 70 10 60 12" stroke="#5E8C58" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M60 4 C52 4 50 10 60 12" stroke="#5E8C58" strokeWidth="3" fill="none" strokeLinecap="round" />
      <path d="M38 58 Q46 64 54 58" stroke="#1E1B15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M66 58 Q74 64 82 58" stroke="#1E1B15" strokeWidth="3.5" fill="none" strokeLinecap="round" />
      <path d="M52 76 Q60 80 68 76" stroke="#1E1B15" strokeWidth="3" fill="none" strokeLinecap="round" />
      <circle cx="34" cy="70" r="5" fill="#D88071" opacity="0.4" />
      <circle cx="86" cy="70" r="5" fill="#D88071" opacity="0.4" />
    </svg>
  );
}

/* ---------- little environment icons, drawn to match ---------- */

export function LittleHouse({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 64" className={className} aria-hidden="true">
      <rect x="12" y="30" width="40" height="26" rx="2" fill="#F9F3E6" stroke="#4E483C" strokeWidth="2.5" />
      <path d="M8 32 L32 12 L56 32" fill="none" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M26 56 V44 Q32 38 38 44 V56" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" />
      <rect x="42" y="36" width="7" height="7" fill="#79B0B8" stroke="#4E483C" strokeWidth="2" />
      <rect x="26" y="4" width="5" height="12" fill="#4E483C" rx="2" />
      <circle cx="28.5" cy="4" r="3" fill="#D88071" opacity="0.7" />
    </svg>
  );
}

export function PaperBoat({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 48" className={className} aria-hidden="true">
      <path d="M10 26 L54 26 L44 42 L20 42 Z" fill="#FDFAF4" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M32 6 L32 26" stroke="#4E483C" strokeWidth="2.5" />
      <path d="M32 8 L48 24 L32 24 Z" fill="#F2CFC6" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M4 44 Q10 41 16 44 T28 44 T40 44 T52 44 T60 44" stroke="#79B0B8" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Teacup({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 64 52" className={className} aria-hidden="true">
      <path d="M12 20 H48 L44 40 Q32 48 20 40 Z" fill="#F2CFC6" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
      <path d="M48 22 Q60 24 48 34" stroke="#4E483C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      <path d="M24 12 Q26 8 24 4 M34 12 Q36 8 34 4" stroke="#8A8273" strokeWidth="2.5" fill="none" strokeLinecap="round" />
    </svg>
  );
}

export function Sparkle({ className = '' }: { className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      <path d="M12 2 C13 8 16 11 22 12 C16 13 13 16 12 22 C11 16 8 13 2 12 C8 11 11 8 12 2Z" fill="currentColor" />
    </svg>
  );
}

/* ---------- floating dream orbs ---------- */

export function DreamOrb({
  color,
  className = '',
  label,
}: {
  color: DreamColor;
  className?: string;
  label?: string;
}) {
  const c = { terra: '#DD8C5E', sky: '#79B0B8', moss: '#84AC7C', sun: '#EFB63E', rose: '#D88071' }[color];
  const deep = { terra: '#A85328', sky: '#3E6F7B', moss: '#446D42', sun: '#B0711B', rose: '#9A4536' }[color];
  return (
    <svg viewBox="0 0 80 80" className={className} role={label ? 'img' : undefined} aria-label={label}>
      <circle cx="40" cy="40" r="34" fill={c} />
      <circle cx="30" cy="28" r="10" fill="#FDFAF4" opacity="0.4" />
      <path d="M18 56 Q40 70 62 56" stroke={deep} strokeWidth="3" fill="none" strokeLinecap="round" opacity="0.5" />
      <circle cx="55" cy="50" r="4" fill={deep} opacity="0.45" />
    </svg>
  );
}

export const CREATURE_COMPONENTS = {
  wobble: WobbleCreature,
  pip: PipCreature,
  moss: MossCreature,
} as const;

export type CreatureName = keyof typeof CREATURE_COMPONENTS;
