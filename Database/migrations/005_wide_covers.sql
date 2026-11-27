-- Blog covers move to 16:9 crops so phones download only the visible part (performance budget: LCP image ≤ 120 KiB).
-- Only rows still pointing at the original seeded photo change; covers chosen in the admin are left alone.
UPDATE posts
   SET cover_url = regexp_replace(cover_url, '^/images/travel/([a-z-]+)\.webp$', '/images/covers/\1-wide.webp')
 WHERE cover_url IN ('/images/travel/coastal-discovery.webp', '/images/travel/cruise-horizon.webp', '/images/travel/oceanview-stay.webp',
                     '/images/travel/rail-planning.webp', '/images/travel/scenic-road-trip.webp', '/images/travel/airport-journey.webp');
