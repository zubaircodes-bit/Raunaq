-- Raunaq event banner images
-- Adds banner_url to events and grants access to the event-banners storage bucket.

ALTER TABLE events
    ADD COLUMN IF NOT EXISTS banner_url TEXT;

COMMENT ON COLUMN events.banner_url IS
    'Public URL of the event banner image stored in the event-banners bucket.';

-- Event banner images are publicly readable.
INSERT INTO storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
VALUES (
    'event-banners',
    'event-banners',
    TRUE,
    5242880,
    ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif']
)
ON CONFLICT (id) DO UPDATE
    SET public = TRUE,
        file_size_limit = 5242880,
        allowed_mime_types = ARRAY['image/jpeg', 'image/png', 'image/webp', 'image/gif'];

-- Anyone can read banner objects (public bucket); only the uploader/admins write.
DROP POLICY IF EXISTS "Event banners are publicly readable" ON storage.objects;
CREATE POLICY "Event banners are publicly readable" ON storage.objects
    FOR SELECT USING (bucket_id = 'event-banners');

DROP POLICY IF EXISTS "Users can upload their own event banners" ON storage.objects;
CREATE POLICY "Users can upload their own event banners" ON storage.objects
    FOR INSERT WITH CHECK (
        bucket_id = 'event-banners'
        AND auth.uid() IS NOT NULL
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can update their own event banners" ON storage.objects;
CREATE POLICY "Users can update their own event banners" ON storage.objects
    FOR UPDATE USING (
        bucket_id = 'event-banners'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );

DROP POLICY IF EXISTS "Users can delete their own event banners" ON storage.objects;
CREATE POLICY "Users can delete their own event banners" ON storage.objects
    FOR DELETE USING (
        bucket_id = 'event-banners'
        AND (storage.foldername(name))[1] = auth.uid()::text
    );