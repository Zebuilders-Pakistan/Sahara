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
