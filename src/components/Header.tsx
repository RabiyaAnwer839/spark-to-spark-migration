import { useEffect, useState } from 'react';
import { Sun, Moon, Sparkles, Menu, X, Pause } from 'lucide-react';
import { Sparkle } from '@/components/Creatures';

const LINKS = [
  { href: '#discover', label: 'The Map' },
  { href: '#dreams', label: 'Dream Jar' },
  { href: '#creatures', label: 'Creatures' },
  { href: '#kindness', label: 'Kindness Wall' },
  { href: '#community', label: 'Community' },
  { href: '#quiet', label: 'Quiet Corner' },
];

interface HeaderProps {
  highContrast: boolean;
  onToggleContrast: () => void;
  reduced: boolean;
  onToggleReduced: () => void;
}

export function Header({ highContrast, onToggleContrast, reduced, onToggleReduced }: HeaderProps) {
  const [scrolled, setScrolled] = useState(false);
  const [open, setOpen] = useState(false);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    window.addEventListener('scroll', onScroll, { passive: true });
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  useEffect(() => {
    if (!open) return;
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setOpen(false);
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [open]);

  return (
    <header
      className={`fixed top-0 inset-x-0 z-50 transition-all duration-300 ${
        scrolled
          ? 'bg-cream-50/95 shadow-[0_1px_0_0_rgba(46,42,34,0.1)]'
          : 'bg-transparent'
      }`}
    >
      <div className="max-w-6xl mx-auto px-5 sm:px-8 h-16 flex items-center justify-between gap-4">
        <a href="#top" className="flex items-center gap-2.5 group shrink-0">
          <span className="relative inline-flex w-9 h-9 items-center justify-center rounded-full bg-terra-400 group-hover:bg-terra-500 transition-colors">
            <Sparkle className={`w-5 h-5 text-cream-50 ${reduced ? '' : 'anim-sway'}`} />
          </span>
          <span className="font-doodle font-bold text-3xl leading-none text-ink-800">
            wonderloop
          </span>
        </a>

        <nav className="hidden md:flex items-center gap-1" aria-label="Main">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              className="px-3 py-2 rounded-lg text-sm font-semibold text-ink-600 hover:text-ink-900 hover:bg-cream-200/70 transition-colors"
            >
              {l.label}
            </a>
          ))}
        </nav>

        <div className="flex items-center gap-2">
          <button
            type="button"
            onClick={onToggleReduced}
            aria-pressed={reduced}
            title={reduced ? 'Turn motion back on' : 'Calm the animations'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-ink-600 hover:bg-cream-200/70 transition-colors"
          >
            {reduced ? <Pause className="w-5 h-5" /> : <Sparkles className="w-5 h-5" />}
            <span className="sr-only">{reduced ? 'Enable motion' : 'Reduce motion'}</span>
          </button>
          <button
            type="button"
            onClick={onToggleContrast}
            aria-pressed={highContrast}
            title={highContrast ? 'Back to soft colors' : 'Higher contrast'}
            className="inline-flex items-center justify-center w-10 h-10 rounded-full text-ink-600 hover:bg-cream-200/70 transition-colors"
          >
            {highContrast ? <Sun className="w-5 h-5" /> : <Moon className="w-5 h-5" />}
            <span className="sr-only">{highContrast ? 'Standard contrast' : 'High contrast'}</span>
          </button>
          <button
            type="button"
            onClick={() => setOpen((v) => !v)}
            aria-expanded={open}
            aria-controls="mobile-nav"
            className="md:hidden inline-flex items-center justify-center w-10 h-10 rounded-full text-ink-600 hover:bg-cream-200/70 transition-colors"
          >
            {open ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            <span className="sr-only">{open ? 'Close menu' : 'Open menu'}</span>
          </button>
        </div>
      </div>

      {open && (
        <nav id="mobile-nav" className="md:hidden border-t border-ink-800/10 bg-cream-50 px-5 pb-4 pt-2" aria-label="Mobile">
          {LINKS.map((l) => (
            <a
              key={l.href}
              href={l.href}
              onClick={() => setOpen(false)}
              className="block py-3 font-display text-lg text-ink-800 border-b border-ink-800/5 last:border-0"
            >
              {l.label}
            </a>
          ))}
        </nav>
      )}
    </header>
  );
}
