-- v2.1 copy updates: only replaces text that still matches the v2 defaults, so admin edits are kept.

UPDATE content_blocks
   SET title = 'Real travel experts, one phone call away',
       subtitle = 'Flights, hotels, points and trip changes handled by a specialist on the phone. Your assistance fee is quoted in writing before any paid work starts.'
 WHERE key = 'hero' AND title = 'Travel help from real people, before and after you book';

UPDATE content_blocks
   SET subtitle = 'Call now and talk to a specialist during staffed hours. Prefer us to call you? Leave your number below.'
 WHERE key = 'cta' AND subtitle = 'Call now, or leave your number and we will call you back within staffed hours.';

UPDATE content_blocks SET image_url = '/images/sky-hero.webp', image_alt = 'Sky above the clouds' WHERE key = 'hero' AND image_url IS NULL;
UPDATE content_blocks SET image_url = '/images/travel/rail-planning.webp', image_alt = 'Travel specialist planning a trip at a desk' WHERE key = 'about' AND image_url IS NULL;
