-- Raunaq: allow authenticated users to create and update their own organizers.
-- Safe to re-run: every policy uses DROP POLICY IF EXISTS before CREATE.
-- Does not modify existing rows.

-- Ensure RLS is enabled on organizers.
ALTER TABLE organizers ENABLE ROW LEVEL SECURITY;

-- Privileges required for the policies below to take effect.
GRANT SELECT ON organizers TO anon, authenticated;
GRANT INSERT ON organizers TO authenticated;
GRANT UPDATE ON organizers TO authenticated;

-- Public read: organizer names remain visible on approved events.
DROP POLICY IF EXISTS "Anyone can read organizers of approved events" ON organizers;
CREATE POLICY "Anyone can read organizers of approved events" ON organizers
  FOR SELECT
  USING (
    EXISTS (
      SELECT 1 FROM events
      WHERE events.organizer_id = organizers.id
        AND events.status = 'approved'
    )
  );

-- Allow authenticated users to insert organizers they own.
DROP POLICY IF EXISTS "Users can create organizers" ON organizers;
CREATE POLICY "Users can create organizers" ON organizers
  FOR INSERT
  WITH CHECK (auth.uid() IS NOT NULL AND created_by = auth.uid());

-- Allow authenticated users to update only organizers they created.
DROP POLICY IF EXISTS "Users can update their organizer" ON organizers;
CREATE POLICY "Users can update their organizer" ON organizers
  FOR UPDATE
  USING (created_by = auth.uid())
  WITH CHECK (created_by = auth.uid());
