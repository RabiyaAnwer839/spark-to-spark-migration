import {
  Compass,
  Users,
  Gamepad2,
  Palette,
  Sparkles,
  Feather,
  Heart,
  Leaf,
  Trees,
} from "lucide-react";
import { Reveal, SectionHeading } from "@/components/Reveal";
import { LittleHouse } from "@/components/Creatures";

interface TrailStop {
  href: string;
  label: string;
  note: string;
  accent: string;
  icon: React.ReactNode;
}

const TRAIL_STOPS: TrailStop[] = [
  {
    href: "#community",
    label: "Community",
    note: "see what visitors chose to leave in the town square",
    accent: "bg-sun-200 text-ink-900",
    icon: <Users className="w-4 h-4" />,
  },
  {
    href: "#games",
    label: "Games",
    note: "play Ricochet, Memory Rush, or Tiny Dash in the arcade",
    accent: "bg-rose-200 text-rose-600",
    icon: <Gamepad2 className="w-4 h-4" />,
  },
  {
    href: "#studio",
    label: "Creative Studio",
    note: "draw on paper, write a few lines, or stamp a postcard",
    accent: "bg-sky-200 text-sky-700",
    icon: <Palette className="w-4 h-4" />,
  },
  {
    href: "#dreams",
    label: "Dreams",
    note: "drop a dream into the jar or read someone else’s",
    accent: "bg-terra-200 text-terra-700",
    icon: <Sparkles className="w-4 h-4" />,
  },
  {
    href: "#community",
    label: "Wishes",
    note: "hang a small wish in the square or keep one private",
    accent: "bg-sun-100 text-sun-600",
    icon: <Feather className="w-4 h-4" />,
  },
  {
    href: "#kindness",
    label: "Kindness",
    note: "pin a warm postcard on the wall for a stranger",
    accent: "bg-rose-100 text-rose-600",
    icon: <Heart className="w-4 h-4" />,
  },
  {
    href: "#creatures",
    label: "Creature Meadow",
    note: "say hello to wobble, pip, and moss in the grass",
    accent: "bg-moss-200 text-moss-700",
    icon: <Trees className="w-4 h-4" />,
  },
  {
    href: "#quiet",
    label: "Quiet Corner",
    note: "sit for a minute and breathe under the moon",
    accent: "bg-sky-100 text-sky-700",
    icon: <Leaf className="w-4 h-4" />,
  },
];

export function ExploreSection() {
  return (
    <section id="explore" className="relative py-24 scroll-mt-16" aria-label="Explore Wonderloop">
      <div className="max-w-5xl mx-auto px-5 sm:px-8">
        <SectionHeading
          eyebrow="the wandering paths"
          title="take the scenic route"
          blurb="A wooden signpost at the edge of the square. Every trail leads to a different corner of Wonderloop — wander in any order."
        />

        <Reveal>
          <div className="relative rounded-[2.5rem] border-2 border-ink-800/15 bg-cream-100 p-6 sm:p-10 shadow-chunk">
            <div className="flex items-center justify-center gap-2 font-doodle text-xl text-ink-600 mb-6">
              <Compass className="w-5 h-5 text-terra-500" aria-hidden="true" />
              <span>eight paths from here</span>
              <LittleHouse className="w-6 h-6" />
            </div>

            <nav aria-label="Wonderloop trail signpost" className="grid gap-4 sm:grid-cols-2">
              {TRAIL_STOPS.map((stop, idx) => (
                <a
                  key={stop.label}
                  href={stop.href}
                  className="group flex items-start gap-3.5 rounded-2xl border-2 border-ink-800/12 bg-cream-50 px-4 py-3.5 shadow-chunk transition-all duration-200 hover:-translate-y-0.5 hover:border-terra-400"
                  style={{ transform: `rotate(${idx % 2 === 0 ? "-0.4deg" : "0.4deg"})` }}
                >
                  <span
                    className={`mt-0.5 shrink-0 inline-flex w-9 h-9 items-center justify-center rounded-xl ${stop.accent}`}
                  >
                    {stop.icon}
                  </span>
                  <span className="min-w-0">
                    <span className="block font-display font-semibold text-lg text-ink-900 group-hover:text-terra-600 transition-colors">
                      {stop.label}
                    </span>
                    <span className="block font-doodle text-lg text-ink-600 leading-snug">
                      {stop.note}
                    </span>
                  </span>
                </a>
              ))}
            </nav>
          </div>
        </Reveal>
      </div>
    </section>
  );
}
