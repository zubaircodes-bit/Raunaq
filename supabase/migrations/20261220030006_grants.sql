-- Raunaq: grant table privileges to the anon/authenticated roles.
-- Supabase's publishable key maps to the `anon` role, which needs explicit
-- GRANTs to reach the RLS policies on tables created via migrations.

GRANT USAGE ON SCHEMA public TO anon, authenticated;

GRANT SELECT ON events, organizers, organizer_contacts, profiles, reports, review_log
    TO anon, authenticated;
GRANT SELECT, INSERT, UPDATE, DELETE ON saved_events, reminders, submissions_private
    TO authenticated;
GRANT INSERT, UPDATE ON reports TO authenticated;
GRANT SELECT ON submissions_private TO authenticated;

-- Service role retains full access (used by server-side scripts).