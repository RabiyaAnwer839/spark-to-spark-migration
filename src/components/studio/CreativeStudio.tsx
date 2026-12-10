import { Suspense, lazy, useState } from 'react';
import { useReducedMotion } from '@/lib/hooks';
import { SectionHeading, Reveal } from '@/components/Reveal';
import { StudioScene } from './StudioScene';

const DrawingPad = lazy(() => import('./DrawingPad').then((m) => ({ default: m.DrawingPad })));
const TinyWriting = lazy(() => import('./TinyWriting').then((m) => ({ default: m.TinyWriting })));
const PostcardMaker = lazy(() => import('./PostcardMaker').then((m) => ({ default: m.PostcardMaker })));

function StudioCardSkeleton({ label, heightClass }: { label: string; heightClass: string }) {
  return (
    <div
      aria-busy="true"
      className={`bg-cream-50 border-2 border-ink-800/12 rounded-[2rem] p-6 shadow-chunk flex items-center justify-center ${heightClass}`}
    >
      <span className="font-doodle text-xl text-ink-500">{label}</span>
    </div>
  );
}

/** The studio: one desk, three small ways to make something. */
export function CreativeStudio() {
  const reduced = useReducedMotion();
  const [made, setMade] = useState(0);

  const madeSomething = () => setMade((n) => n + 1);

  return (
    <section id="studio" className="relative py-24 scroll-mt-16" aria-label="Creative Studio">
      <div className="relative max-w-5xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the creative studio"
          title="make something tiny"
          blurb="A little desk in the good light. Draw something, write a few lines, or send a postcard to no one in particular. Nothing here is graded."
        />

        <Reveal>
          <StudioScene reduced={reduced} />

          <Suspense fallback={<StudioCardSkeleton label="setting out the drawing paper…" heightClass="min-h-96" />}>
            <DrawingPad reduced={reduced} onSuccess={madeSomething} />
          </Suspense>

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <Suspense fallback={<StudioCardSkeleton label="opening the notebook…" heightClass="min-h-80" />}>
              <TinyWriting reduced={reduced} onSuccess={madeSomething} />
            </Suspense>
            <Suspense fallback={<StudioCardSkeleton label="sorting the postcards…" heightClass="min-h-80" />}>
              <PostcardMaker reduced={reduced} onSuccess={madeSomething} />
            </Suspense>
          </div>

          {made > 0 && (
            <p
              role="status"
              className={`mt-6 text-center font-doodle text-xl text-moss-600 ${reduced ? '' : 'anim-pop-in'}`}
              data-testid="studio-made"
            >
              you&apos;ve made {made} {made === 1 ? 'tiny thing' : 'tiny things'} here. the desk is happy.
            </p>
          )}
        </Reveal>
      </div>
    </section>
  );
}
