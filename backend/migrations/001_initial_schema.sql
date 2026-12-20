-- Enable required extensions
CREATE EXTENSION IF NOT EXISTS "pgcrypto";

-- Custom types
CREATE TYPE event_category AS ENUM ('hackathon', 'competition', 'meetup', 'design', 'tech_talk', 'workshop');
CREATE TYPE event_format AS ENUM ('online', 'in_person', 'hybrid');
CREATE TYPE event_status AS ENUM ('pending', 'approved', 'rejected');
CREATE TYPE event_source AS ENUM ('submission', 'seed');
CREATE TYPE user_role AS ENUM ('user', 'reviewer', 'admin');
CREATE TYPE notification_mode AS ENUM ('off', 'in_app', 'push');
CREATE TYPE reminder_offset AS ENUM ('1d', '1h');
CREATE TYPE report_reason AS ENUM ('spam', 'inappropriate', 'wrong_info', 'cancelled', 'other');
CREATE TYPE review_action AS ENUM ('approved', 'edited', 'rejected', 'restored', 'reported_resolved');

-- Organizers table
CREATE TABLE organizers (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    name TEXT NOT NULL,
    bio TEXT,
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Events table (public data)
CREATE TABLE events (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    title TEXT NOT NULL,
    category event_category NOT NULL,
    format event_format NOT NULL,
    city TEXT,
    venue_or_url TEXT NOT NULL,
    starts_at TIMESTAMPTZ NOT NULL,
    ends_at TIMESTAMPTZ,
    time_zone TEXT NOT NULL DEFAULT 'Asia/Karachi',
    description TEXT NOT NULL,
    registration_url TEXT,
    is_paid BOOLEAN NOT NULL DEFAULT FALSE,
    organizer_id UUID NOT NULL REFERENCES organizers(id),
    status event_status NOT NULL DEFAULT 'pending',
    featured BOOLEAN NOT NULL DEFAULT FALSE,
    rejection_reason TEXT,
    source event_source NOT NULL DEFAULT 'submission',
    created_by UUID REFERENCES auth.users(id),
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Organizer contacts (private - admin and owner only)
CREATE TABLE organizer_contacts (
    organizer_id UUID PRIMARY KEY REFERENCES organizers(id) ON DELETE CASCADE,
    email TEXT NOT NULL
);

-- Submissions private data (never returned to unauthenticated clients)
CREATE TABLE submissions_private (
    event_id UUID PRIMARY KEY REFERENCES events(id) ON DELETE CASCADE,
    submitter_contact TEXT NOT NULL,
    consent_given BOOLEAN NOT NULL DEFAULT FALSE,
    submitted_ip_hash TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- User profiles
CREATE TABLE profiles (
    id UUID PRIMARY KEY REFERENCES auth.users(id) ON DELETE CASCADE,
    display_name TEXT,
    role user_role NOT NULL DEFAULT 'user',
    blocked BOOLEAN NOT NULL DEFAULT FALSE,
    block_reason TEXT,
    default_city TEXT,
    theme TEXT NOT NULL DEFAULT 'system',
    notification_mode notification_mode NOT NULL DEFAULT 'in_app',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    updated_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Saved events (user-event pairs)
CREATE TABLE saved_events (
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    PRIMARY KEY (user_id, event_id)
);

-- Reminders
CREATE TABLE reminders (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    user_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    "offset" reminder_offset NOT NULL,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    sent_at TIMESTAMPTZ,
    UNIQUE (user_id, event_id, "offset")
);

-- Reports
CREATE TABLE reports (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    reporter_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    reason report_reason NOT NULL,
    note TEXT,
    status TEXT NOT NULL DEFAULT 'open',
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Review log (audit trail)
CREATE TABLE review_log (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    event_id UUID NOT NULL REFERENCES events(id) ON DELETE CASCADE,
    reviewer_id UUID NOT NULL REFERENCES auth.users(id) ON DELETE CASCADE,
    action review_action NOT NULL,
    note TEXT,
    created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

-- Indexes for common queries
CREATE INDEX idx_events_status_starts_at ON events(status, starts_at) WHERE status = 'approved';
CREATE INDEX idx_events_category ON events(category);
CREATE INDEX idx_events_city ON events(city);
CREATE INDEX idx_events_organizer ON events(organizer_id);
CREATE INDEX idx_events_created_by ON events(created_by);
CREATE INDEX idx_saved_events_user ON saved_events(user_id);
CREATE INDEX idx_reminders_user ON reminders(user_id);
CREATE INDEX idx_reminders_unsent ON reminders(user_id, event_id) WHERE sent_at IS NULL;
CREATE INDEX idx_reports_event ON reports(event_id);
CREATE INDEX idx_review_log_event ON review_log(event_id);
CREATE INDEX idx_profiles_role ON profiles(role);

-- Updated_at trigger function
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
    NEW.updated_at = NOW();
    RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- Apply updated_at triggers
CREATE TRIGGER update_events_updated_at BEFORE UPDATE ON events
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

CREATE TRIGGER update_profiles_updated_at BEFORE UPDATE ON profiles
    FOR EACH ROW EXECUTE FUNCTION update_updated_at_column();

-- Row Level Security Policies
ALTER TABLE events ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizers ENABLE ROW LEVEL SECURITY;
ALTER TABLE organizer_contacts ENABLE ROW LEVEL SECURITY;
ALTER TABLE submissions_private ENABLE ROW LEVEL SECURITY;
ALTER TABLE profiles ENABLE ROW LEVEL SECURITY;
ALTER TABLE saved_events ENABLE ROW LEVEL SECURITY;
ALTER TABLE reminders ENABLE ROW LEVEL SECURITY;
ALTER TABLE reports ENABLE ROW LEVEL SECURITY;
ALTER TABLE review_log ENABLE ROW LEVEL SECURITY;

-- Events policies
-- Anyone can read approved events
CREATE POLICY "Anyone can read approved events" ON events
    FOR SELECT USING (status = 'approved');

-- Users can read their own pending/rejected events
CREATE POLICY "Users can read own submissions" ON events
    FOR SELECT USING (
        auth.uid() = created_by
        AND status IN ('pending', 'rejected')
    );

-- Reviewers and admins can read all events
CREATE POLICY "Reviewers can read all events" ON events
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Only reviewers/admins can change event status
CREATE POLICY "Only reviewers can update event status" ON events
    FOR UPDATE USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    )
    WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Users can insert their own submissions
CREATE POLICY "Users can insert submissions" ON events
    FOR INSERT WITH CHECK (
        auth.uid() = created_by
        AND status = 'pending'
        AND source = 'submission'
    );

-- Organizers policies
-- Anyone can read organizers of approved events
CREATE POLICY "Anyone can read organizers of approved events" ON organizers
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM events
            WHERE events.organizer_id = organizers.id
            AND events.status = 'approved'
        )
    );

-- Organizer contacts - only admin and owner
CREATE POLICY "Admin and owner can read organizer contacts" ON organizer_contacts
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM organizers
            WHERE organizers.id = organizer_contacts.organizer_id
            AND (
                organizers.created_by = auth.uid()
                OR EXISTS (
                    SELECT 1 FROM profiles
                    WHERE id = auth.uid()
                    AND role = 'admin'
                )
            )
        )
    );

-- Submissions private - only submitter, reviewers, admins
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

-- Profiles policies
-- Users can read and write their own profile
CREATE POLICY "Users can read own profile" ON profiles
    FOR SELECT USING (auth.uid() = id);

CREATE POLICY "Users can update own profile" ON profiles
    FOR UPDATE USING (auth.uid() = id)
    WITH CHECK (auth.uid() = id);

-- Admins can read all profiles
CREATE POLICY "Admins can read all profiles" ON profiles
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role = 'admin'
        )
    );

-- Only admins can change roles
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

-- Saved events policies
-- Users can read/write their own saved events
CREATE POLICY "Users can manage own saved events" ON saved_events
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Reminders policies
-- Users can manage their own reminders
CREATE POLICY "Users can manage own reminders" ON reminders
    FOR ALL USING (auth.uid() = user_id)
    WITH CHECK (auth.uid() = user_id);

-- Reports policies
-- Users can create reports
CREATE POLICY "Users can create reports" ON reports
    FOR INSERT WITH CHECK (auth.uid() = reporter_id);

-- Users can read their own reports
CREATE POLICY "Users can read own reports" ON reports
    FOR SELECT USING (auth.uid() = reporter_id);

-- Reviewers and admins can read all reports
CREATE POLICY "Reviewers can read all reports" ON reports
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Review log policies
-- Reviewers and admins can read review log
CREATE POLICY "Reviewers can read review log" ON review_log
    FOR SELECT USING (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Reviewers can insert review log entries
CREATE POLICY "Reviewers can insert review log" ON review_log
    FOR INSERT WITH CHECK (
        EXISTS (
            SELECT 1 FROM profiles
            WHERE id = auth.uid()
            AND role IN ('reviewer', 'admin')
        )
    );

-- Function to hash IP address for privacy
CREATE OR REPLACE FUNCTION hash_ip(ip TEXT) RETURNS TEXT AS $$
BEGIN
    RETURN encode(digest(ip, 'sha256'), 'hex');
END;
$$ LANGUAGE plpgsql SECURITY DEFINER;