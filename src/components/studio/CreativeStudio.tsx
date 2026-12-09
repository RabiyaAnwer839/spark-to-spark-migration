import { useState } from 'react';
import { useReducedMotion } from '@/lib/hooks';
import { SectionHeading, Reveal } from '@/components/Reveal';
import { StudioScene } from './StudioScene';
import { DrawingPad } from './DrawingPad';
import { TinyWriting } from './TinyWriting';
import { PostcardMaker } from './PostcardMaker';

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

          <DrawingPad reduced={reduced} onSuccess={madeSomething} />

          <div className="mt-6 grid gap-6 lg:grid-cols-2">
            <TinyWriting reduced={reduced} onSuccess={madeSomething} />
            <PostcardMaker reduced={reduced} onSuccess={madeSomething} />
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
