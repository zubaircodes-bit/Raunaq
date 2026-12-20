-- Raunaq: auto-approve submissions and enforce block on insert

-- SECURITY DEFINER helper to read the blocked flag from profiles.
-- Avoids recursion by reading profiles directly with a fixed search_path.
CREATE OR REPLACE FUNCTION public.is_blocked()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND blocked = TRUE
  );
$$;

REVOKE ALL ON FUNCTION public.is_blocked() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_blocked() TO authenticated, anon;

-- New submissions go live immediately: default status is now 'approved'.
ALTER TABLE events ALTER COLUMN status SET DEFAULT 'approved';

-- Replace the insert policy: authenticated users can insert when not blocked.
DROP POLICY IF EXISTS "Users can insert submissions" ON events;
CREATE POLICY "Users can insert submissions" ON events
    FOR INSERT WITH CHECK (
        auth.uid() = created_by
        AND status = 'approved'
        AND source = 'submission'
        AND NOT public.is_blocked()
    );
