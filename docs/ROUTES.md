# Routes

Defined in [src/router.tsx](../src/router.tsx). Every page except Home is lazy-loaded. Portal and auth pages
set `noindex`; `public/robots.txt` also disallows them.

## Public (MarketingLayout: navbar + footer)

| Path | Page | Notes |
| --- | --- | --- |
| `/` | Home | Product-first hero, Liquid Glass showcase (`#features-showcase`), platform, how a session works (`#how-it-works`), security & permissions, use cases, CTA |
| `/product` | Product | The three apps (PH Business, PH Streamer, web portal), how they fit, architecture diagram |
| `/features` | Features | Grouped capabilities with Available/Partial/Planned labels; architecture summary |
| `/solutions` | Solutions index | |
| `/solutions/:slug` | Solution detail | `it-support`, `managed-service-providers`, `internal-it`, `business`, `remote-assistance`. Old slugs redirect: `remote-workforce` → `remote-assistance`, `small-businesses` → `business`, `enterprise` → `internal-it`; unknown → `/solutions` |
| `/pricing` | Pricing | Monthly/yearly toggle, placeholder prices, comparison, FAQ |
| `/downloads` | Downloads | PH Business & PH Streamer for Windows; Coming Soon until `VITE_*_DOWNLOAD_URL` is configured (`/download` redirects here) |
| `/security` | Security | Implemented vs planned controls, disclosure note |
| `/resources` | Resources | Getting started (`#getting-started`), requirements (`#requirements`), glossary (`#glossary`), FAQ (`#faq`) |
| `/contact` | Contact | `?subject=sales|pricing-team|pricing-business|pricing-enterprise|upgrade|support|download|security|other` preselects the subject |
| `/privacy`, `/terms`, `/cookies` | Legal drafts | Require legal review |
| `*` | 404 | |

## Authentication (AuthLayout: centred card)

| Path | Page | Notes |
| --- | --- | --- |
| `/login` | Sign in | `?next=` (same-site paths only), `?reason=expired`, `?verified=1`, `?reset=1`; signed-in users go to `/app` |
| `/register` | Create account | Signed-in users go to `/app` |
| `/verify-email?token=` | Verify e-mail | Link from the backend's verification mail; token removed from the address bar after reading |
| `/forgot-password` | Request reset link | |
| `/reset-password?token=[&invite=1]` | Set new password / accept invitation | |

## Portal (`/app`, requires sign-in; PortalLayout: sidebar + header)

| Path | Page | Visible to |
| --- | --- | --- |
| `/app` | Dashboard | all members |
| `/app/devices` | Devices (search, status/OS filters, grouping, remove) | all members (list scoped by backend) |
| `/app/devices/:id` | Device details, readiness, access settings, grants, sessions, history | members with access |
| `/app/sessions` | Session history (live refresh while sessions are open) | all members |
| `/app/sessions/:id` | Session details and lifecycle | requester or owner/admin |
| `/app/activity` | Audit log | owner, admin (others see a notice) |
| `/app/team` | Members, invitations, roles | owner, admin, technician (view); owner/admin (manage). `?invite=1` opens the invite dialog |
| `/app/settings` | Profile, organization, security, theme, notifications | all members |
| `/app/billing` | Plan, usage, history, invoices | all members |
| `/app/*` | 404 inside the portal | |

Anonymous visitors to `/app/*` are redirected to `/login?next=<path>`.