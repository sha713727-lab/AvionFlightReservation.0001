# AvionFlightReservation — v2.1

Independent travel assistance website built to turn Google Ads traffic into phone calls (callback requests are a secondary option). Every piece of public content is stored in PostgreSQL and editable from the admin panel.

```
avionflightreservation/
├── Frontend/   Next.js 16 (App Router) · Tailwind v4 · CSS animations + IntersectionObserver · Lenis (lazy) · native <dialog> · canvas globe
├── Backend/    Fastify 5 · TypeScript strict · Zod · parameterized pg · cookie sessions · Postgres-backed rate limits
└── Database/   SQL migrations (ledger + advisory lock + checksums) · seed with all current content · pg pool helpers
scripts/        architecture check (300 lines, boundaries, cycles) · initial-JS budget meter · icon generator
```

## Run locally

Requirements: Node 22, PostgreSQL 16 (or `docker compose -f Database/docker-compose.yml up -d`).

```bash
npm install                                   # installs all three workspaces

cp Database/.env.example Database/.env        # set DATABASE_URL, SEED_ADMIN_EMAIL, SEED_ADMIN_PASSWORD (12+ chars)
npm run setup --workspace Database            # migrate + seed (seed never overwrites admin edits)

cp Backend/.env.example Backend/.env          # set DATABASE_URL, IP_HASH_SECRET (32+ random chars), MEDIA_DIR
npm run dev:backend                           # http://127.0.0.1:4100/api/v1/health

cp Frontend/.env.example Frontend/.env.local  # API_INTERNAL_URL=http://127.0.0.1:4100
npm run dev:frontend                          # http://localhost:3100  ·  admin: /admin
```

## Pages

| Route | Purpose |
|---|---|
| `/` | Home: centered hero with animated route panorama, call bar, trust, services, who we help, start-here paths, cash vs points, four steps, comparison table, fees, promises, coverage map, destinations, stats/reviews/partners (each hidden until real data exists), before-you-call checklist, latest guides, FAQ, closing call band |
| `/services`, `/services/[slug]` | Service list and full detail pages (overview, what is included, steps, situations, FAQs, related services) |
| `/blog`, `/blog/[slug]` | Travel guides with search, categories, cursor pagination, table of contents and Article JSON-LD |
| `/help/[slug]` | Google Ads landing pages, one per ad group, phone first |
| `/about`, `/contact` | Company and contact |
| `/[policy]` | Policy pages (service fees, refund, privacy, terms, cookies, disclosure) |
| `/admin` | Dashboard, leads, page content, media library, services, blog posts, landing pages, destinations, FAQs, reviews, partners, policies, settings, security |

## Media library

- **Admin → Media library** uploads images (JPEG, PNG, WebP, AVIF, GIF up to `MEDIA_MAX_IMAGE_MB`) and videos (MP4/WebM up to `MEDIA_MAX_VIDEO_MB`).
- Images are re-oriented, resized to 2400 px max and re-encoded to WebP by sharp; videos are checked by their file header. SVG and anything else is rejected.
- Files are stored in `MEDIA_DIR` (default `Backend/uploads`, git-ignored) and served at `/media/<uuid>.<ext>` with long-lived caching. Back this folder up, or point it at a mounted volume in production.
- Every photo/video field in the admin (hero background photo or video, about photo, service photos, destination tiles, blog covers, partner logos, images inside articles) opens a picker: choose from the library or upload on the spot.

## Tests and release gates

`npm run check` (lint, types, architecture), `npm test` (51 backend tests on real PostgreSQL), `npm run test:e2e`
(45 end-to-end, accessibility and performance-budget tests on the production build), `npm run measure:js`.
Results, budgets and what is not covered are in [TESTING.md](TESTING.md).

## Conversion and tracking

- The phone number leads every hero, the sticky desktop call bar and the mobile call bar. Callbacks open in a dialog as a secondary option.
- UTM tags and `gclid` from the first page of the visit are stored with each lead.
- Google Ads tag and call/lead conversion labels are set in **Admin → Settings**; nothing loads until an ID is saved.
- Leads are idempotent: double clicks, retries and refreshes create one lead (Idempotency-Key + 15-minute phone/need dedupe).

## Security notes

- Admin sessions are server-side (hashed random token in an HttpOnly, SameSite=Strict cookie), revocable, and revoked on password change.
- Mutations require the `X-Avio-Csrf` header and an allowed Origin.
- Login and lead endpoints are rate limited in PostgreSQL and fail closed.
- `TRUST_PROXY_HOPS` must match the real number of proxies (1 behind nginx) so clients cannot spoof their IP.
- Reviews, partners and stats show only when real entries are added; none are seeded.

## Owner to confirm before launch

Legal company name, travel licence number (e.g. TICO if selling from Ontario), staffed hours, and the refund/retention rules in the seeded policy pages are defaults written for this redesign. Review them in Admin → Settings and Admin → Policies.
