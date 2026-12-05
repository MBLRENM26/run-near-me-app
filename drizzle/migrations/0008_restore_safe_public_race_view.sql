-- Restore the deliberate safe-projection boundary from September 2026.
-- Invoker permissions cannot work while the base events table is private.
-- Rollback: ALTER VIEW public.events_public_v1 SET (security_invoker = true);
ALTER VIEW public.events_public_v1 SET (security_invoker = false, security_barrier = true);
GRANT SELECT ON public.events_public_v1 TO anon, authenticated;

-- Regression assertions: visitors can use only the projection, never the base.
DO $$
DECLARE
  visitor text;
BEGIN
  IF NOT EXISTS (
    SELECT 1 FROM pg_class c JOIN pg_namespace n ON n.oid = c.relnamespace
    WHERE n.nspname = 'public' AND c.relname = 'events_public_v1'
      AND c.reloptions @> ARRAY['security_invoker=false', 'security_barrier=true']::text[]
  ) THEN
    RAISE EXCEPTION 'Public race view must use the safe owner projection and security barrier';
  END IF;
  FOREACH visitor IN ARRAY ARRAY['anon', 'authenticated'] LOOP
    IF NOT has_table_privilege(visitor, 'public.events_public_v1', 'SELECT') THEN
      RAISE EXCEPTION 'Visitor % cannot read the public race projection', visitor;
    END IF;
    IF has_any_column_privilege(visitor, 'public.events', 'SELECT') THEN
      RAISE EXCEPTION 'Visitor % must not read the underlying race records', visitor;
    END IF;
  END LOOP;
  IF EXISTS (
    SELECT 1 FROM information_schema.columns
    WHERE table_schema = 'public' AND table_name = 'events_public_v1'
      AND column_name IN ('source', 'source_url', 'contact_email', 'contact_phone')
  ) THEN
    RAISE EXCEPTION 'Private source or contact fields must not appear in the public race projection';
  END IF;
END $$;