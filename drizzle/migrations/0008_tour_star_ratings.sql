ALTER TABLE public.tour_feedback
  ADD COLUMN rating smallint,
  ADD COLUMN visitor_hash text,
  ADD COLUMN updated_at timestamptz NOT NULL DEFAULT now();

ALTER TABLE public.tour_feedback ALTER COLUMN reaction SET DEFAULT 'rating';
COMMENT ON COLUMN public.tour_feedback.reaction IS 'DEPRECATED: replaced by rating';

ALTER TABLE public.tour_feedback
  ADD CONSTRAINT tour_feedback_rating_range CHECK (rating IS NULL OR rating BETWEEN 1 AND 5),
  ADD CONSTRAINT tour_feedback_comment_length CHECK (char_length(coalesce(comment, '')) <= 500);

CREATE UNIQUE INDEX tour_feedback_stop_visitor_key ON public.tour_feedback (stop_id, visitor_hash);
CREATE INDEX IF NOT EXISTS tour_feedback_tour_id_idx ON public.tour_feedback (tour_id);

DROP POLICY "Anyone can submit tour feedback" ON public.tour_feedback;
REVOKE INSERT, UPDATE, DELETE ON public.tour_feedback FROM anon;

CREATE FUNCTION public.save_tour_feedback(_tour_id uuid, _stop_id uuid, _visitor_token text, _rating integer, _comment text)
RETURNS timestamptz
LANGUAGE plpgsql
SECURITY DEFINER
SET search_path = public
AS $$
DECLARE
  _saved timestamptz;
BEGIN
  IF _visitor_token IS NULL OR char_length(_visitor_token) < 32 OR char_length(_visitor_token) > 128 THEN
    RAISE EXCEPTION 'Invalid visitor';
  END IF;
  IF _rating IS NULL OR _rating < 1 OR _rating > 5 THEN
    RAISE EXCEPTION 'Invalid rating';
  END IF;
  IF char_length(coalesce(_comment, '')) > 500 THEN
    RAISE EXCEPTION 'Comment too long';
  END IF;
  IF NOT EXISTS (
    SELECT 1 FROM public.tour_stops s
    JOIN public.tours t ON t.id = s.tour_id
    WHERE s.id = _stop_id AND t.id = _tour_id
      AND t.status = 'published' AND t.archived = false
  ) THEN
    RAISE EXCEPTION 'Tour not available';
  END IF;

  INSERT INTO public.tour_feedback AS f (tour_id, stop_id, visitor_hash, rating, comment)
  VALUES (_tour_id, _stop_id, encode(sha256(convert_to(_visitor_token, 'UTF8')), 'hex'), _rating, nullif(btrim(_comment), ''))
  ON CONFLICT (stop_id, visitor_hash)
  DO UPDATE SET rating = excluded.rating, comment = excluded.comment, updated_at = now()
  RETURNING f.updated_at INTO _saved;
  RETURN _saved;
END;
$$;

CREATE FUNCTION public.get_my_tour_feedback(_tour_id uuid, _visitor_token text)
RETURNS TABLE (stop_id uuid, rating smallint, comment text, updated_at timestamptz)
LANGUAGE sql
STABLE
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT f.stop_id, f.rating, f.comment, f.updated_at
  FROM public.tour_feedback f
  WHERE f.tour_id = _tour_id
    AND f.rating IS NOT NULL
    AND char_length(coalesce(_visitor_token, '')) BETWEEN 32 AND 128
    AND f.visitor_hash = encode(sha256(convert_to(_visitor_token, 'UTF8')), 'hex');
$$;

REVOKE EXECUTE ON FUNCTION public.save_tour_feedback(uuid, uuid, text, integer, text) FROM public;
REVOKE EXECUTE ON FUNCTION public.get_my_tour_feedback(uuid, text) FROM public;
GRANT EXECUTE ON FUNCTION public.save_tour_feedback(uuid, uuid, text, integer, text) TO anon, authenticated, service_role;
GRANT EXECUTE ON FUNCTION public.get_my_tour_feedback(uuid, text) TO anon, authenticated, service_role;