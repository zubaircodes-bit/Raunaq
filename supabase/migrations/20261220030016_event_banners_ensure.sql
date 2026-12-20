-- Raunaq: ensure event-banners storage bucket and policies exist.
-- Safe to re-run: bucket upsert via ON CONFLICT, policies use DROP IF EXISTS.

-- Create the bucket if missing (idempotent).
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

-- Public read for banner objects.
DROP POLICY IF EXISTS "Event banners are publicly readable" ON storage.objects;
CREATE POLICY "Event banners are publicly readable" ON storage.objects
  FOR SELECT USING (bucket_id = 'event-banners');

-- Authenticated users can upload to their own folder.
DROP POLICY IF EXISTS "Users can upload their own event banners" ON storage.objects;
CREATE POLICY "Users can upload their own event banners" ON storage.objects
  FOR INSERT WITH CHECK (
    bucket_id = 'event-banners'
    AND auth.uid() IS NOT NULL
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can update their own objects.
DROP POLICY IF EXISTS "Users can update their own event banners" ON storage.objects;
CREATE POLICY "Users can update their own event banners" ON storage.objects
  FOR UPDATE USING (
    bucket_id = 'event-banners'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );

-- Authenticated users can delete their own objects.
DROP POLICY IF EXISTS "Users can delete their own event banners" ON storage.objects;
CREATE POLICY "Users can delete their own event banners" ON storage.objects
  FOR DELETE USING (
    bucket_id = 'event-banners'
    AND (storage.foldername(name))[1] = auth.uid()::text
  );
