import { useReveal, useReducedMotion } from '@/lib/hooks';
import { ArrowRight } from 'lucide-react';
import { Sparkle, LittleHouse, PaperBoat, Teacup } from '@/components/Creatures';

export function FinalCTA() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.3);
  const reduced = useReducedMotion();

  return (
    <section className="relative pt-20 pb-24 overflow-hidden" aria-label="Keep exploring">
      <div className="absolute inset-0 bg-linear-to-b from-cream-50 via-sky-100 to-cream-200" aria-hidden="true" />

      {/* scattered world props drifting by */}
      <div className="absolute top-10 left-[8%] opacity-70" aria-hidden="true">
        <Teacup className={`w-14 ${reduced ? '' : 'anim-sway'}`} />
      </div>
      <div className="absolute top-16 right-[10%] opacity-70" aria-hidden="true">
        <PaperBoat className={`w-16 ${reduced ? '' : 'anim-bob'}`} />
      </div>
      <div className="absolute bottom-12 left-[16%] opacity-60 hidden sm:block" aria-hidden="true">
        <LittleHouse className={`w-16 ${reduced ? '' : 'anim-sway'}`} />
      </div>

      <div ref={ref} className={`relative max-w-3xl mx-auto px-5 text-center transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
        <Sparkle className={`w-8 h-8 mx-auto text-sun-400 ${reduced ? '' : 'anim-twinkle'}`} />
        <h2 className="mt-5 font-doodle text-4xl sm:text-5xl text-ink-900 leading-snug">
          there is probably something here
          <span className="block">you haven't discovered yet.</span>
        </h2>
        <p className="mt-4 font-doodle text-2xl text-ink-600">
          there usually is. that's rather the point of the place.
        </p>
        <a
          href="#top"
          className="group mt-9 inline-flex items-center gap-2.5 bg-terra-500 hover:bg-terra-600 text-cream-50 font-bold font-doodle text-2xl px-9 py-4 rounded-full shadow-chunk-lg transition-all duration-200 hover:-translate-y-1 active:translate-y-0 active:shadow-chunk"
        >
          keep exploring
          <ArrowRight className="w-5 h-5 transition-transform group-hover:translate-x-1" />
        </a>
      </div>
    </section>
  );
}
