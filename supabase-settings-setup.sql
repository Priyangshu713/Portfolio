-- ============================================
-- Supabase Setup Script for Portfolio Settings
-- Run this in Supabase Dashboard → SQL Editor
-- ============================================

-- Create the settings table
CREATE TABLE IF NOT EXISTS portfolio_settings (
  key TEXT PRIMARY KEY,
  value TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

-- Enable Row Level Security (RLS)
ALTER TABLE portfolio_settings ENABLE ROW LEVEL SECURITY;

-- PUBLIC READ: anyone can read settings (needed for frontend)
CREATE POLICY "Public can read settings" ON portfolio_settings
  FOR SELECT USING (TRUE);

-- ADMIN: full write access for authenticated users
CREATE POLICY "Admin can insert settings" ON portfolio_settings
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update settings" ON portfolio_settings
  FOR UPDATE TO authenticated USING (TRUE) WITH CHECK (TRUE);

CREATE POLICY "Admin can delete settings" ON portfolio_settings
  FOR DELETE TO authenticated USING (TRUE);
