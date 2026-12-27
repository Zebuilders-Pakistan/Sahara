-- SAHAARA database (Neon Postgres). Run with: npm run db:migrate
-- Neon has no built-in row security for our API, so EVERY query in /api must filter by the
-- signed-in user's id. System cards live in the app code (src/data/starterCards.ts), not here.
-- Statements end with ";" at the end of a line (the migrate script splits on that).

CREATE TABLE IF NOT EXISTS users (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email text UNIQUE NOT NULL,
  password_hash text NOT NULL,
  name text NOT NULL,
  role text NOT NULL DEFAULT 'caregiver',
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS communicators (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  name text NOT NULL,
  language text NOT NULL DEFAULT 'en',
  settings jsonb NOT NULL DEFAULT '{}'::jsonb,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS communicators_owner_idx ON communicators(owner_id);

CREATE TABLE IF NOT EXISTS care_circle_members (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  user_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  role text NOT NULL CHECK (role IN ('family_admin', 'nurse_caregiver', 'family_viewer')),
  phone text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (communicator_id, user_id)
);

CREATE INDEX IF NOT EXISTS care_circle_members_user_idx ON care_circle_members(user_id, communicator_id);

CREATE TABLE IF NOT EXISTS care_updates (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  author_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  message text NOT NULL,
  photo_data text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS care_updates_communicator_idx ON care_updates(communicator_id, created_at DESC);

CREATE TABLE IF NOT EXISTS location_heartbeats (
  communicator_id uuid PRIMARY KEY REFERENCES communicators(id) ON DELETE CASCADE,
  consented boolean NOT NULL DEFAULT false,
  latitude double precision,
  longitude double precision,
  inside_safe_zone boolean,
  consent_version bigint NOT NULL DEFAULT 0,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS custom_cards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  owner_id uuid NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  communicator_id uuid REFERENCES communicators(id) ON DELETE CASCADE,
  category text NOT NULL DEFAULT 'core',
  role text NOT NULL DEFAULT 'object',
  label_en text NOT NULL,
  label_ur text NOT NULL DEFAULT '',
  spoken_en text,
  spoken_ur text,
  image_data text,
  audio_data text,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE INDEX IF NOT EXISTS custom_cards_owner_idx ON custom_cards(owner_id);

CREATE TABLE IF NOT EXISTS boards (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  name text NOT NULL,
  card_ids text[] NOT NULL DEFAULT '{}'
);

CREATE TABLE IF NOT EXISTS saved_sentences (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  card_ids text[] NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE IF NOT EXISTS routines (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  title text NOT NULL,
  steps jsonb NOT NULL DEFAULT '[]'::jsonb
);

CREATE TABLE IF NOT EXISTS usage_events (
  id bigserial PRIMARY KEY,
  communicator_id uuid NOT NULL REFERENCES communicators(id) ON DELETE CASCADE,
  card_id text NOT NULL,
  created_at timestamptz NOT NULL DEFAULT now()
);
