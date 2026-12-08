import { useReveal } from '@/lib/hooks';
import { Mail, Gamepad2, Palette, Users, Compass, Leaf, ArrowUpRight } from 'lucide-react';
import type { ReactNode } from 'react';

interface Area {
  id: string;
  title: string;
  blurb: string;
  cta: string;
  icon: ReactNode;
  /** little illustrated landmark that sits on top of the plot */
  landmark: ReactNode;
  tilt: string;
  chip: string;
}

const areas: Area[] = [
  {
    id: 'dreams',
    title: 'Notes & Wishes',
    blurb: 'The post office and the dream jar: leave a wish, read a stranger’s, take a postcard of kindness.',
    cta: 'visit the post office',
    icon: <Mail className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <rect x="20" y="30" width="80" height="34" rx="4" fill="#F9F3E6" stroke="#4E483C" strokeWidth="2.5" />
        <path d="M14 32 L60 8 L106 32" fill="none" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M40 64 V48 Q60 36 80 48 V64" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2.5" />
        <circle cx="72" cy="50" r="7" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2" />
        <path d="M69 50 L72 53 L75 50" fill="none" stroke="#B0711B" strokeWidth="2" strokeLinecap="round" />
      </svg>
    ),
    tilt: '-1.5deg',
    chip: 'bg-terra-200 text-terra-700',
  },
  {
    id: 'games',
    title: 'Games',
    blurb: 'The meadow arcade: pettable creatures with lifetime scores, and games only the creatures know the rules to.',
    cta: 'walk to the arcade',
    icon: <Gamepad2 className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <rect x="24" y="22" width="72" height="42" rx="6" fill="#F2CFC6" stroke="#4E483C" strokeWidth="2.5" />
        <rect x="34" y="32" width="52" height="20" rx="4" fill="#1E1B15" />
        <circle cx="46" cy="42" r="4" fill="#F5D06F" />
        <circle cx="60" cy="42" r="4" fill="#84AC7C" />
        <circle cx="74" cy="42" r="4" fill="#D88071" />
        <path d="M30 22 L40 8 H80 L90 22" fill="#E7A99C" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
        <path d="M50 12 H70" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
      </svg>
    ),
    tilt: '1deg',
    chip: 'bg-rose-200 text-rose-600',
  },
  {
    id: 'studio',
    title: 'Creative Studio',
    blurb: 'A tiny art studio with the good light. Drawing prompts, half-finished ideas, and zero judgment.',
    cta: 'peek inside the studio',
    icon: <Palette className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <path d="M20 64 V30 L60 10 L100 30 V64" fill="#F9F3E6" stroke="#4E483C" strokeWidth="2.5" strokeLinejoin="round" />
        <rect x="48" y="40" width="24" height="24" fill="#79B0B8" stroke="#4E483C" strokeWidth="2.5" />
        <rect x="30" y="36" width="12" height="12" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2" />
        <path d="M78 36 H94 L92 48 H80 Z" fill="#DD8C5E" stroke="#4E483C" strokeWidth="2" />
        <path d="M82 36 V28 H90 V36" stroke="#4E483C" strokeWidth="2" fill="none" />
      </svg>
    ),
    tilt: '-1deg',
    chip: 'bg-sky-200 text-sky-700',
  },
  {
    id: 'community',
    title: 'Community',
    blurb: 'The town square: strangers trading dreams, notes pinned to the board, a fountain that grants nothing and means well.',
    cta: 'join the square',
    icon: <Users className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <ellipse cx="60" cy="52" rx="34" ry="12" fill="#AACFD4" stroke="#4E483C" strokeWidth="2.5" />
        <rect x="54" y="24" width="12" height="24" rx="3" fill="#F0E5CF" stroke="#4E483C" strokeWidth="2.5" />
        <path d="M60 24 V14" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="12" r="4" fill="#79B0B8" stroke="#4E483C" strokeWidth="2" />
        <path d="M56 16 Q60 22 64 16" stroke="#568E99" strokeWidth="2" fill="none" strokeLinecap="round" />
        <path d="M20 64 Q30 58 40 64 M80 64 Q90 58 100 64" stroke="#84AC7C" strokeWidth="2.5" fill="none" strokeLinecap="round" />
      </svg>
    ),
    tilt: '1.5deg',
    chip: 'bg-sun-200 text-sun-600',
  },
  {
    id: 'explore',
    title: 'Explore',
    blurb: 'The wandering paths: scroll-revealed corners, shy birds, doors that appear when you stop looking for them.',
    cta: 'take the long way',
    icon: <Compass className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <path d="M10 60 Q40 20 70 40 T110 20" fill="none" stroke="#E3D2B2" strokeWidth="8" strokeLinecap="round" />
        <path d="M10 60 Q40 20 70 40 T110 20" fill="none" stroke="#FDFAF4" strokeWidth="4" strokeLinecap="round" strokeDasharray="2 10" />
        <circle cx="30" cy="38" r="6" fill="#84AC7C" stroke="#4E483C" strokeWidth="2" />
        <circle cx="86" cy="44" r="8" fill="#5E8C58" stroke="#4E483C" strokeWidth="2" />
        <path d="M20 20 L24 30 L14 30 Z" fill="#F5D06F" stroke="#4E483C" strokeWidth="2" strokeLinejoin="round" />
      </svg>
    ),
    tilt: '-1deg',
    chip: 'bg-moss-200 text-moss-700',
  },
  {
    id: 'quiet',
    title: 'Calm Corner',
    blurb: 'A walled garden with very good benches. Breathing exercises, night skies, and permission to do nothing.',
    cta: 'sit in the garden',
    icon: <Leaf className="w-4 h-4" />,
    landmark: (
      <svg viewBox="0 0 120 70" className="w-32" aria-hidden="true">
        <path d="M12 64 Q12 20 34 16 Q30 40 12 44Z" fill="#84AC7C" stroke="#4E483C" strokeWidth="2.5" />
        <path d="M108 64 Q108 20 86 16 Q90 40 108 44Z" fill="#5E8C58" stroke="#4E483C" strokeWidth="2.5" />
        <rect x="48" y="40" width="24" height="6" rx="3" fill="#C96F42" stroke="#4E483C" strokeWidth="2" />
        <path d="M52 40 V28 M68 40 V28" stroke="#4E483C" strokeWidth="2.5" strokeLinecap="round" />
        <circle cx="60" cy="18" r="7" fill="#FAE5A8" stroke="#4E483C" strokeWidth="2" />
      </svg>
    ),
    tilt: '1deg',
    chip: 'bg-sky-200 text-sky-700',
  },
];

export function DiscoverMap() {
  const { ref, visible } = useReveal<HTMLDivElement>(0.1);

  return (
    <section id="discover" className="relative py-24 scroll-mt-16" aria-label="Discover Wonderloop">
      <div className="max-w-6xl mx-auto px-5 sm:px-8">
        <div className="text-center max-w-2xl mx-auto mb-14">
          <span className="font-doodle text-2xl text-terra-600 italic">the map</span>
          <h2 className="font-display font-semibold text-4xl sm:text-5xl text-ink-900 mt-1 mb-3">
            every place in wonderloop
          </h2>
          <p className="text-ink-600">
            Not sections. Neighborhoods. Each one is a real place you can visit —
            the map just shows you where the path starts.
          </p>
        </div>

        <div ref={ref} className={`relative transition-all duration-700 ${visible ? 'opacity-100 translate-y-0' : 'opacity-0 translate-y-8'}`}>
          {/* the path that connects every place */}
          <svg
            className="hidden lg:block absolute top-1/2 left-0 w-full -translate-y-1/2 pointer-events-none"
            viewBox="0 0 1000 120"
            preserveAspectRatio="none"
            aria-hidden="true"
          >
            <path
              d="M0 80 Q120 30 250 70 T500 60 T750 70 T1000 50"
              fill="none" stroke="#E3D2B2" strokeWidth="5" strokeLinecap="round" strokeDasharray="1 14"
            />
          </svg>

          <div className="relative grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {areas.map((a, i) => (
              <a
                key={a.id}
                href={`#${a.id}`}
                className="group relative flex flex-col items-center bg-cream-50 border-2 border-ink-800/12 rounded-3xl px-6 pb-6 pt-2 shadow-chunk transition-all duration-300 hover:-translate-y-1.5 hover:shadow-chunk-lg focus-visible:-translate-y-1.5"
                style={{ transform: `rotate(${a.tilt})` }}
              >
                <div className="h-20 flex items-end -mt-6" aria-hidden="true">
                  <div className="transition-transform duration-300 group-hover:-translate-y-1.5 group-hover:scale-105">
                    {a.landmark}
                  </div>
                </div>
                <div className="absolute top-4 right-4 opacity-0 group-hover:opacity-100 group-focus-visible:opacity-100 transition-opacity text-terra-500">
                  <ArrowUpRight className="w-5 h-5" />
                </div>
                <h3 className="mt-3 font-display font-semibold text-2xl text-ink-900">{a.title}</h3>
                <p className="mt-2 text-sm text-ink-600 leading-relaxed text-center flex-1">{a.blurb}</p>
                <span className={`mt-4 inline-flex items-center gap-1.5 text-xs font-bold uppercase tracking-wide px-4 py-2 rounded-full transition-colors group-hover:brightness-95 ${a.chip}`}>
                  {a.icon}
                  {a.cta}
                </span>
              </a>
            ))}
          </div>
        </div>
      </div>
    </section>
  );
}
