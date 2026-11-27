# Testing and release gates

Every check below was run on 27 Nov 2026 against this exact code: Node 22, PostgreSQL 16, Next.js production build
(`next build && next start`) and Chrome. All results are from real runs; nothing is estimated.

## Results

| Gate (from the project rules) | Command | Result |
|---|---|---|
| Lint, zero warnings, typed rules (all 3 workspaces) | `npm run lint` | Pass |
| Strict TypeScript (all 3 workspaces + e2e) | `npm run typecheck` | Pass |
| ≤ 300 lines per file, dependency direction, no deep feature imports, no import cycles | `npm run check:architecture` | Pass: 194 files |
| Backend integration and failure tests on real PostgreSQL | `npm test` | **51 / 51 pass** (3 consecutive runs) |
| Production build | `npm run build` | Pass |
| End-to-end, accessibility and budget tests on the production build | `npm run test:e2e` | **45 / 45 pass** |
| Initial route JS ≤ 150 KiB | `npm run measure:js` | Pass on all 8 public routes (148.0–149.7 KiB) |
| Clean install from the release archive (migrate, seed, build, run) | see below | Pass |

### Backend (51 tests, `Backend/tests`)

Each test file creates its own throwaway database, applies the real migrations and seed, and drops it at the end.

- **Leads, duplicates and idempotency**
  - 100 concurrent submissions with the same key, spread across 4 API instances, create exactly 1 lead, and every response carries the same reference.
  - 100 retries of a committed key from one client return 200 and never 429. Retries don't spend the rate-limit budget.
  - The same key with different details returns 409 `idempotencyConflict`, and the database is unchanged.
  - Two tabs (new keys, same phone and need, within 15 minutes) produce one lead. A different need from the same phone is a separate lead.
- **Lead validation and abuse limits**
  - Invalid input returns 422 problem details naming the field, and nothing is stored.
  - The honeypot field blocks bots.
  - Oversized bodies return 413.
  - More than 5 new requests per IP in 10 minutes return 429 with `Retry-After`. The limit is shared across instances.
- **Auth, sessions, CSRF and fail-closed behaviour**
  - Sessions use HttpOnly SameSite=Strict cookies, and only the token hash is stored.
  - Requests without the CSRF header, or from a foreign origin, are refused.
  - A wrong password and an unknown email get identical answers.
  - Brute force is limited per IP and per email.
  - Logout and password changes revoke sessions server-side.
  - Admin endpoints need a session, and forged cookies are refused.
  - With the rate-limit store down, login is refused with 503.
  - CORS allows only the exact configured origin.
- **Admin**
  - Draft posts stay private, and publishing sets the publish date.
  - Unknown fields and bad slugs are rejected, and a duplicate slug returns 409.
  - A stale edit returns 409 instead of overwriting newer changes (optimistic locking).
  - Media fields accept only safe paths: no `javascript:` URLs and no SVG.
  - Section items are validated against each section's shape.
  - Reviews appear publicly only once approved.
  - A malformed phone number in settings is rejected.
  - The leads inbox shows attribution, and lead status can be updated.
- **Media**
  - A 3200 px PNG is stored as a 2400 px WebP.
  - A PHP file named `.png`, a scripted SVG and a fake MP4 are rejected.
  - Oversized files are refused.
  - Uploads need a session and the CSRF header.
  - Path traversal returns 404.
  - Deleting removes both the database row and the file.
- **Public content**
  - Every home section is present in the API response, with no private fields.
  - Service detail pages work.
  - Cursor pagination has no gaps or duplicates, and page size is capped.
  - In search, `%` is literal and category filters work.
  - Landing pages and policy pages resolve.
- **Database outage**
  - When the server kills all API connections, the next requests recover without a restart.
- **Migrations**
  - Re-running migrations is a no-op.
  - The seed never overwrites admin edits.
  - A changed migration file stops the run (checksum drift).
- **Latency budgets** (in-process, 20 concurrent clients)

  | Endpoint | Budget | p95 measured |
  |---|---|---|
  | `GET /site` | ≤ 300 ms | 147 ms |
  | `GET /posts` | ≤ 300 ms | 36 ms |
  | `GET /services/:slug` | ≤ 300 ms | 27 ms |
  | `GET /posts/:slug` | ≤ 300 ms | 52 ms |
  | `POST /leads` | ≤ 500 ms | 125 ms |

### Frontend end-to-end (45 tests, `Frontend/tests/e2e`)

- **Public journeys**
  - The home page renders the phone-first hero and every section, with no console errors.
  - Services list → service detail.
  - Blog search, then an article with table-of-contents links that deep-link.
  - Real 404s for unknown pages.
  - Sitemap and robots.txt are correct.
  - Security headers are present, and the CSP has no `unsafe-eval`.
- **Callback request**
  - Empty submit shows field errors.
  - A double-clicked submit stores **one** lead with its ad attribution (checked in the database), and the success message shows a reference.
  - Escape closes the dialog.
- **Admin**
  - Private pages redirect to login.
  - A wrong password shows an error.
  - Media upload, then picking the file in the cover picker, then article preview.
  - Sign out ends the session server-side, and Back doesn't reveal private pages.
- **Mobile**
  - No horizontal overflow at 390 px and 360 px on 8 pages.
  - The header fits: the menu button is on-screen and the header call button is hidden.
  - The call bar is always reachable.
  - The menu opens and closes by keyboard.
- **Accessibility**
  - Zero axe-core violations (WCAG 2.0/2.1/2.2 A and AA, plus best practices) on 10 routes at 1440 px and 390 px.
  - Every focusable element on the home page shows a visible focus ring.
  - The callback dialog keeps focus off the page behind it, closes with Escape and returns focus to its button.
  - No overflow at 200% zoom.
- **Performance budgets**
  - Phone 390×844, cold cache. Regular lab: 1.6 Mbps / 750 Kbps, 150 ms RTT, 4× CPU, median of 3 runs. Slow lab: 400 Kbps, 400 ms RTT, 4× CPU.
  - Initial JS is counted from the scripts each page's HTML loads.

  | Route | Initial JS | CSS | Fonts | Total | LCP image | LCP | CLS | Slow: first paint / LCP |
  |---|---|---|---|---|---|---|---|---|
  | Budget | ≤ 150 | ≤ 40 | ≤ 80 | ≤ 500 KiB | ≤ 120 KiB | ≤ 2.5 s | ≤ 0.1 | ≤ 3 s / ≤ 5 s |
  | `/` | 149.7 | 14.1 | 55.2 | 344 | none | 1.02 s | 0 | 2.80 s / 2.80 s |
  | `/services/flight-booking` | 149.1 | 14.1 | 55.2 | 328 | none | 0.84 s | 0 | 2.54 s / 2.54 s |
  | `/blog` | 149.1 | 14.1 | 55.2 | 368 | none | 0.84 s | 0 | 2.57 s / 2.57 s |
  | `/blog/cash-vs-points-explained` | 149.1 | 14.1 | 55.2 | 323 | 30.7 | 0.90 s | 0 | 2.64 s / 3.76 s |
  | `/help/points-redemption` | 148.0 | 14.1 | 55.2 | 302 | none | 0.84 s | 0 | 2.57 s / 2.57 s |
  | `/contact` | 149.1 | 14.1 | 55.2 | 288 | none | 0.79 s | 0 | 2.50 s / 2.50 s |

## What changed to pass these gates

- **Real bugs fixed**
  - The database pool had no error listener, so a dropped idle connection would have crashed the API.
  - Lead retries were counted against the rate limit.
  - A race between two different requests sharing one key returned the wrong error code.
  - Smooth-scroll anchor links didn't update the URL or move keyboard focus.
  - Contrast failures: muted grey text, gold numbers, and dimmed cards.
  - Heading order was broken on list pages.
  - The call bars sat outside any page landmark.
  - The consent checkbox was placed after the submit button.
  - Login was missing an origin check.
- **Bundle (initial JS cut from about 365 KiB to about 149 KiB per page)**
  - GSAP, `@gsap/react` and Motion were replaced by CSS animations plus one shared IntersectionObserver. The same effects remain: masked word-by-word headline rise, fade-up on scroll, globe intro, route drawing, timeline line.
  - Radix Dialog, Accordion, Label and Slot were replaced by native `<dialog>`, `<details>` and `<label>` on public pages. The admin keeps Radix.
  - `zod` validation in the browser was replaced by small checks with the same messages. The API still validates everything with `zod`.
  - The canvas globe, the world map and the inline contact form load right after first paint, in placeholders with the same size.
  - Toasts and `tailwind-merge` stay out of public bundles.
  - Public icons render as static SVG. lucide-react 1.x renders every icon through a client component.
  - The Google Ads tag renders as plain async scripts, and only when an Ads ID is saved.
- **Fonts and images**
  - Nourd is subset to Latin and served as WOFF, SemiBold only, since nothing used Regular.
  - Jakarta 500 was dropped (`font-medium` now renders at 400).
  - Fonts went from 120 KiB to 55 KiB.
  - Blog covers use 16:9 crops (migration `005_wide_covers.sql`). The portrait originals had been downloaded whole and mostly cropped away.
  - Image quality is 60 (rules: 60/75).

## How to run

```bash
npm install
npm run check                                    # lint + types + architecture
TEST_DATABASE_URL=postgresql://user:pass@localhost:5432/postgres npm test   # role must be allowed to CREATE DATABASE

# End-to-end (API + seeded DB running, frontend built and started with `npm run build && npm run start:frontend`)
npm i -D @playwright/test@1.63.0 --workspace Frontend && npx playwright install chromium
E2E_ADMIN_EMAIL=… E2E_ADMIN_PASSWORD=… E2E_DATABASE_URL=… npm run test:e2e
npm run measure:js                                # initial JS per route
```

`@playwright/test` is not listed in `package.json`, because package installs were disabled while this release was
prepared and the lockfile could not be updated. Install it once with the command above.

## Not covered here (needs the real environment)

- **Browsers:** only Chrome was available. Safari and Firefox still need a manual pass, especially the native `<dialog>`, the `<details name>` exclusive accordion, and the canvas globe.
- **Screen readers:** keyboard behaviour and axe checks are automated, but a screen reader (VoiceOver, NVDA) still needs a manual pass.
- **Production conditions:** load, soak and field Core Web Vitals need the deployed site behind HTTPS/HTTP-2. The lab here used Next's HTTP/1.1 server, which can't prioritise images over scripts, so production should do no worse.
- **Kafka, payments and webhooks:** not part of this product, so those rule sections don't apply.
- **Formatter:** Prettier could not be installed (no network), so a formatter check isn't wired in yet. Add it with `npm i -D prettier` and a `format:check` script.
- **Budget headroom:** initial JS is within budget, but only by 0.3–2 KiB, because React plus the Next.js runtime alone is about 141 KiB. Any new client-side code on public pages should be measured with `npm run measure:js` before release.
