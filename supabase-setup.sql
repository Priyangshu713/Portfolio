-- ============================================
-- Supabase Setup Script for Portfolio Admin
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================

-- 1. PROJECTS TABLE
CREATE TABLE IF NOT EXISTS projects (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  description TEXT NOT NULL,
  image TEXT NOT NULL DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  link TEXT DEFAULT '',
  github TEXT DEFAULT '',
  impact TEXT,
  metrics JSONB DEFAULT '[]',
  featured BOOLEAN DEFAULT FALSE,
  badge TEXT,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 2. TESTIMONIALS TABLE
CREATE TABLE IF NOT EXISTS testimonials (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  role TEXT NOT NULL,
  company TEXT NOT NULL,
  image TEXT,
  content TEXT NOT NULL,
  rating INTEGER DEFAULT 5,
  linkedin TEXT,
  relationship TEXT,
  featured BOOLEAN DEFAULT FALSE,
  is_visible BOOLEAN DEFAULT TRUE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 3. BLOGS TABLE
CREATE TABLE IF NOT EXISTS blogs (
  id SERIAL PRIMARY KEY,
  title TEXT NOT NULL,
  excerpt TEXT NOT NULL DEFAULT '',
  content_sections JSONB DEFAULT '[]',
  cover_image TEXT NOT NULL DEFAULT '',
  category TEXT DEFAULT '',
  tags TEXT[] DEFAULT '{}',
  published_at DATE DEFAULT CURRENT_DATE,
  read_time INTEGER DEFAULT 5,
  external_url TEXT,
  featured BOOLEAN DEFAULT FALSE,
  is_visible BOOLEAN DEFAULT TRUE,
  author JSONB NOT NULL DEFAULT '{"name":"Your Name","avatar":"","bio":""}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- ============================================
-- ROW LEVEL SECURITY (RLS)
-- ============================================

-- Enable RLS on all tables
ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE testimonials ENABLE ROW LEVEL SECURITY;
ALTER TABLE blogs ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ: anyone can read visible items (for the portfolio)
CREATE POLICY "Public can read visible projects" ON projects
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Public can read visible testimonials" ON testimonials
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Public can read visible blogs" ON blogs
  FOR SELECT USING (is_visible = TRUE);

-- ADMIN: authenticated users can read ALL items (including hidden)
CREATE POLICY "Admin can read all projects" ON projects
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can read all testimonials" ON testimonials
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can read all blogs" ON blogs
  FOR SELECT TO authenticated USING (TRUE);

-- ADMIN: full write access for authenticated users
CREATE POLICY "Admin can insert projects" ON projects
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update projects" ON projects
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete projects" ON projects
  FOR DELETE TO authenticated USING (TRUE);

-- ALLOW PUBLIC TO INSERT TESTIMONIALS
CREATE POLICY "Public can insert testimonials" ON testimonials
  FOR INSERT WITH CHECK (TRUE);

CREATE POLICY "Admin can insert testimonials" ON testimonials
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update testimonials" ON testimonials
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete testimonials" ON testimonials
  FOR DELETE TO authenticated USING (TRUE);

CREATE POLICY "Admin can insert blogs" ON blogs
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update blogs" ON blogs
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete blogs" ON blogs
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- STORAGE BUCKET for project images
-- ============================================
INSERT INTO storage.buckets (id, name, public)
VALUES ('project-images', 'project-images', TRUE)
ON CONFLICT (id) DO NOTHING;

-- Allow authenticated users to upload images
CREATE POLICY "Admin can upload images" ON storage.objects
  FOR INSERT TO authenticated WITH CHECK (bucket_id = 'project-images');

-- Allow authenticated users to update/delete images
CREATE POLICY "Admin can update images" ON storage.objects
  FOR UPDATE TO authenticated USING (bucket_id = 'project-images');

CREATE POLICY "Admin can delete images" ON storage.objects
  FOR DELETE TO authenticated USING (bucket_id = 'project-images');

-- Allow anyone to read images (public bucket)
CREATE POLICY "Public can read images" ON storage.objects
  FOR SELECT USING (bucket_id = 'project-images');

-- ============================================
-- 4. MESSAGES TABLE (Contact Form)
-- ============================================
CREATE TABLE IF NOT EXISTS messages (
  id SERIAL PRIMARY KEY,
  name TEXT NOT NULL,
  email TEXT NOT NULL,
  subject TEXT NOT NULL,
  message TEXT NOT NULL,
  is_read BOOLEAN DEFAULT FALSE,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE messages ENABLE ROW LEVEL SECURITY;

-- ALLOW PUBLIC TO INSERT MESSAGES (Crucial for contact form to work)
CREATE POLICY "Public can insert messages" ON messages
  FOR INSERT WITH CHECK (TRUE);

-- ADMIN: full access to read/update/delete messages
CREATE POLICY "Admin can read all messages" ON messages
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can update messages" ON messages
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete messages" ON messages
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- 5. PORTFOLIO SETTINGS TABLE (Recruiter Mode)
-- ============================================
CREATE TABLE IF NOT EXISTS portfolio_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;

-- ALLOW PUBLIC READ: anyone can read settings (for frontend access)
CREATE POLICY "Public can read settings" ON portfolio_settings
  FOR SELECT USING (TRUE);

-- ADMIN: full access to insert/update/delete settings
CREATE POLICY "Admin can insert settings" ON portfolio_settings
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update settings" ON portfolio_settings
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete settings" ON portfolio_settings
  FOR DELETE TO authenticated USING (TRUE);
