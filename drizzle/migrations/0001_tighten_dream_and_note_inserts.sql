DROP POLICY IF EXISTS "Anyone can leave a dream" ON public.dreams;
CREATE POLICY "Anyone can leave a valid dream" ON public.dreams
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(message)) BETWEEN 1 AND 240
  AND char_length(name) BETWEEN 1 AND 40
  AND color IN ('terra','sky','moss','sun','rose')
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute'
);

DROP POLICY IF EXISTS "Anyone can send a kindness note" ON public.kindness_notes;
CREATE POLICY "Anyone can send a valid kindness note" ON public.kindness_notes
FOR INSERT TO anon, authenticated
WITH CHECK (
  char_length(btrim(message)) BETWEEN 1 AND 180
  AND char_length(sender) BETWEEN 1 AND 40
  AND created_at BETWEEN now() - interval '1 minute' AND now() + interval '1 minute'
);

COMMENT ON POLICY "Anyone can read dreams" ON public.dreams IS 'Intentionally public: the Dream Jar is a shared wall for all visitors; no private columns.';
COMMENT ON POLICY "Anyone can read kindness notes" ON public.kindness_notes IS 'Intentionally public: the Kindness Wall is shared with all visitors; no private columns.';