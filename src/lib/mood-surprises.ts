import type { Mood } from "@/lib/mood";
import type { Dream } from "@/lib/types";
import { displayName } from "@/lib/community";

export type SurpriseKind = "kindness" | "fact" | "challenge" | "prompt" | "calm" | "dream";

export interface SurpriseEntry {
  kind: SurpriseKind;
  text: string;
}

export interface DrawnSurprise extends SurpriseEntry {
  leadIn: string;
  mood: Mood | null;
}

interface MoodSurprisePack {
  leadIns: string[];
  items: SurpriseEntry[];
}

export const MOOD_SURPRISES: Record<Mood, MoodSurprisePack> = {
  happy: {
    leadIns: [
      "Since today feels bright, here’s a little spark to match it:",
      "You’re carrying some sunshine — let’s give it somewhere fun to go:",
      "A small celebration tucked inside the machine for your good mood:",
      "While things feel light, try this on for size:",
    ],
    items: [
      {
        kind: "challenge",
        text: "Do a two-second victory wiggle for something tiny you got done today.",
      },
      {
        kind: "prompt",
        text: "Draw the happiest shoe in the world — give it wings, stripes, or tiny bells.",
      },
      {
        kind: "kindness",
        text: "Send a one-line message to someone telling them a small thing they’re great at.",
      },
      {
        kind: "fact",
        text: "Sea otters hold hands while sleeping so they don’t drift away from their friends.",
      },
      {
        kind: "challenge",
        text: "Name three ordinary objects in the room as if they were cozy bakery pastries.",
      },
      {
        kind: "prompt",
        text: "Sketch a celebratory flag for a made-up holiday called Little Good Things Day.",
      },
    ],
  },
  curious: {
    leadIns: [
      "For that curious itch, the machine unlocked a small drawer:",
      "You’ve got questions in the air today — here’s a tiny rabbit hole:",
      "Because you’re looking closer at the world right now:",
      "Something odd and worth wondering about, just for you:",
    ],
    items: [
      {
        kind: "fact",
        text: "Octopuses have three hearts, and two of them pause when they swim.",
      },
      {
        kind: "challenge",
        text: "Find one tiny detail within arm’s reach that you have never properly looked at before.",
      },
      {
        kind: "prompt",
        text: "Draw what you think lives inside a forgotten coat pocket in a museum.",
      },
      {
        kind: "fact",
        text: "Honeybees can recognize human faces, though nobody knows what they think of our hats.",
      },
      {
        kind: "challenge",
        text: "Look out a window or across the room and invent the backstory of one shadow.",
      },
      {
        kind: "prompt",
        text: "Map a tiny secret room behind your nearest bookshelf.",
      },
    ],
  },
  calm: {
    leadIns: [
      "Keeping the pace slow and steady with you — here’s a quiet one:",
      "To match the stillness you’re in right now:",
      "No rush at all. Let this sit softly beside you:",
      "A unhurried little keepsake from the calm shelf:",
    ],
    items: [
      {
        kind: "calm",
        text: "Drop your shoulders an inch and let your jaw unclench on the next slow exhale.",
      },
      {
        kind: "prompt",
        text: "Draw slow, overlapping ripples on a pond until the page feels quiet.",
      },
      {
        kind: "calm",
        text: "Notice three steady sounds around you, like a room softly humming to itself.",
      },
      {
        kind: "fact",
        text: "Trees in a forest share water and nutrients underground through fungal threads.",
      },
      {
        kind: "challenge",
        text: "Take one unhurried sip of water and pretend you’re sitting on a sunny porch.",
      },
      {
        kind: "kindness",
        text: "Give yourself permission to leave one non-urgent thing politely for tomorrow.",
      },
    ],
  },
  dreamy: {
    leadIns: [
      "Your head’s up near the clouds today — here’s something starry:",
      "Pulled straight from the lantern-lit corner of the machine:",
      "Since you’re feeling a little dreamy, wander through this:",
      "A small daydream folded up into a paper boat:",
    ],
    items: [
      {
        kind: "prompt",
        text: "Sketch a house floating on a gentle cloud, complete with a hanging plant.",
      },
      {
        kind: "fact",
        text: "There are more stars in the observable universe than grains of sand on Earth’s beaches.",
      },
      {
        kind: "calm",
        text: "Picture a tiny bookshop where rain always taps softly on the front glass.",
      },
      {
        kind: "challenge",
        text: "Invent a soft-sounding constellation name for the next bright dot you see.",
      },
      {
        kind: "prompt",
        text: "Write one sentence about a train that only runs at twilight.",
      },
      {
        kind: "kindness",
        text: "Keep a wish in the back of your mind that doesn’t need to make practical sense yet.",
      },
    ],
  },
  tired: {
    leadIns: [
      "You’re feeling a little tired today… here’s something gentle.",
      "Low battery? The machine picked the softest thing it had:",
      "No effort required for this one — just something warm while you rest:",
      "Take a breath and stay cozy; this asks almost nothing of you:",
    ],
    items: [
      {
        kind: "calm",
        text: "You don’t have to earn rest. Let the next two minutes belong to doing nothing.",
      },
      {
        kind: "kindness",
        text: "Wrap up in something warm or lean back comfortably — future-you is grateful already.",
      },
      {
        kind: "calm",
        text: "Breathe in for four slow counts, and let the exhale fall out without trying.",
      },
      {
        kind: "fact",
        text: "Koalas sleep up to twenty hours a day and nobody files a complaint about them.",
      },
      {
        kind: "kindness",
        text: "Whatever you managed today was enough, especially if getting through it took energy.",
      },
      {
        kind: "prompt",
        text: "Close your eyes for ten seconds and picture your ideal blanket fort.",
      },
    ],
  },
  chaotic: {
    leadIns: [
      "The machine rattled a little harder for your chaotic energy — catch this:",
      "High-sparkle, slightly unhinged mode engaged. Here’s your mission:",
      "Since things feel delightfully scrambled right now:",
      "The creatures pushed this button twice for your kind of energy:",
    ],
    items: [
      {
        kind: "challenge",
        text: "Speak the next sentence you say in the voice of a medieval baker guarding bread.",
      },
      {
        kind: "prompt",
        text: "Draw a pigeon wearing sunglasses who clearly runs an underground jazz club.",
      },
      {
        kind: "fact",
        text: "Wombat poop is cube-shaped so it doesn’t roll off rocks when marking territory.",
      },
      {
        kind: "challenge",
        text: "Pick up the nearest harmless object and formally introduce it to the room.",
      },
      {
        kind: "prompt",
        text: "Make a postcard in the studio with the weirdest combination of stamp and message.",
      },
      {
        kind: "fact",
        text: "A group of flamingos is officially called a flamboyance.",
      },
    ],
  },
  hopeful: {
    leadIns: [
      "A little green sprout popped out to match your hopeful mood:",
      "Looking toward brighter corners today — take this along:",
      "Here’s something small and encouraging to tuck into your pocket:",
      "Because something good is quietly taking root:",
    ],
    items: [
      {
        kind: "kindness",
        text: "Leave a warm note on the Kindness Wall for someone who might arrive tired.",
      },
      {
        kind: "calm",
        text: "Small beginnings rarely look dramatic while they’re happening — keep going gently.",
      },
      {
        kind: "prompt",
        text: "Draw a tiny sprout pushing cheerfully through a crack in the sidewalk.",
      },
      {
        kind: "fact",
        text: "Some lotus seeds have sprouted after resting quietly for more than a thousand years.",
      },
      {
        kind: "challenge",
        text: "Write down one small thing you’re quietly looking forward to this week.",
      },
      {
        kind: "kindness",
        text: "Drop a wish into the Dream Jar and give it a bright color.",
      },
    ],
  },
  existing: {
    leadIns: [
      "Just existing counts plenty here. Here’s a zero-pressure parcel:",
      "Clocked in at the Existing Office? Here’s a tiny break-room treat:",
      "No big feelings required — the machine slipped this under the door:",
      "A solid, friendly nod from the machine to you:",
    ],
    items: [
      {
        kind: "kindness",
        text: "You are allowed to have an ordinary, unremarkable, perfectly okay day.",
      },
      {
        kind: "fact",
        text: "Bananas are berries, while strawberries are technically not — nothing needs to make sense.",
      },
      {
        kind: "calm",
        text: "Wiggle your toes once just to check in with gravity, then carry on being.",
      },
      {
        kind: "challenge",
        text: "Pet Wobble or Moss in the meadow once. That is the entire assignment.",
      },
      {
        kind: "prompt",
        text: "Doodle a single potato with a tiny hat. No shading necessary.",
      },
      {
        kind: "kindness",
        text: "Having a glass of water counts as taking care of a complex houseplant (you).",
      },
    ],
  },
};

export const GENERAL_SURPRISES: MoodSurprisePack = {
  leadIns: [
    "No mood picked yet, so the machine reached deep into its hat:",
    "A little wildcard surprise from the middle shelf:",
    "Here’s something small, chosen at random just for this moment:",
    "The brass lever clicked and dropped out a stray treasure:",
  ],
  items: [
    {
      kind: "kindness",
      text: "You opened a machine in a tiny world, and it noticed you.",
    },
    {
      kind: "fact",
      text: "Cows have best friends and get happier when they get to graze together.",
    },
    {
      kind: "challenge",
      text: "Catch five stars in the arcade, or simply watch them drift across the sky.",
    },
    {
      kind: "prompt",
      text: "Draw a tiny house with a slightly crooked chimney in the Creative Studio.",
    },
    {
      kind: "calm",
      text: "Let your shoulders settle down away from your ears for one quiet breath.",
    },
  ],
};

function pickWithoutImmediateRepeat<T>(
  items: T[],
  previousKey: string | null,
  getKey: (item: T) => string,
  rng = Math.random,
): T {
  const candidates =
    previousKey !== null && items.length > 1
      ? items.filter((item) => getKey(item) !== previousKey)
      : items;
  const pool = candidates.length > 0 ? candidates : items;
  const index = Math.floor(rng() * pool.length);
  return pool[index] ?? items[0]!;
}

export function pickMoodSurprise({
  mood,
  dbPool = [],
  dreams = [],
  lastText = null,
  lastLeadIn = null,
  rng = Math.random,
}: {
  mood: Mood | null;
  dbPool?: SurpriseEntry[];
  dreams?: Dream[];
  lastText?: string | null;
  lastLeadIn?: string | null;
  rng?: () => number;
}): DrawnSurprise {
  if (mood) {
    const pack = MOOD_SURPRISES[mood];
    const picked = pickWithoutImmediateRepeat(pack.items, lastText, (item) => item.text, rng);
    const leadIn = pickWithoutImmediateRepeat(pack.leadIns, lastLeadIn, (item) => item, rng);
    return { ...picked, leadIn, mood };
  }

  const publicDreams = dreams.filter((d) => !d.isPrivate);
  const dreamEntries: SurpriseEntry[] = publicDreams.map((d) => ({
    kind: "dream",
    text: `“${d.message}” — ${displayName(d.name, Boolean(d.name_shared))}`,
  }));

  const leadIn = pickWithoutImmediateRepeat(
    GENERAL_SURPRISES.leadIns,
    lastLeadIn,
    (item) => item,
    rng,
  );

  if (dreamEntries.length > 0 && rng() < 0.166) {
    const pickedDream = pickWithoutImmediateRepeat(
      dreamEntries,
      lastText,
      (item) => item.text,
      rng,
    );
    return { ...pickedDream, leadIn, mood: null };
  }

  const combinedGeneral: SurpriseEntry[] = [...GENERAL_SURPRISES.items, ...dbPool];
  const uniqueByText = Array.from(new Map(combinedGeneral.map((e) => [e.text, e])).values());
  const picked = pickWithoutImmediateRepeat(uniqueByText, lastText, (item) => item.text, rng);
  return { ...picked, leadIn, mood: null };
}
