ALTER TABLE public.dreams ADD COLUMN name_shared boolean NOT NULL DEFAULT false;

CREATE TABLE public.wishes (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  message text NOT NULL,
  name text NOT NULL DEFAULT 'Anonymous',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shared_drawings (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  image text NOT NULL,
  name text NOT NULL DEFAULT 'Anonymous',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.shared_postcards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  backdrop text NOT NULL,
  stamp text NOT NULL,
  message text NOT NULL DEFAULT '',
  name text NOT NULL DEFAULT 'Anonymous',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.mural_marks (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  color text NOT NULL,
  size integer NOT NULL DEFAULT 6,
  points jsonb NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE TABLE public.reactions (
  item_kind text NOT NULL,
  item_id uuid NOT NULL,
  count integer NOT NULL DEFAULT 0,
  PRIMARY KEY (item_kind, item_id)
);
CREATE TABLE public.reports (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  item_kind text NOT NULL,
  item_id uuid NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

GRANT SELECT, INSERT ON public.wishes, public.shared_drawings, public.shared_postcards, public.mural_marks TO anon, authenticated;
GRANT SELECT ON public.reactions TO anon, authenticated;
GRANT INSERT ON public.reports TO anon, authenticated;
GRANT ALL ON public.wishes, public.shared_drawings, public.shared_postcards, public.mural_marks, public.reactions, public.reports TO service_role;

ALTER TABLE public.wishes ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_drawings ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.shared_postcards ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.mural_marks ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reactions ENABLE ROW LEVEL SECURITY;
ALTER TABLE public.reports ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Anyone can read wishes" ON public.wishes FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can leave a valid wish" ON public.wishes FOR INSERT TO anon, authenticated WITH CHECK (
  char_length(btrim(message)) BETWEEN 1 AND 160 AND char_length(name) BETWEEN 1 AND 40
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE POLICY "Anyone can see shared drawings" ON public.shared_drawings FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can share a valid drawing" ON public.shared_drawings FOR INSERT TO anon, authenticated WITH CHECK (
  image LIKE 'data:image/jpeg;base64,%' AND char_length(image) <= 200000 AND char_length(name) BETWEEN 1 AND 40
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE POLICY "Anyone can see shared postcards" ON public.shared_postcards FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can share a valid postcard" ON public.shared_postcards FOR INSERT TO anon, authenticated WITH CHECK (
  backdrop IN ('meadow','night','seaside','sunset') AND stamp IN ('star','wobble','flower','moon')
  AND char_length(message) <= 140 AND char_length(name) BETWEEN 1 AND 40
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE POLICY "Anyone can see the mural" ON public.mural_marks FOR SELECT TO anon, authenticated USING (true);
CREATE POLICY "Anyone can add a small mark" ON public.mural_marks FOR INSERT TO anon, authenticated WITH CHECK (
  color ~ '^#[0-9A-Fa-f]{6}$' AND size BETWEEN 2 AND 24
  AND jsonb_typeof(points) = 'array' AND jsonb_array_length(points) BETWEEN 1 AND 300
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE POLICY "Anyone can see reaction counts" ON public.reactions FOR SELECT TO anon, authenticated USING (true);

CREATE POLICY "Anyone can file a report" ON public.reports FOR INSERT TO anon, authenticated WITH CHECK (
  item_kind IN ('dream','wish','drawing','postcard','kindness')
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute');

CREATE OR REPLACE FUNCTION public.react_to(_kind text, _id uuid)
RETURNS integer LANGUAGE plpgsql SECURITY DEFINER SET search_path = public AS $$
DECLARE n integer;
BEGIN
  IF _kind NOT IN ('dream','wish','drawing','postcard','kindness') THEN RAISE EXCEPTION 'bad kind'; END IF;
  INSERT INTO public.reactions(item_kind, item_id, count) VALUES (_kind, _id, 1)
  ON CONFLICT (item_kind, item_id) DO UPDATE SET count = public.reactions.count + 1
  RETURNING count INTO n;
  RETURN n;
END $$;
REVOKE EXECUTE ON FUNCTION public.react_to(text, uuid) FROM public;
GRANT EXECUTE ON FUNCTION public.react_to(text, uuid) TO anon, authenticated, service_role;

INSERT INTO public.wishes(message) VALUES
 ('that everyone gets one perfectly quiet morning this week'),
 ('more benches under big trees'),
 ('that the lost socks are somewhere having fun'),
 ('for every grandparent to get a phone call today');
INSERT INTO public.mural_marks(color, size, points) VALUES
 ('#C96F42', 8, '[[120,300],[180,240],[240,300],[300,240],[360,300]]'),
 ('#5E8C58', 10, '[[600,420],[600,320],[640,280],[680,320],[680,420]]'),
 ('#EFB63E', 14, '[[820,120]]');