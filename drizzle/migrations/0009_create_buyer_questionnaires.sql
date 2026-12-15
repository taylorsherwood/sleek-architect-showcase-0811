CREATE TABLE public.buyer_questionnaires (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  buyer_name text NOT NULL,
  buyer_email text NOT NULL,
  buyer_phone text NOT NULL,
  answers jsonb NOT NULL DEFAULT '{}'::jsonb,
  page_url text,
  user_agent text,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX buyer_questionnaires_created_at_idx ON public.buyer_questionnaires (created_at DESC, id);
GRANT SELECT, DELETE ON public.buyer_questionnaires TO authenticated;
GRANT ALL ON public.buyer_questionnaires TO service_role;
ALTER TABLE public.buyer_questionnaires ENABLE ROW LEVEL SECURITY;
CREATE POLICY "Admins can view buyer questionnaires" ON public.buyer_questionnaires
  FOR SELECT TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));
CREATE POLICY "Admins can delete buyer questionnaires" ON public.buyer_questionnaires
  FOR DELETE TO authenticated
  USING ((select public.has_role((select auth.uid()), 'admin'::public.app_role)));