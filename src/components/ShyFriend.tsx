import { useState } from 'react';
import { useReducedMotion } from '@/lib/hooks';
import { PipCreature } from '@/components/Creatures';

/**
 * A shy little bird hides at the bottom corner. It notices you when
 * the cursor gets close, and if you keep visiting, it peeks out fully.
 */
export function ShyFriend() {
  const [shy, setShy] = useState(true);
  const [visits, setVisits] = useState(0);
  const reduced = useReducedMotion();

  const notice = () => {
    if (shy) setShy(false);
  };
  const goto = () => {
    setVisits((v) => v + 1);
    setShy(true);
  };

  return (
    <div
      className="fixed bottom-5 right-5 z-40 hc-hide"
      onPointerEnter={notice}
      onPointerMove={notice}
    >
      <button
        type="button"
        onClick={goto}
        onFocus={notice}
        onBlur={() => setShy(true)}
        onKeyDown={(e) => {
          if (e.key === 'Escape') setShy(true);
        }}
        aria-label="A shy bird. Say hello."
        className="group relative block w-20 h-20 transition-transform duration-300 hover:scale-110 focus-visible:scale-110"
        title={visits > 0 ? 'pip chirps happily' : undefined}
      >
        <span
          className={`absolute inset-0 transition-all duration-500 ${
            shy ? 'translate-y-6 opacity-90' : 'translate-y-0 opacity-100'
          }`}
        >
          <PipCreature className="w-full h-full drop-shadow-sm" />
        </span>
        {!shy && (
          <span className={`absolute -top-1 left-1/2 -translate-x-1/2 whitespace-nowrap text-xs font-bold text-ink-800 bg-cream-100 border-2 border-ink-800/15 rounded-full px-3 py-1 ${reduced ? '' : 'anim-pop-in'}`}>
            {visits === 0 ? 'oh! hello there' : visits === 1 ? 'you came back!' : 'pip approves of you'}
          </span>
        )}
      </button>
    </div>
  );
}
