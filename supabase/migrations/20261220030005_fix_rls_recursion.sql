-- Raunaq fix: replace self-referencing profiles RLS subqueries with
-- SECURITY DEFINER helpers to avoid infinite recursion.

CREATE OR REPLACE FUNCTION public.is_reviewer_or_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role IN ('reviewer', 'admin')
  );
$$;

CREATE OR REPLACE FUNCTION public.is_admin()
RETURNS BOOLEAN
LANGUAGE sql
SECURITY DEFINER
SET search_path = public
AS $$
  SELECT EXISTS (
    SELECT 1 FROM public.profiles
    WHERE id = auth.uid() AND role = 'admin'
  );
$$;

REVOKE ALL ON FUNCTION public.is_reviewer_or_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_reviewer_or_admin() TO authenticated, anon;
REVOKE ALL ON FUNCTION public.is_admin() FROM PUBLIC;
GRANT EXECUTE ON FUNCTION public.is_admin() TO authenticated, anon;

-- Events: reviewers/admins can read all events
DROP POLICY IF EXISTS "Reviewers can read all events" ON events;
CREATE POLICY "Reviewers can read all events" ON events
    FOR SELECT USING (public.is_reviewer_or_admin());

-- Events: only reviewers/admins can change status
DROP POLICY IF EXISTS "Only reviewers can update event status" ON events;
CREATE POLICY "Only reviewers can update event status" ON events
    FOR UPDATE USING (public.is_reviewer_or_admin())
    WITH CHECK (public.is_reviewer_or_admin());

-- Organizer contacts: owner or admin
DROP POLICY IF EXISTS "Admin and owner can read organizer contacts" ON organizer_contacts;
CREATE POLICY "Admin and owner can read organizer contacts" ON organizer_contacts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM organizers
            WHERE organizers.id = organizer_contacts.organizer_id
            AND (
                organizers.created_by = auth.uid()
                OR public.is_admin()
            )
        )
    );

-- Private submissions: submitter or reviewer/admin
DROP POLICY IF EXISTS "Submitter and reviewers can read private submissions" ON submissions_private;
CREATE POLICY "Submitter and reviewers can read private submissions" ON submissions_private
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM events
            WHERE events.id = submissions_private.event_id
            AND (
                events.created_by = auth.uid()
                OR public.is_reviewer_or_admin()
            )
        )
    );

-- Profiles: admins can read all profiles (was recursive)
DROP POLICY IF EXISTS "Admins can read all profiles" ON profiles;
CREATE POLICY "Admins can read all profiles" ON profiles
    FOR SELECT USING (public.is_admin());

-- Profiles: only admins can change roles (was recursive)
DROP POLICY IF EXISTS "Only admins can update roles" ON profiles;
CREATE POLICY "Only admins can update roles" ON profiles
    FOR UPDATE USING (public.is_admin())
    WITH CHECK (public.is_admin());

-- Reports: reviewers/admins can read all reports
DROP POLICY IF EXISTS "Reviewers can read all reports" ON reports;
CREATE POLICY "Reviewers can read all reports" ON reports
    FOR SELECT USING (public.is_reviewer_or_admin());

-- Review log: reviewers/admins can read and insert
DROP POLICY IF EXISTS "Reviewers can read review log" ON review_log;
CREATE POLICY "Reviewers can read review log" ON review_log
    FOR SELECT USING (public.is_reviewer_or_admin());

DROP POLICY IF EXISTS "Reviewers can insert review log" ON review_log;
CREATE POLICY "Reviewers can insert review log" ON review_log
    FOR INSERT WITH CHECK (public.is_reviewer_or_admin());