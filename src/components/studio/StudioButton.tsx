import type { ButtonHTMLAttributes, ReactNode } from 'react';

type Tone = 'main' | 'soft' | 'quiet';

const TONES: Record<Tone, string> = {
  main: 'bg-terra-500 hover:bg-terra-600 text-cream-50 shadow-chunk hover:-translate-y-0.5 active:translate-y-0',
  soft: 'bg-sun-300 hover:bg-sun-400 text-ink-900 shadow-chunk hover:-translate-y-0.5 active:translate-y-0',
  quiet: 'bg-transparent hover:bg-cream-200 text-ink-700 border-2 border-ink-800/15',
};

/** The studio's one button shape, in three tones. */
export function StudioButton({
  tone = 'quiet',
  children,
  className = '',
  ...rest
}: ButtonHTMLAttributes<HTMLButtonElement> & { tone?: Tone; children: ReactNode }) {
  return (
    <button
      type="button"
      {...rest}
      className={`inline-flex items-center justify-center gap-1.5 font-bold text-sm px-4 py-2 rounded-full transition-all duration-200 disabled:opacity-40 disabled:pointer-events-none ${TONES[tone]} ${className}`}
    >
      {children}
    </button>
  );
}

/** Small hand-lettered confirmation that pops in after a save. */
export function SavedNote({ show, reduced, children }: { show: boolean; reduced: boolean; children: ReactNode }) {
  if (!show) return null;
  return (
    <span role="status" className={`font-doodle text-lg text-moss-600 ${reduced ? '' : 'anim-pop-in'}`}>
      {children}
    </span>
  );
}
