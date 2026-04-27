-- ============================================
-- SKILLS, RESEARCH PAPERS & ABOUT STATS
-- Run this in Supabase SQL Editor
-- ============================================

-- ============================================
-- 1. SKILL CATEGORIES
-- ============================================
CREATE TABLE IF NOT EXISTS skill_categories (
    id SERIAL PRIMARY KEY,
    name TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE skill_categories ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible skill_categories" ON skill_categories
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Admin can read all skill_categories" ON skill_categories
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can insert skill_categories" ON skill_categories
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update skill_categories" ON skill_categories
  FOR UPDATE TO authenticated USING (TRUE);

CREATE POLICY "Admin can delete skill_categories" ON skill_categories
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- 2. SKILLS (belongs to a category)
-- ============================================
CREATE TABLE IF NOT EXISTS skills (
    id SERIAL PRIMARY KEY,
    category_id INTEGER NOT NULL REFERENCES skill_categories(id) ON DELETE CASCADE,
    name TEXT NOT NULL,
    icon TEXT DEFAULT 'code',
    level INTEGER DEFAULT 50 CHECK (level >= 0 AND level <= 100),
    sort_order INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE skills ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible skills" ON skills
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Admin can read all skills" ON skills
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can insert skills" ON skills
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update skills" ON skills
  FOR UPDATE TO authenticated USING (TRUE);

CREATE POLICY "Admin can delete skills" ON skills
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- 3. RESEARCH PAPERS
-- ============================================
CREATE TABLE IF NOT EXISTS research_papers (
    id SERIAL PRIMARY KEY,
    title TEXT NOT NULL,
    journal TEXT NOT NULL,
    status TEXT NOT NULL DEFAULT 'in_progress' CHECK (status IN ('under_review', 'published', 'in_progress')),
    abstract TEXT DEFAULT '',
    authors JSONB DEFAULT '[]'::jsonb,
    year INTEGER DEFAULT 2025,
    figures JSONB DEFAULT '[]'::jsonb,
    link TEXT,
    doi TEXT,
    pdf_download TEXT,
    problem_statement TEXT DEFAULT '',
    key_contribution TEXT DEFAULT '',
    impact TEXT DEFAULT '',
    tags JSONB DEFAULT '[]'::jsonb,
    dataset_size TEXT,
    sort_order INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE research_papers ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible research_papers" ON research_papers
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Admin can read all research_papers" ON research_papers
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can insert research_papers" ON research_papers
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update research_papers" ON research_papers
  FOR UPDATE TO authenticated USING (TRUE);

CREATE POLICY "Admin can delete research_papers" ON research_papers
  FOR DELETE TO authenticated USING (TRUE);

-- ============================================
-- 4. ABOUT STATS
-- ============================================
CREATE TABLE IF NOT EXISTS about_stats (
    id SERIAL PRIMARY KEY,
    label TEXT NOT NULL,
    value TEXT NOT NULL,
    sort_order INTEGER DEFAULT 0,
    is_visible BOOLEAN DEFAULT TRUE,
    created_at TIMESTAMPTZ DEFAULT NOW()
);

ALTER TABLE about_stats ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Public can read visible about_stats" ON about_stats
  FOR SELECT USING (is_visible = TRUE);

CREATE POLICY "Admin can read all about_stats" ON about_stats
  FOR SELECT TO authenticated USING (TRUE);

CREATE POLICY "Admin can insert about_stats" ON about_stats
  FOR INSERT TO authenticated WITH CHECK (TRUE);

CREATE POLICY "Admin can update about_stats" ON about_stats
  FOR UPDATE TO authenticated USING (TRUE);

CREATE POLICY "Admin can delete about_stats" ON about_stats
  FOR DELETE TO authenticated USING (TRUE);
