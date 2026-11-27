# Design system — AvionFlightReservation v2

Direction: calm, trustworthy travel desk. Deep navy and royal blue from the existing logo, with its gold swoosh as the accent. Original flat illustrations instead of stock icons. References browsed for ideas only (Awwwards travel/concierge, Dribbble travel landing pages); nothing copied.

Dials: variance 6 · motion 6 · density 4.

| Token | Value | Use |
|---|---|---|
| ink | #0b1b3a | Text, dark sections |
| royal | #1e5bd8 | Primary actions, links |
| sky | #5aa9f6 | Eyebrows on dark, gradients |
| gold | #d9a441 | Call buttons, accents (from logo) |
| mist / cloud / cream | #eef4ff / #f6f9ff / #fbf8f2 | Surfaces |
| mint | #1f9d6b | Success, check marks |

Type: Nourd 600 for headings, Nourd 400 available; Plus Jakarta Sans 400–700 for body/UI (both self-hosted via next/font/local).

Radius 16–32px, soft navy shadows, 44px+ tap targets, visible focus rings, reduced-motion respected (Lenis, GSAP and Motion all switch off).

Motion: GSAP SplitText headline reveals, MotionPath plane on the hero route, ScrollTrigger scroll story and process line; Motion for reveals, form states and accordions; Lenis smooth scroll synced to ScrollTrigger.

Anti-patterns avoided: pill labels, stock photos of people as fake staff, fabricated reviews, brand logos of airlines/banks/hotels.
