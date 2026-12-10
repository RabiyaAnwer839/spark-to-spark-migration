import { useReducedMotion } from '@/lib/hooks';
import { Sparkle, LittleHouse } from '@/components/Creatures';

export function Footer() {
  const reduced = useReducedMotion();

  return (
    <footer className="relative border-t-2 border-ink-800/10 bg-cream-100">
      <div className="max-w-6xl mx-auto px-5 sm:px-8 py-14">
        <div className="flex flex-col md:flex-row md:items-end justify-between gap-10">
          <div>
            <div className="flex items-center gap-2.5 mb-3">
              <span className="inline-flex w-9 h-9 items-center justify-center rounded-full bg-terra-400">
                <Sparkle className="w-5 h-5 text-cream-50" />
              </span>
              <span className="font-doodle font-bold text-3xl leading-none text-ink-800">wonderloop</span>
            </div>
            <p className="text-ink-600 max-w-sm font-doodle text-xl leading-snug">
              A tiny digital world, drawn circle by circle. Built for wandering, resting,
              and leaving kind things behind for the next traveler.
            </p>
          </div>

          <nav aria-label="Footer" className="flex flex-wrap gap-x-6 gap-y-2 text-sm font-semibold">
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#dreams">Dream Jar</a>
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#creatures">Creatures</a>
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#kindness">Kindness Wall</a>
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#community">Community</a>
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#explore">Explore</a>
            <a className="text-ink-600 hover:text-terra-600 transition-colors" href="#quiet">Quiet Corner</a>
          </nav>
        </div>

        <div className="mt-12 pt-6 border-t border-ink-800/10 flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4 text-xs text-ink-500">
          <span>© {new Date().getFullYear()} Wonderloop. Made by hand, with love.</span>
          <span className="inline-flex items-center gap-2">
            <LittleHouse className={`w-5 h-5 ${reduced ? '' : 'anim-bob'}`} />
            somewhere between the meadow and the sea
          </span>
        </div>
      </div>
    </footer>
  );
}
