CREATE TABLE public.dreams (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name text NOT NULL DEFAULT 'a wanderer' CHECK (char_length(name) <= 40),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 240),
  color text NOT NULL DEFAULT 'terra' CHECK (color IN ('terra','sky','moss','sun','rose')),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.kindness_notes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL CHECK (char_length(message) BETWEEN 1 AND 180),
  sender text NOT NULL DEFAULT 'someone kind' CHECK (char_length(sender) <= 40),
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.creature_pets (
  name text PRIMARY KEY,
  pets integer NOT NULL DEFAULT 0
);
CREATE TABLE public.surprises (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind text NOT NULL,
  text text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.dreams TO anon, authenticated;
GRANT SELECT, INSERT ON public.kindness_notes TO anon, authenticated;
GRANT SELECT ON public.creature_pets TO anon, authenticated;
GRANT SELECT ON public.surprises TO anon, authenticated;
GRANT ALL ON public.dreams, public.kindness_notes, public.creature_pets, public.surprises TO service_role;

ALTER TABLE public.dreams ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.kindness_notes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.creature_pets ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.surprises ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read dreams" ON public.dreams FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can leave a dream" ON public.dreams FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can read kindness notes" ON public.kindness_notes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can send a kindness note" ON public.kindness_notes FOR INSERT TO anon, authenticated WITH CHECK (true);
CREATE POLICY "Anyone can see pet counts" ON public.creature_pets FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can draw a surprise" ON public.surprises FOR SELECT TO anon, authenticated USING (true);

CREATE OR REPLACE FUNCTION public.pet_creature(_name text)
RETURNS integer LANGUAGE sql SECURITY DEFINER SET search_path = public AS $$
  UPDATE public.creature_pets SET pets = pets + 1 WHERE name = _name RETURNING pets;
$$;
REVOKE EXECUTE ON FUNCTION public.pet_creature(text) FROM public;
GRANT EXECUTE ON FUNCTION public.pet_creature(text) TO anon, authenticated, service_role;

INSERT INTO public.creature_pets (name, pets) VALUES ('wobble', 2841), ('pip', 1932), ('moss', 3507);

INSERT INTO public.dreams (name, message, color) VALUES
  ('Marisol', 'a little house with a round door and too many plants', 'moss'),
  ('Theo', 'to learn the accordion without the neighbors moving away', 'sun'),
  ('Juniper', 'to see snow fall over the ocean, just once', 'sky'),
  ('Bea', 'a bakery that sells one perfect warm bun at midnight', 'terra'),
  ('Oskar', 'to remember every single one of my dreams by morning', 'rose');

INSERT INTO public.kindness_notes (message, sender) VALUES
  ('you have made it through every hard day so far. that is a very good record.', 'a friendly stranger'),
  ('the way you laughed at that thing last week? it mattered more than you know.', 'someone who noticed'),
  ('you are allowed to rest. the world will still be here tomorrow.', 'a fellow tired human'),
  ('somewhere a plant is growing just because you watered it.', 'the garden committee');

INSERT INTO public.surprises (kind, text) VALUES
  ('kindness', 'someone, somewhere, just thought "I hope they''re okay" — and they meant you.'),
  ('kindness', 'you bring a certain energy to rooms. people notice, even when they don''t say so.'),
  ('kindness', 'you have survived 100% of your worst days so far. the streak is genuinely impressive.'),
  ('fact', 'a group of flamingos is called a flamboyance. a group of crows is a murder. birds are dramatic.'),
  ('fact', 'honey never spoils. archaeologists have tasted 3,000-year-old honey and lived to publish about it.'),
  ('fact', 'sea otters hold paws while they sleep so they don''t drift apart from each other overnight.'),
  ('fact', 'wombats poop cubes. nobody is entirely sure how they feel about it.'),
  ('challenge', 'compliment the next person you talk to. specifically. about something small.'),
  ('challenge', 'drink a glass of water like you''re the main character in an ad about hydration.'),
  ('challenge', 'go to the nearest window and find one thing you''ve never noticed before. report back to yourself.'),
  ('prompt', 'draw a creature that is 90% hat. give it a name and a job.'),
  ('prompt', 'draw the outside of your home as if it were a little shop. what does it sell?'),
  ('prompt', 'invent a tiny hidden door somewhere in your home. where does it lead?'),
  ('prompt', 'design a flag for a country the size of a bathtub. what are its three laws?'),
  ('calm', 'put one hand on your chest. feel that? that is a lifetime of heartbeats, still showing up for you.'),
  ('calm', 'nothing needs to be solved in the next sixty seconds. enjoy the loophole.'),
  ('calm', 'the day is allowed to be unfinished. so are you.'),
  ('calm', 'soften your shoulders. unclench your jaw. there. that was the whole exercise.');