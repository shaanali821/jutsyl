-- JUTSYL PostgreSQL starting schema.
-- Apply through a migration system in production; do not run destructive migrations blindly.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE IF NOT EXISTS academic_schemes (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name TEXT NOT NULL,
  regulation_code TEXT,
  effective_from DATE,
  effective_to DATE,
  source_url TEXT,
  status TEXT NOT NULL DEFAULT 'active' CHECK (status IN ('active','archived','draft')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (effective_to IS NULL OR effective_from IS NULL OR effective_to >= effective_from)
);

CREATE TABLE IF NOT EXISTS branches (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  code TEXT NOT NULL UNIQUE,
  name TEXT NOT NULL,
  active BOOLEAN NOT NULL DEFAULT TRUE
);

CREATE TABLE IF NOT EXISTS subjects (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  course_code TEXT,
  canonical_name TEXT NOT NULL,
  credits NUMERIC(4,1),
  category TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS subject_offerings (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  subject_id UUID NOT NULL REFERENCES subjects(id),
  scheme_id UUID NOT NULL REFERENCES academic_schemes(id),
  branch_id UUID NOT NULL REFERENCES branches(id),
  semester_number SMALLINT NOT NULL CHECK (semester_number BETWEEN 1 AND 12),
  syllabus_version TEXT,
  source_url TEXT,
  UNIQUE(subject_id, scheme_id, branch_id, semester_number, syllabus_version)
);

CREATE TABLE IF NOT EXISTS syllabus_units (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  offering_id UUID NOT NULL REFERENCES subject_offerings(id) ON DELETE CASCADE,
  unit_number SMALLINT NOT NULL CHECK (unit_number > 0),
  title TEXT NOT NULL,
  topics JSONB NOT NULL DEFAULT '[]'::jsonb,
  learning_outcomes JSONB NOT NULL DEFAULT '[]'::jsonb,
  UNIQUE(offering_id, unit_number)
);

CREATE TABLE IF NOT EXISTS resources (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  title TEXT NOT NULL,
  resource_type TEXT NOT NULL CHECK (resource_type IN ('syllabus','pyq','reference_book','notes','other')),
  offering_id UUID REFERENCES subject_offerings(id),
  academic_year TEXT,
  exam_session TEXT,
  description TEXT,
  storage_key TEXT,
  external_url TEXT,
  source_url TEXT,
  rights_status TEXT NOT NULL DEFAULT 'review_required'
    CHECK (rights_status IN ('official_public','open_license','permission_granted','link_only','review_required')),
  verification_status TEXT NOT NULL DEFAULT 'unverified'
    CHECK (verification_status IN ('unverified','pending_review','verified','rejected','needs_update')),
  attribution TEXT,
  checksum TEXT,
  metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  reviewed_at TIMESTAMPTZ,
  CHECK (storage_key IS NULL OR external_url IS NULL),
  CHECK (verification_status <> 'verified' OR source_url IS NOT NULL),
  CHECK (rights_status <> 'review_required' OR verification_status <> 'verified')
);

CREATE INDEX IF NOT EXISTS resources_type_status_idx ON resources(resource_type, verification_status);
CREATE INDEX IF NOT EXISTS resources_year_idx ON resources(academic_year);
CREATE INDEX IF NOT EXISTS offerings_lookup_idx ON subject_offerings(branch_id, scheme_id, semester_number);
CREATE INDEX IF NOT EXISTS subjects_name_idx ON subjects USING gin (to_tsvector('simple', canonical_name));

-- Identity provider owns authentication. Store only the stable external subject ID and role.
CREATE TABLE IF NOT EXISTS user_profiles (
  auth_subject TEXT PRIMARY KEY,
  role TEXT NOT NULL DEFAULT 'student' CHECK (role IN ('student','reviewer','admin')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS resource_reviews (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  reviewer_subject TEXT NOT NULL REFERENCES user_profiles(auth_subject),
  decision TEXT NOT NULL CHECK (decision IN ('approve','reject','request_changes')),
  note TEXT,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS resource_reports (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  resource_id UUID REFERENCES resources(id) ON DELETE SET NULL,
  issue_type TEXT NOT NULL CHECK (issue_type IN ('broken_link','wrong_mapping','outdated','poor_scan','duplicate','rights_concern','other')),
  details TEXT NOT NULL,
  status TEXT NOT NULL DEFAULT 'open' CHECK (status IN ('open','in_review','resolved','dismissed')),
  created_at TIMESTAMPTZ NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS bookmarks (
  auth_subject TEXT NOT NULL REFERENCES user_profiles(auth_subject) ON DELETE CASCADE,
  resource_id UUID NOT NULL REFERENCES resources(id) ON DELETE CASCADE,
  created_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  PRIMARY KEY (auth_subject, resource_id)
);

CREATE TABLE IF NOT EXISTS study_progress (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  auth_subject TEXT NOT NULL REFERENCES user_profiles(auth_subject) ON DELETE CASCADE,
  offering_id UUID NOT NULL REFERENCES subject_offerings(id) ON DELETE CASCADE,
  unit_id UUID REFERENCES syllabus_units(id) ON DELETE CASCADE,
  status TEXT NOT NULL CHECK (status IN ('not_started','in_progress','complete','attempted')),
  updated_at TIMESTAMPTZ NOT NULL DEFAULT now(),
  CHECK (unit_id IS NOT NULL OR status = 'attempted')
);

CREATE UNIQUE INDEX IF NOT EXISTS study_progress_unit_unique
  ON study_progress(auth_subject, offering_id, unit_id) WHERE unit_id IS NOT NULL;
CREATE UNIQUE INDEX IF NOT EXISTS study_progress_paper_attempt_unique
  ON study_progress(auth_subject, offering_id) WHERE unit_id IS NULL;
