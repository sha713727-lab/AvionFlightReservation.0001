-- v2.1: media library, blog, partners, richer services, media slots on content blocks, richer reviews.

CREATE TYPE media_kind AS ENUM ('image', 'video');

CREATE TABLE media (
  id          uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  kind        media_kind NOT NULL,
  url         text NOT NULL UNIQUE,
  file_name   text NOT NULL,
  mime_type   text NOT NULL,
  size_bytes  integer NOT NULL CHECK (size_bytes > 0),
  width       integer,
  height      integer,
  alt         text NOT NULL DEFAULT '',
  created_at  timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX media_created_idx ON media (created_at DESC, id);

-- Any section can carry an admin-chosen image and/or background video.
ALTER TABLE content_blocks
  ADD COLUMN image_url text,
  ADD COLUMN image_alt text,
  ADD COLUMN video_url text;

-- Service detail pages.
ALTER TABLE services
  ADD COLUMN overview  text NOT NULL DEFAULT '',
  ADD COLUMN audience  text NOT NULL DEFAULT '',
  ADD COLUMN steps     jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(steps) = 'array'),
  ADD COLUMN scenarios jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(scenarios) = 'array'),
  ADD COLUMN faqs      jsonb NOT NULL DEFAULT '[]'::jsonb CHECK (jsonb_typeof(faqs) = 'array');

ALTER TABLE reviews
  ADD COLUMN trip_type   text,
  ADD COLUMN source_name text,
  ADD COLUMN is_featured boolean NOT NULL DEFAULT false;

CREATE TABLE partners (
  id         uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  name       text NOT NULL,
  logo_url   text NOT NULL,
  website    text,
  sort_order integer NOT NULL DEFAULT 0,
  is_active  boolean NOT NULL DEFAULT true,
  updated_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX partners_active_sort_idx ON partners (is_active, sort_order);

CREATE TYPE post_status AS ENUM ('draft', 'published');

CREATE TABLE posts (
  id               uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  slug             text NOT NULL UNIQUE CHECK (slug ~ '^[a-z0-9-]+$'),
  title            text NOT NULL,
  excerpt          text NOT NULL,
  category         text NOT NULL,
  tags             text[] NOT NULL DEFAULT '{}',
  cover_url        text,
  cover_alt        text,
  illustration     text NOT NULL DEFAULT 'planning',
  body             text NOT NULL,
  author_name      text NOT NULL DEFAULT 'AvioSupportDesk Team',
  status           post_status NOT NULL DEFAULT 'draft',
  published_at     timestamptz,
  meta_title       text NOT NULL,
  meta_description text NOT NULL,
  created_at       timestamptz NOT NULL DEFAULT now(),
  updated_at       timestamptz NOT NULL DEFAULT now(),
  CHECK (status = 'draft' OR published_at IS NOT NULL)
);
CREATE INDEX posts_published_idx ON posts (status, published_at DESC, id);
CREATE INDEX posts_category_idx ON posts (category, status, published_at DESC);
