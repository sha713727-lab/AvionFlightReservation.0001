-- AvioSupportDesk initial schema. Every piece of public content lives here so the admin panel can edit it.

CREATE EXTENSION IF NOT EXISTS pgcrypto;

CREATE TABLE site_settings (
  id                  smallint PRIMARY KEY DEFAULT 1 CHECK (id = 1),
  brand_name          text NOT NULL,
  tagline             text NOT NULL,
  phone_display       text NOT NULL,
  phone_e164          text NOT NULL CHECK (phone_e164 ~ '^\+[1-9][0-9]{7,14}$'),
  email               text NOT NULL,
  mailing_address     text NOT NULL,
  support_hours       text NOT NULL,
  disclosure_short    text NOT NULL,
  disclosure_full     text NOT NULL,
  legal_entity_name   text,
  licence_number      text,
  seo_title           text NOT NULL,
  seo_description     text NOT NULL,
  google_ads_id       text,
  call_conversion_tag text,
  lead_conversion_tag text,
  callbacks_enabled   boolean NOT NULL DEFAULT true,
  updated_at          timestamptz NOT NULL DEFAULT now()
);

-- Editable page sections (hero, trust, process, fees, cta ...). `items` is validated per key by the API.
CREATE TABLE content_blocks (
  key        text PRIMARY KEY CHECK (key ~ '^[a-z0-9-]+$'),
  eyebrow    text,
  title      text NOT NULL,
  subtitle   text,
  body       text,
  items      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(items) = 'array'),
  is_enabled boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE services (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title            text NOT NULL,
  tagline          text NOT NULL,
  description      text NOT NULL,
  features         text[] NOT NULL DEFAULT '{}',
  illustration     text NOT NULL,
  image_url        text,
  image_alt        text,
  meta_title       text NOT NULL,
  meta_description text NOT NULL,
  sort_order       integer NOT NULL DEFAULT 0,
  is_active        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX services_active_sort_idx ON services (is_active, sort_order);

-- Google Ads landing pages, one per ad group, served at /help/[slug].
CREATE TABLE landing_pages (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  ad_group         text NOT NULL,
  eyebrow          text NOT NULL,
  headline         text NOT NULL,
  subheadline      text NOT NULL,
  bullets          text[] NOT NULL DEFAULT '{}',
  cta_label        text NOT NULL,
  illustration     text NOT NULL,
  meta_title       text NOT NULL,
  meta_description text NOT NULL,
  is_active        boolean NOT NULL DEFAULT true,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE destinations (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  title      text NOT NULL,
  region     text NOT NULL,
  blurb      text NOT NULL,
  image_url  text NOT NULL,
  image_alt  text NOT NULL,
  sort_order integer NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX destinations_active_sort_idx ON destinations (is_active, sort_order);

CREATE TABLE faqs (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  question   text NOT NULL,
  answer     text NOT NULL,
  category   text NOT NULL DEFAULT 'general',
  sort_order integer NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX faqs_active_sort_idx ON faqs (is_active, sort_order);

-- Only genuine, verifiable customer reviews. The section stays hidden while no review is approved.
CREATE TABLE reviews (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  author_name text NOT NULL,
  location    text,
  rating      smallint NOT NULL CHECK (rating BETWEEN 1 AND 5),
  body        text NOT NULL,
  source_url  text,
  is_approved boolean NOT NULL DEFAULT false,
  created_at  timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE legal_pages (
  slug             text PRIMARY KEY CHECK (slug ~ '^[a-z0-9-]+$'),
  title            text NOT NULL,
  summary          text NOT NULL,
  body             text NOT NULL,
  meta_description text NOT NULL,
  updated_at       timestamptz NOT NULL DEFAULT now()
);

CREATE TYPE lead_type AS ENUM ('callback', 'inquiry');
CREATE TYPE lead_status AS ENUM ('new', 'contacted', 'quoted', 'won', 'lost', 'spam');

CREATE TABLE leads (
  id              uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  idempotency_key text NOT NULL UNIQUE,
  fingerprint     text NOT NULL,
  type            lead_type NOT NULL,
  status          lead_status NOT NULL DEFAULT 'new',
  name            text NOT NULL,
  phone           text NOT NULL,
  email           text,
  need            text NOT NULL,
  message         text,
  preferred_time  text,
  landing_path    text,
  utm_source      text,
  utm_medium      text,
  utm_campaign    text,
  utm_term        text,
  gclid           text,
  ip_hash         text NOT NULL,
  notes           text,
  created_at      timestamptz NOT NULL DEFAULT now(),
  updated_at      timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX leads_status_created_idx ON leads (status, created_at DESC);
CREATE INDEX leads_phone_created_idx ON leads (phone, created_at DESC);
CREATE INDEX leads_created_idx ON leads (created_at DESC, id);

CREATE TABLE admin_users (
  id            uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  email         text NOT NULL UNIQUE,
  password_hash text NOT NULL,
  created_at    timestamptz NOT NULL DEFAULT now()
);

CREATE TABLE admin_sessions (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  token_hash text NOT NULL UNIQUE,
  admin_id   uuid NOT NULL REFERENCES admin_users (id) ON DELETE CASCADE,
  expires_at timestamptz NOT NULL,
  revoked_at timestamptz,
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX admin_sessions_admin_idx ON admin_sessions (admin_id);

-- Shared atomic rate limiting (works across instances; no process memory).
CREATE TABLE rate_limits (
  bucket       text PRIMARY KEY,
  hits         integer NOT NULL,
  window_ends  timestamptz NOT NULL
);
CREATE INDEX rate_limits_window_idx ON rate_limits (window_ends);
