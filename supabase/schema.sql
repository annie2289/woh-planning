-- ============================================================
-- WORLD OF HANIFA — Planning HQ Database Schema
-- ============================================================
-- Run this in your Supabase SQL Editor (Dashboard → SQL Editor)
-- This creates all tables, enables Row Level Security,
-- and seeds the initial data.
-- ============================================================

-- 1. TEAM MEMBERS (login accounts)
CREATE TABLE IF NOT EXISTS team_members (
  id TEXT PRIMARY KEY,
  name TEXT NOT NULL,
  title TEXT NOT NULL DEFAULT '',
  role TEXT NOT NULL DEFAULT 'editor' CHECK (role IN ('admin', 'editor')),
  pin TEXT NOT NULL DEFAULT '0000',
  email TEXT DEFAULT '',
  slack_handle TEXT DEFAULT '',
  avatar_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 2. LOOKS (the 30-35 runway looks)
CREATE TABLE IF NOT EXISTS looks (
  id TEXT PRIMARY KEY,
  num INTEGER NOT NULL,
  name TEXT DEFAULT '',
  image_url TEXT,
  status TEXT DEFAULT 'not_started',
  manufacturer TEXT DEFAULT '',
  colorway TEXT DEFAULT '',
  fabric TEXT DEFAULT '',
  fit_notes TEXT DEFAULT '',
  size_run TEXT DEFAULT '',
  measurement_notes TEXT DEFAULT '',
  tech_pack_date DATE,
  due_date DATE,
  flag BOOLEAN DEFAULT FALSE,
  bulk_qty TEXT DEFAULT '',
  bulk_start_date DATE,
  bulk_est_complete DATE,
  ship_method TEXT DEFAULT '',
  tracking_number TEXT DEFAULT '',
  received_date DATE,
  cost_fabric NUMERIC(10,2) DEFAULT 0,
  cost_manufacturing NUMERIC(10,2) DEFAULT 0,
  cost_other NUMERIC(10,2) DEFAULT 0,
  notes TEXT DEFAULT '',
  updated_by TEXT REFERENCES team_members(id),
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 3. SAMPLE ROUNDS (per look, multiple rounds)
CREATE TABLE IF NOT EXISTS sample_rounds (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  look_id TEXT NOT NULL REFERENCES looks(id) ON DELETE CASCADE,
  round_number INTEGER NOT NULL DEFAULT 1,
  received_date DATE,
  notes TEXT DEFAULT '',
  approved BOOLEAN DEFAULT FALSE,
  image_url TEXT,
  created_at TIMESTAMPTZ DEFAULT now(),
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- 4. COMMENTS (per look, threaded discussion)
CREATE TABLE IF NOT EXISTS comments (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  look_id TEXT NOT NULL REFERENCES looks(id) ON DELETE CASCADE,
  author_id TEXT NOT NULL REFERENCES team_members(id),
  author_name TEXT NOT NULL,
  body TEXT NOT NULL,
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 5. PHASES & TASKS (milestone tracking)
CREATE TABLE IF NOT EXISTS phases (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  period TEXT NOT NULL,
  color TEXT NOT NULL,
  sort_order INTEGER NOT NULL DEFAULT 0
);

CREATE TABLE IF NOT EXISTS tasks (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  phase_id UUID NOT NULL REFERENCES phases(id) ON DELETE CASCADE,
  label TEXT NOT NULL,
  done BOOLEAN DEFAULT FALSE,
  flag BOOLEAN DEFAULT FALSE,
  star BOOLEAN DEFAULT FALSE,
  sort_order INTEGER NOT NULL DEFAULT 0,
  toggled_by TEXT REFERENCES team_members(id),
  toggled_at TIMESTAMPTZ
);

-- 6. ACTIVITY LOG
CREATE TABLE IF NOT EXISTS activity_log (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  action_type TEXT NOT NULL, -- 'look_update', 'task_toggle', 'comment'
  look_id TEXT REFERENCES looks(id) ON DELETE SET NULL,
  task_id UUID REFERENCES tasks(id) ON DELETE SET NULL,
  actor_id TEXT NOT NULL REFERENCES team_members(id),
  actor_name TEXT NOT NULL,
  description TEXT DEFAULT '',
  created_at TIMESTAMPTZ DEFAULT now()
);

-- 7. NOTIFICATION PREFERENCES (per team member)
CREATE TABLE IF NOT EXISTS notification_prefs (
  team_member_id TEXT PRIMARY KEY REFERENCES team_members(id) ON DELETE CASCADE,
  email_on BOOLEAN DEFAULT TRUE,
  slack_on BOOLEAN DEFAULT FALSE,
  notify_samples BOOLEAN DEFAULT TRUE,
  notify_phases BOOLEAN DEFAULT TRUE,
  notify_deadlines BOOLEAN DEFAULT TRUE,
  notify_comments BOOLEAN DEFAULT TRUE,
  notify_all BOOLEAN DEFAULT FALSE,
  updated_at TIMESTAMPTZ DEFAULT now()
);

-- ============================================================
-- ROW LEVEL SECURITY
-- ============================================================
-- For a small private team app, we enable RLS but allow
-- all authenticated or anon access. In production you'd
-- tie this to Supabase Auth.
-- ============================================================

ALTER TABLE team_members ENABLE ROW LEVEL SECURITY;
ALTER TABLE looks ENABLE ROW LEVEL SECURITY;
ALTER TABLE sample_rounds ENABLE ROW LEVEL SECURITY;
ALTER TABLE comments ENABLE ROW LEVEL SECURITY;
ALTER TABLE phases ENABLE ROW LEVEL SECURITY;
ALTER TABLE tasks ENABLE ROW LEVEL SECURITY;
ALTER TABLE activity_log ENABLE ROW LEVEL SECURITY;
ALTER TABLE notification_prefs ENABLE ROW LEVEL SECURITY;

-- Allow full access for anon key (private app, PIN-protected)
CREATE POLICY "Allow all" ON team_members FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON looks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON sample_rounds FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON comments FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON phases FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON tasks FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON activity_log FOR ALL USING (true) WITH CHECK (true);
CREATE POLICY "Allow all" ON notification_prefs FOR ALL USING (true) WITH CHECK (true);

-- ============================================================
-- SEED DATA
-- ============================================================

-- Team members
INSERT INTO team_members (id, name, title, role, pin) VALUES
  ('anifa', 'Anifa', 'CEO / Creative Director', 'admin', '1111'),
  ('yesmin', 'Yesmin', 'COO', 'editor', '2222'),
  ('cailyn', 'Cailyn', 'EA to COO', 'editor', '3333')
ON CONFLICT (id) DO NOTHING;

-- Generate 33 looks
INSERT INTO looks (id, num) VALUES
  ('L01', 1), ('L02', 2), ('L03', 3), ('L04', 4), ('L05', 5),
  ('L06', 6), ('L07', 7), ('L08', 8), ('L09', 9), ('L10', 10),
  ('L11', 11), ('L12', 12), ('L13', 13), ('L14', 14), ('L15', 15),
  ('L16', 16), ('L17', 17), ('L18', 18), ('L19', 19), ('L20', 20),
  ('L21', 21), ('L22', 22), ('L23', 23), ('L24', 24), ('L25', 25),
  ('L26', 26), ('L27', 27), ('L28', 28), ('L29', 29), ('L30', 30),
  ('L31', 31), ('L32', 32), ('L33', 33)
ON CONFLICT (id) DO NOTHING;

-- First sample round for each look
INSERT INTO sample_rounds (look_id, round_number)
SELECT id, 1 FROM looks
ON CONFLICT DO NOTHING;

-- Phases
INSERT INTO phases (id, name, period, color, sort_order) VALUES
  ('11111111-1111-1111-1111-111111111111', 'STABILIZE', 'Mar — Apr', '#C9A0A0', 0),
  ('22222222-2222-2222-2222-222222222222', 'BUILD', 'May — Jun', '#B5654A', 1),
  ('33333333-3333-3333-3333-333333333333', 'RETURN', 'Jul — Aug', '#FDCBD9', 2)
ON CONFLICT (id) DO NOTHING;

-- Tasks
INSERT INTO tasks (phase_id, label, done, flag, star, sort_order) VALUES
  -- STABILIZE
  ('11111111-1111-1111-1111-111111111111', '3PL transition to Sure Ship', true, false, false, 0),
  ('11111111-1111-1111-1111-111111111111', 'Shopify rebuild', true, false, false, 1),
  ('11111111-1111-1111-1111-111111111111', 'Klaviyo rebuild', true, false, false, 2),
  ('11111111-1111-1111-1111-111111111111', 'Operations manual complete', true, false, false, 3),
  ('11111111-1111-1111-1111-111111111111', 'SBA EIDL loan dispute', false, true, false, 4),
  ('11111111-1111-1111-1111-111111111111', 'In Addition diligence (Christen)', false, false, false, 5),
  ('11111111-1111-1111-1111-111111111111', 'Investor brand overview PDF', true, false, false, 6),
  ('11111111-1111-1111-1111-111111111111', 'Sponsorship deck finalized', true, false, false, 7),
  -- BUILD
  ('22222222-2222-2222-2222-222222222222', 'Secure sponsorships (Microsoft +)', false, false, false, 0),
  ('22222222-2222-2222-2222-222222222222', 'Show producer locked', false, false, false, 1),
  ('22222222-2222-2222-2222-222222222222', 'Art director / designer hire', false, false, false, 2),
  ('22222222-2222-2222-2222-222222222222', 'WOH tech packs to production', false, false, false, 3),
  ('22222222-2222-2222-2222-222222222222', '"Still Here" film pre-production', false, false, false, 4),
  ('22222222-2222-2222-2222-222222222222', 'Model casting', false, false, false, 5),
  ('22222222-2222-2222-2222-222222222222', 'Brand identity assets finalized', false, false, false, 6),
  -- RETURN
  ('33333333-3333-3333-3333-333333333333', '30+ looks finalized', false, false, false, 0),
  ('33333333-3333-3333-3333-333333333333', '"Still Here" film shoot', false, false, false, 1),
  ('33333333-3333-3333-3333-333333333333', 'Runway rehearsal', false, false, false, 2),
  ('33333333-3333-3333-3333-333333333333', 'Live shoppable stream setup', false, false, false, 3),
  ('33333333-3333-3333-3333-333333333333', 'Guest list (250 — 500)', false, false, false, 4),
  ('33333333-3333-3333-3333-333333333333', 'Press seeding', false, false, false, 5),
  ('33333333-3333-3333-3333-333333333333', 'WOH runway show', false, false, true, 6)
ON CONFLICT DO NOTHING;

-- ============================================================
-- ENABLE REALTIME for live sync between team members
-- ============================================================
ALTER PUBLICATION supabase_realtime ADD TABLE looks;
ALTER PUBLICATION supabase_realtime ADD TABLE sample_rounds;
ALTER PUBLICATION supabase_realtime ADD TABLE comments;
ALTER PUBLICATION supabase_realtime ADD TABLE tasks;
ALTER PUBLICATION supabase_realtime ADD TABLE activity_log;

-- ============================================================
-- STORAGE BUCKET for look images and sample photos
-- ============================================================
-- Run this separately OR create via Dashboard → Storage:
-- INSERT INTO storage.buckets (id, name, public)
-- VALUES ('look-images', 'look-images', true)
-- ON CONFLICT DO NOTHING;
