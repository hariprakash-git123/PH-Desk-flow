# PH Remote — Website and Customer Portal

The public website (marketing, pricing, downloads, security, legal) and the authenticated customer portal
(`/app`) for PH Remote. It is a standalone React app that talks only to the PH Remote backend's existing
`/api/v1` REST API. It does not import code from PH Business, PH Streamer or the backend, and does not change them.

| | |
| --- | --- |
| Stack | React 19 · TypeScript (strict) · Vite 8 · Tailwind CSS 4 · React Router 8 · lucide-react |
| Runtime deps | 4 (`react`, `react-dom`, `react-router`, `lucide-react`) |
| Backend | PH-Backend (`/api/v1`, Express + PostgreSQL + Redis) — see [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md) |
| Routes | [docs/ROUTES.md](docs/ROUTES.md) |
| Deployment | [docs/DEPLOYMENT.md](docs/DEPLOYMENT.md) · [deploy/nginx-website.conf](deploy/nginx-website.conf) |

## Quick start

Requirements: Node.js 22.12 or newer.

```powershell
npm install
copy .env.example .env.local      # optional; defaults work for local development
npm run dev                        # http://localhost:5176
```

The dev server proxies `/api` to `DEV_API_PROXY_TARGET` (default `http://localhost:4000`, the PH-Backend dev
server). Start the backend from the PH-REMOTE repository with `npm run dev:backend` (or `npm run dev:local`).

The public pages work without a backend. Sign-in and the portal need a running backend; without one, the
pages show "service could not be reached" errors rather than fake data.

### Making e-mail links open this website

The backend builds verification, password-reset and invitation links from its `CUSTOMER_APP_URL` setting
(`/verify-email?token=…`, `/reset-password?token=…[&invite=1]`). To have those links open this website instead
of the Business App web build, set `CUSTOMER_APP_URL` in `PH-Backend/.env` to this site's origin
(e.g. `http://localhost:5176`). This is a backend configuration choice for the PH Remote team; the website does
not require it to work.

## Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Dev server with HMR on port 5176, `/api` proxied to the backend |
| `npm run typecheck` | Strict TypeScript check |
| `npm run lint` | Same strict check (the monorepo's convention: `lint` = `tsc --noEmit`; no ESLint config yet) |
| `npm test` | Vitest unit tests (validation rules, formatting, redirect guard) |
| `npm run check` | typecheck + test + build |
| `npm run build` | Type-check and produce `dist/` (static files) |
| `npm run preview` | Serve `dist/` on port 4176 with the same `/api` proxy |

## Configuration

All settings are build-time `VITE_*` variables documented in [.env.example](.env.example). None are secrets.
Anything optional that is left empty renders an honest "not configured" state:

| Variable | Effect when empty |
| --- | --- |
| `VITE_API_BASE_URL` | Defaults to `/api/v1` (same origin — required for cookie sessions) |
| `VITE_CONTACT_ENDPOINT` | Contact form is shown but disabled, with an explanation (the backend has no contact endpoint) |
| `VITE_CONTACT_EMAIL` | No e-mail address shown; links point to the contact form |
| `VITE_STREAMER_DOWNLOAD_URL` / `VITE_BUSINESS_DOWNLOAD_URL` | Download page says "not yet published" — no link is invented |
| `VITE_COMPANY_LEGAL_NAME` / `VITE_COMPANY_ADDRESS` | Legal pages show highlighted `[placeholders]` |
| `VITE_SITE_URL` / `VITE_OG_IMAGE_URL` | Canonical URLs use the current origin; no `og:image` tag |

Product content (features with availability status, solutions, FAQ, **pricing placeholders**) lives in
[src/config/site.ts](src/config/site.ts).

## Project structure

```text
src/
├── main.tsx                 Providers: error boundary → theme → auth → toasts → router
├── router.tsx               Central route table (lazy-loaded pages, protected /app)
├── styles/index.css         Design tokens (light/dark CSS variables → Tailwind theme), base styles
├── config/
│   ├── env.ts               Typed, validated VITE_* configuration
│   └── site.ts              Product content, availability matrix, navigation, pricing placeholders
├── lib/
│   ├── api/client.ts        fetch wrapper: envelope, errors, CSRF header, in-memory token, refresh-once on 401
│   ├── api/endpoints.ts     One function per backend route used
│   ├── api/types.ts         Response types mirrored from PH-Backend
│   ├── format.ts            Dates, durations, labels, cn()
│   └── validation.ts        Form rules mirroring backend schemas; password strength meter
├── auth/AuthProvider.tsx    Session restore, login/logout, remember-me, cross-tab refresh lock, role helpers
├── theme/ThemeProvider.tsx  light / dark / system
├── hooks/                   useAsync (abortable loader), usePageMeta (title, description, OG, canonical)
├── components/
│   ├── ui/                  Button, Card, Badge/status, Form fields, Modal/Confirm/Toast, DataTable,
│   │                        Pagination, Accordion, StatCard, Skeleton, Empty/Error states
│   ├── layout/              Navbar (dropdowns + mobile drawer), Footer, layouts, guards, error screens
│   ├── marketing/           Section headers, capability cards, CTA, product illustration
│   └── portal/              Portal shell (sidebar, drawer, user menu), device/session list items
└── pages/
    ├── marketing/           Home, Features, Solutions, Pricing, Download, Security, Contact, 404
    ├── legal/               Privacy, Terms, Cookies (drafts)
    ├── auth/                Login, Register, VerifyEmail, ForgotPassword, ResetPassword
    └── portal/              Dashboard, Devices, DeviceDetail, Sessions/SessionDetail, Activity, Team,
                             Settings, Billing
```

## Design system — "Editorial Ink"

- **Identity** — PH lettermark (geometric P and H; the H crossbar is the only vermilion element — the link between
  two computers) and a tracked PH REMOTE wordmark. Favicon derived from the lettermark (`public/favicon.svg`).
- **Typography** — Bebas Neue (display headlines, uppercase), Inter (reading and UI), JetBrains Mono (labels and
  numbered indexes). All self-hosted from `@fontsource` packages; no third-party font requests.
- **Colour** — warm paper `#f3efe7`, ink `#121110`, charcoal, neutral greys, vermilion `#c8321a` (light) /
  `#ff5b3a` (dark) used only for primary actions, indexes and brand marks. Dark ("Ink") is designed separately,
  not inverted. Status colours stay semantic; errors use crimson, distinct from the brand vermilion.
- **Structure** — hairline rules instead of floating cards, near-square corners, asymmetric splits, numbered
  sections, real tables for tabular content. Liquid Glass is used only by the homepage feature showcase.
- **Product visuals** — `src/components/marketing/ProductUI.tsx` recreates the real PH Remote Business and PH
  Streamer screens with their actual labels (no screenshots exist in the repository yet); `PortalMini` recreates
  this site's portal.

## Motion system

One animation library: **Motion for React** (`motion`), loaded through `LazyMotion` with its features in a
separate async chunk. GSAP was not added: Motion's `useScroll` plus CSS `position: sticky` covers the
scroll-linked story without taking over scrolling. Simple loops (pulse, drift, dash, shimmer) are CSS keyframes.

| Piece | Where |
| --- | --- |
| Easing, durations, springs, reveal variants | [src/motion/presets.ts](src/motion/presets.ts) |
| `Reveal`, `Stagger`/`StaggerItem`, `RevealCard` (per-card reveal), `TextReveal`, `Parallax`, `Magnetic`, `CountUp` | [src/motion/Reveal.tsx](src/motion/Reveal.tsx) |
| Page transitions, route loading bar, reading progress, back-to-top, View-Transition theme switch | [src/motion/Navigation.tsx](src/motion/Navigation.tsx) |
| Liquid Glass feature showcase (pinned on desktop, swipe row on tablet/phone/reduced motion) | [src/components/marketing/GlassShowcase.tsx](src/components/marketing/GlassShowcase.tsx) |
| Seven-step session story built from recreated screens | [src/components/marketing/Story.tsx](src/components/marketing/Story.tsx) |

Cards use `RevealCard`: each card reveals when *it* enters the viewport (one shared IntersectionObserver), cards arriving together cascade 90 ms apart, and cards entering from above drop in. Rules: animate only `opacity`, `transform` and `clip-path`; reveal once per element; cursor effects only on
fine pointers; no scroll hijacking (the story section is ~3.2 viewports of normal scrolling). Under
`prefers-reduced-motion`: Motion drops movement, parallax/tilt/magnetic turn off, the story is not pinned, CSS
keyframes stop, and illustrated scenes show their finished state. Portal numbers count up only from real API
values, and device/session status refreshes from the API (30 s, paused while the tab is hidden).

## Product honesty rules (built in)

- Every feature claim carries an **Available / Partial / Planned** label from `src/config/site.ts`.
- No testimonials, customer logos, certifications, statistics, prices or download links are invented.
- Portal numbers come only from API responses; missing data shows an empty or error state.
- Sign-in never succeeds without the backend; the contact form never reports success without a 2xx response.
- The browser has **no remote viewer**: remote control stays in PH Business. See "Remote sessions" in
  [docs/API_INTEGRATION.md](docs/API_INTEGRATION.md).

## Known gaps (need backend or business input)

| Area | Status |
| --- | --- |
| Contact form | Needs an endpoint (`VITE_CONTACT_ENDPOINT`); PH-Backend has none |
| Password change while signed in | No endpoint; Settings sends a reset link via `POST /auth/forgot-password` |
| Notification preferences, MFA | Not in the backend; shown as planned |
| Invoices, self-service plan changes | No API (plans are set by PH Team); Billing shows real subscription data only |
| Session permissions on detail page | Stored by the backend but not returned by `GET /sessions/:id` |
| Device groups | No backend entity; the Devices page groups by status, OS or owner client-side |
| Pricing | Paid plan prices are placeholders in `src/config/site.ts` |
| Legal pages | Drafts that require legal review and company details |
| Per-request host approval | Backend uses owner-controlled one-click connect; the prompt is labelled planned |
