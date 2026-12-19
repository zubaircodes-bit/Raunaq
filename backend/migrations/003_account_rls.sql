-- Raunaq v0.2.0-accounts migration
-- Row Level Security policies for account-linked features

-- Ensure reviewers/admins can always read all events (including pending)
DROP POLICY IF EXISTS "Reviewers can read all events" ON events;
CREATE POLICY "Reviewers can read all events" ON events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Ensure submitters can read their own pending/rejected events
DROP POLICY IF EXISTS "Users can read own submissions" ON events;
CREATE POLICY "Users can read own submissions" ON events
    FOR SELECT USING (
        auth.uid() = created_by
        AND status IN ('pending', 'rejected')
    );

-- Ensure private contact details are only visible to submitter and admins
DROP POLICY IF EXISTS "Submitter and reviewers can read private submissions" ON submissions_private;
CREATE POLICY "Submitter and reviewers can read private submissions" ON submissions_private
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM events
            WHERE events.id = submissions_private.event_id
            AND (
                events.created_by = auth.uid()
                OR EXISTS (
                    SELECT 1 FROM profiles
                    WHERE id = auth.uid()
                    AND role IN ('reviewer', 'admin')
                )
            )
        )
    );

-- Ensure only admins can change roles on profiles
DROP POLICY IF EXISTS "Only admins can update roles" ON profiles;
CREATE POLICY "Only admins can update roles" ON profiles
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Ensure users can only manage their own saved events
DROP POLICY IF EXISTS "Users can manage own saved events" ON saved_events;
CREATE POLICY "Users can manage own saved events" ON saved_events
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Ensure users can only manage their own reminders
DROP POLICY IF EXISTS "Users can manage own reminders" ON reminders;
CREATE POLICY "Users can manage own reminders" ON reminders
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Ensure reviewers and admins can read all reports
DROP POLICY IF EXISTS "Reviewers can read all reports" ON reports;
CREATE POLICY "Reviewers can read all reports" ON reports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Ensure reviewers and admins can read all review log entries
DROP POLICY IF EXISTS "Reviewers can read review log" ON review_log;
CREATE POLICY "Reviewers can read review log" ON review_log
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Ensure only reviewers and admins can insert review log entries
DROP POLICY IF EXISTS "Reviewers can insert review log" ON review_log;
CREATE POLICY "Reviewers can insert review log" ON review_log
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );