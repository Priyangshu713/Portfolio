-- ============================================
-- Story Items Table Setup
-- Run this in Supabase Dashboard → SQL Editor
-- (This is for the My Story section: Journey, Courses, Achievements)
-- ============================================

CREATE TABLE IF NOT EXISTS story_items (
  id SERIAL PRIMARY KEY,
  type TEXT NOT NULL CHECK (type IN ('journey', 'course', 'achievement')),
  title TEXT NOT NULL,
  subtitle TEXT NOT NULL DEFAULT '',
  year TEXT NOT NULL DEFAULT '',
  description TEXT NOT NULL DEFAULT '',
  icon TEXT NOT NULL DEFAULT 'book',
  certificate TEXT,
  sort_order INT DEFAULT 0,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE story_items ENABLE ROW LEVEL SECURITY;

-- Public can read visible items
CREATE POLICY "Public can read visible story_items" ON story_items
  FOR SELECT USING (is_visible = TRUE);

-- Admin can read all
CREATE POLICY "Admin can read all story_items" ON story_items
  FOR SELECT TO authenticated USING (TRUE);

-- Admin full write access
CREATE POLICY "Admin can insert story_items" ON story_items
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update story_items" ON story_items
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete story_items" ON story_items
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- STORAGE BUCKET for certificate images
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('certificate-images', 'certificate-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload certificate images
CREATE POLICY "Admin can upload certificates" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'certificate-images');

CREATE POLICY "Admin can update certificates" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'certificate-images');

CREATE POLICY "Admin can delete certificates" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'certificate-images');

-- Allow anyone to read certificate images (public)
CREATE POLICY "Public can read certificates" ON storage.objects
  FOR SELECT USING (bucket_id = 'certificate-images');

