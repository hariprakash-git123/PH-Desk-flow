# Deployment

The website builds to static files (`dist/`). Any static host works **as long as `/api/` on the same host is
proxied to PH-Backend** — cookie sessions depend on it (see [API_INTEGRATION.md](API_INTEGRATION.md)).

## Build

```powershell
npm ci
# Set production values (no secrets) in .env.production or the CI environment:
#   VITE_SITE_URL, VITE_CONTACT_ENDPOINT, VITE_CONTACT_EMAIL, VITE_COMPANY_*, VITE_*_DOWNLOAD_URL/VERSION/SHA256
npm run build        # outputs dist/
```

`VITE_*` values are baked into the bundle at build time. Rebuild after changing them.

## Serve

1. Copy `dist/` to the web root (e.g. `/srv/ph-website/dist`).
2. Install a server block based on [deploy/nginx-website.conf](../deploy/nginx-website.conf):
   - `/api/` → PH-Backend (internal address; the backend should not be exposed directly),
   - `/assets/` cached for a year (file names are content-hashed),
   - every other path → `index.html` with `Cache-Control: no-cache` (client-side routing),
   - CSP, HSTS and other security headers.
3. Reload nginx and verify:
   - `https://<host>/` loads, `https://<host>/pricing` (deep link) loads,
   - `https://<host>/api/v1/health/live` answers through the proxy,
   - sign in, reload the page, and confirm you stay signed in (refresh cookie + CSRF work).

## Backend settings to review (PH-Backend `.env`, owned by the PH Remote team)

| Setting | Why |
| --- | --- |
| `CUSTOMER_APP_URL` | Origin used in verification / reset / invitation e-mails. Set it to the website origin if those links should open here. |
| `CORS_ALLOWED_ORIGINS` | Not needed for same-origin requests; only add the website origin if you have a specific reason. |
| `STREAMER_DOWNLOAD_URL` / `_VERSION` / `_SHA256` | Shown to signed-in customers by the portal (`GET /downloads`). |

## Infrastructure boundaries

- This is a static site plus a reverse-proxy rule. It does not need its own server process, database or secrets.
- It does not require, configure or reference TURN/Coturn. The managed TURN relay is planned for separate cloud
  infrastructure, and no server address or credential is hard-coded in the website.
- Installing the website on an existing production VPS is a change to that server: review the nginx block with
  whoever owns that server before applying it. Nothing in this repository changes a server automatically.

## Rollback

Keep the previous `dist/` directory and switch the web root (or symlink) back; `index.html` is never cached,
so clients pick up the rollback on their next navigation. Users with an old tab open see a
"new version available — reload" screen if a removed chunk fails to load.
