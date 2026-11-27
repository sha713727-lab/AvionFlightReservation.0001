-- Rebrand public copy from AvioSupportDesk to AvionFlightReservation.

UPDATE site_settings SET
  brand_name = replace(brand_name, 'AvioSupportDesk', 'AvionFlightReservation'),
  email = replace(replace(email, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  disclosure_short = replace(replace(disclosure_short, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  disclosure_full = replace(replace(disclosure_full, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  seo_title = replace(seo_title, 'AvioSupportDesk', 'AvionFlightReservation'),
  seo_description = replace(seo_description, 'AvioSupportDesk', 'AvionFlightReservation'),
  legal_entity_name = CASE
    WHEN legal_entity_name IS NULL THEN NULL
    ELSE replace(legal_entity_name, 'AvioSupportDesk', 'AvionFlightReservation')
  END,
  updated_at = now()
WHERE id = 1;

UPDATE content_blocks SET
  eyebrow = CASE WHEN eyebrow IS NULL THEN NULL ELSE replace(eyebrow, 'AvioSupportDesk', 'AvionFlightReservation') END,
  title = replace(title, 'AvioSupportDesk', 'AvionFlightReservation'),
  subtitle = CASE WHEN subtitle IS NULL THEN NULL ELSE replace(replace(subtitle, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation') END,
  body = CASE WHEN body IS NULL THEN NULL ELSE replace(replace(body, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation') END,
  items = replace(replace(items::text, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation')::jsonb,
  updated_at = now()
WHERE title ILIKE '%AvioSupportDesk%'
   OR coalesce(subtitle, '') ILIKE '%AvioSupportDesk%'
   OR coalesce(body, '') ILIKE '%AvioSupportDesk%'
   OR coalesce(eyebrow, '') ILIKE '%AvioSupportDesk%'
   OR items::text ILIKE '%AvioSupportDesk%'
   OR title ILIKE '%aviosupportdesk%'
   OR coalesce(body, '') ILIKE '%aviosupportdesk%'
   OR items::text ILIKE '%aviosupportdesk%';

UPDATE legal_pages SET
  title = replace(title, 'AvioSupportDesk', 'AvionFlightReservation'),
  summary = replace(replace(summary, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  body = replace(replace(body, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  meta_description = replace(replace(meta_description, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  updated_at = now()
WHERE title ILIKE '%AvioSupportDesk%'
   OR summary ILIKE '%AvioSupportDesk%'
   OR body ILIKE '%AvioSupportDesk%'
   OR meta_description ILIKE '%AvioSupportDesk%'
   OR summary ILIKE '%aviosupportdesk%'
   OR body ILIKE '%aviosupportdesk%'
   OR meta_description ILIKE '%aviosupportdesk%';

UPDATE faqs SET
  question = replace(question, 'AvioSupportDesk', 'AvionFlightReservation'),
  answer = replace(replace(answer, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  updated_at = now()
WHERE question ILIKE '%AvioSupportDesk%'
   OR answer ILIKE '%AvioSupportDesk%'
   OR answer ILIKE '%aviosupportdesk%';

UPDATE posts SET
  title = replace(title, 'AvioSupportDesk', 'AvionFlightReservation'),
  excerpt = replace(excerpt, 'AvioSupportDesk', 'AvionFlightReservation'),
  body = replace(replace(body, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  author_name = replace(author_name, 'AvioSupportDesk', 'AvionFlightReservation'),
  meta_title = replace(meta_title, 'AvioSupportDesk', 'AvionFlightReservation'),
  meta_description = replace(replace(meta_description, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  updated_at = now()
WHERE title ILIKE '%AvioSupportDesk%'
   OR excerpt ILIKE '%AvioSupportDesk%'
   OR body ILIKE '%AvioSupportDesk%'
   OR author_name ILIKE '%AvioSupportDesk%'
   OR meta_title ILIKE '%AvioSupportDesk%'
   OR meta_description ILIKE '%AvioSupportDesk%'
   OR body ILIKE '%aviosupportdesk%'
   OR meta_description ILIKE '%aviosupportdesk%';

UPDATE services SET
  title = replace(title, 'AvioSupportDesk', 'AvionFlightReservation'),
  tagline = replace(tagline, 'AvioSupportDesk', 'AvionFlightReservation'),
  description = replace(replace(description, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  overview = replace(replace(overview, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  audience = replace(audience, 'AvioSupportDesk', 'AvionFlightReservation'),
  steps = replace(replace(steps::text, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation')::jsonb,
  scenarios = replace(replace(scenarios::text, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation')::jsonb,
  faqs = replace(replace(faqs::text, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation')::jsonb,
  meta_title = replace(meta_title, 'AvioSupportDesk', 'AvionFlightReservation'),
  meta_description = replace(replace(meta_description, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  updated_at = now()
WHERE title ILIKE '%AvioSupportDesk%'
   OR tagline ILIKE '%AvioSupportDesk%'
   OR description ILIKE '%AvioSupportDesk%'
   OR overview ILIKE '%AvioSupportDesk%'
   OR audience ILIKE '%AvioSupportDesk%'
   OR meta_title ILIKE '%AvioSupportDesk%'
   OR meta_description ILIKE '%AvioSupportDesk%'
   OR description ILIKE '%aviosupportdesk%'
   OR overview ILIKE '%aviosupportdesk%'
   OR steps::text ILIKE '%AvioSupportDesk%'
   OR scenarios::text ILIKE '%AvioSupportDesk%'
   OR faqs::text ILIKE '%AvioSupportDesk%';

UPDATE admin_users
SET email = replace(email, 'aviosupportdesk.com', 'avionflightreservation.com')
WHERE email ILIKE '%@aviosupportdesk.com';

UPDATE landing_pages SET
  eyebrow = replace(eyebrow, 'AvioSupportDesk', 'AvionFlightReservation'),
  headline = replace(headline, 'AvioSupportDesk', 'AvionFlightReservation'),
  subheadline = replace(replace(subheadline, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  bullets = ARRAY(
    SELECT replace(replace(b, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation')
    FROM unnest(bullets) AS b
  ),
  meta_title = replace(meta_title, 'AvioSupportDesk', 'AvionFlightReservation'),
  meta_description = replace(replace(meta_description, 'aviosupportdesk.com', 'avionflightreservation.com'), 'AvioSupportDesk', 'AvionFlightReservation'),
  updated_at = now()
WHERE headline ILIKE '%AvioSupportDesk%'
   OR subheadline ILIKE '%AvioSupportDesk%'
   OR eyebrow ILIKE '%AvioSupportDesk%'
   OR meta_title ILIKE '%AvioSupportDesk%'
   OR meta_description ILIKE '%AvioSupportDesk%'
   OR array_to_string(bullets, ' ') ILIKE '%AvioSupportDesk%'
   OR subheadline ILIKE '%aviosupportdesk%'
   OR meta_description ILIKE '%aviosupportdesk%';

ALTER TABLE posts ALTER COLUMN author_name SET DEFAULT 'AvionFlightReservation Team';
