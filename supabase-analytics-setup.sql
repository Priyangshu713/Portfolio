-- ============================================
-- Supabase Setup Script for Analytics & Lead Tracking
-- Run this in Supabase Dashboard → SQL Editor
-- Safe to re-run (uses IF NOT EXISTS)
-- ============================================

-- 1. PAGE VIEWS TABLE (To track conversion rates)
CREATE TABLE IF NOT EXISTS page_views (
  id SERIAL PRIMARY KEY,
  ip_hash TEXT,
  user_agent TEXT,
  viewed_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable RLS
ALTER TABLE page_views ENABLE ROW LEVEL SECURITY;

-- Drop + recreate policies to avoid "already exists" errors
DROP POLICY IF EXISTS "Public can insert page views" ON page_views;
CREATE POLICY "Public can insert page views" ON page_views
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admin can read page views" ON page_views;
CREATE POLICY "Admin can read page views" ON page_views
  FOR SELECT TO authenticated USING (TRUE);


-- 2. RESUME DOWNLOADS TABLE (High-Fidelity Lead Tracking)
CREATE TABLE IF NOT EXISTS resume_downloads (
  id SERIAL PRIMARY KEY,
  -- Voluntarily Provided Info
  name TEXT,
  email TEXT,
  intent TEXT,
  
  -- Telemetry: Network & Location
  ip_address TEXT,
  org TEXT,
  asn TEXT,
  city TEXT,
  region TEXT,
  country_name TEXT,
  postal TEXT,
  timezone TEXT,
  latitude TEXT,
  longitude TEXT,
  
  -- Telemetry: Device Fingerprint & Source
  user_agent TEXT,
  device_type TEXT,
  screen_resolution TEXT,
  language TEXT,
  referrer TEXT,
  
  -- Behavior & Conversion Telemetry
  visitor_id TEXT,
  visit_count INT,
  time_on_page INT, -- in seconds
  scroll_depth INT, -- percentage 0-100
  utm_source TEXT,
  
  downloaded_at TIMESTAMPTZ DEFAULT NOW()
);

-- Add advanced behavior columns if table already existed without them
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS intent TEXT;
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS visitor_id TEXT;
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS visit_count INT;
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS time_on_page INT;
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS scroll_depth INT;
ALTER TABLE resume_downloads ADD COLUMN IF NOT EXISTS utm_source TEXT;

-- Enable RLS
ALTER TABLE resume_downloads ENABLE ROW LEVEL SECURITY;

-- Drop + recreate policies
DROP POLICY IF EXISTS "Public can insert resume downloads" ON resume_downloads;
CREATE POLICY "Public can insert resume downloads" ON resume_downloads
  FOR INSERT WITH CHECK (TRUE);

DROP POLICY IF EXISTS "Admin can read resume downloads" ON resume_downloads;
CREATE POLICY "Admin can read resume downloads" ON resume_downloads
  FOR SELECT TO authenticated USING (TRUE);

DROP POLICY IF EXISTS "Admin can delete resume downloads" ON resume_downloads;
CREATE POLICY "Admin can delete resume downloads" ON resume_downloads
  FOR DELETE TO authenticated USING (TRUE);
