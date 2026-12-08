# API integration

The website uses the existing PH-Backend REST API (`/api/v1`). Every call is in
[src/lib/api/endpoints.ts](../src/lib/api/endpoints.ts); response types are in
[src/lib/api/types.ts](../src/lib/api/types.ts). Both were written from the backend source
(`PH-Backend/src/modules/**`) and `docs/api/README.md` in the PH-REMOTE repository. No endpoint was invented.

## Envelope and errors

Responses are `{ ok: true, data, meta? }` or `{ ok: false, error: { code, message, requestId } }`.
`client.ts` unwraps `data`, exposes `meta` where needed (audit-log cursor), and throws `ApiError`
(`status`, `code`, `message`, `requestId`). Network failures become `NETWORK_ERROR`; 502–504 get a
"temporarily unavailable" message. Error states show the backend's message and request ID.

Codes handled specifically: `INVALID_CREDENTIALS`, `EMAIL_NOT_VERIFIED`, `ACCOUNT_DISABLED`, `RATE_LIMITED`,
`INVALID_TOKEN`, `SESSION_EXPIRED` (client-side), 403 (forbidden state), 404 (not-found state).

## Authentication and session

| Concern | Implementation |
| --- | --- |
| Access token | From `POST /auth/login` or `/auth/refresh`; held in a module variable only. Never in storage. |
| Refresh token | `ph_rt` HttpOnly, SameSite=Strict cookie on `/api/v1/auth`, set by the backend. Unreadable by JS. |
| CSRF | Mutating requests send `X-CSRF-Token` = value of the `ph_csrf` cookie (double submit). |
| Restore on load | If `ph_csrf` exists → `POST /auth/refresh` → `GET /auth/me`. |
| Renewal | Scheduled 60 s before `expiresIn`; also a single shared refresh after any 401, then one retry. |
| Multiple tabs | Refreshes are serialized with the Web Locks API (`ph-remote-refresh`). The backend revokes the whole refresh-token family on reuse, so concurrent refreshes from two tabs would otherwise sign the user out. |
| Expiry | A failed refresh clears state; the guard redirects to `/login?next=…&reason=expired`. |
| Remember me | Off → a browser-session marker cookie (`ph_browser_session`, no secret, no expiry) is set; after a browser restart the site calls `POST /auth/logout` instead of resuming. Only the yes/no preference is stored (`ph-remember`). |
| Sign out | `POST /auth/logout` (cookie + CSRF). "Sign out everywhere" → `POST /auth/logout-all`. |

**Same-origin requirement.** Because `ph_rt` is SameSite=Strict and `ph_csrf` is host-only, the browser must
call the API on the website's own origin. Development uses the Vite proxy; production uses the edge proxy
([deploy/nginx-website.conf](../deploy/nginx-website.conf)). Do not point `VITE_API_BASE_URL` at another site.

## Endpoint map

| Website feature | Method & path | Who (backend rule) |
| --- | --- | --- |
| Sign in | `POST /auth/login` | public, rate limited |
| Register | `POST /auth/register` → 202 (same answer whether or not the e-mail exists) | public |
| Verify e-mail | `POST /auth/verify-email` `{ token }` | public, single use |
| Forgot password / Settings "send reset link" | `POST /auth/forgot-password` → 202 | public |
| Reset password / accept invitation | `POST /auth/reset-password` `{ token, password }` | public; `&invite=1` only changes wording |
| Restore / renew | `POST /auth/refresh` | cookie + CSRF |
| Sign out | `POST /auth/logout`, `POST /auth/logout-all` | cookie + CSRF / signed in |
| Profile | `GET /auth/me`, `PATCH /users/:id` `{ name }` | self (owner/admin for others) |
| Organization name | `PATCH /organizations/:id` `{ name }` | owner/admin |
| Devices list | `GET /devices?q&status&os` | members see own + granted; owner/admin see all |
| Device detail | `GET /devices/:id` | same |
| Rename / toggles | `PATCH /devices/:id` `{ deviceName, autoAcceptEnabled, unattendedEnabled }` | device owner or org admin; only the **device owner** can turn the toggles **on** |
| Remove device | `DELETE /devices/:id` (revokes credentials) | device owner or org admin |
| Access grants | `GET/POST /devices/:id/permissions`, `DELETE …/:permissionId` | device owner or org admin |
| Sessions | `GET /sessions?page&pageSize` (no total → "Next" enabled when a page is full) | owner/admin: all; others: own |
| Session detail | `GET /sessions/:id`, `GET /sessions/:id/events` | same |
| End session | `POST /sessions/:id/terminate` | requester, device owner, owner/admin |
| Activity | `GET /audit-logs?limit&before` (cursor in `meta.nextBefore`) | owner/admin |
| Team | `GET/POST /organizations/current/members`, `PATCH/DELETE …/:userId` | list: owner/admin/technician; manage: owner/admin (admins cannot manage owners/admins; no self-change; last owner protected) |
| Billing | `GET /subscriptions/current`, `GET /subscriptions` | members |
| Installer (portal) | `GET /downloads` | members |

The UI hides actions a role cannot perform, but the backend remains the authority: every refusal is shown as
the backend's error message.

## Integration placeholders (no backend support yet)

| Feature | What the website does | What is needed |
| --- | --- | --- |
| Contact form | POSTs JSON `{name,email,company,subject,message}` to `VITE_CONTACT_ENDPOINT`; success only on 2xx. Disabled with an explanation when unset. | A contact endpoint (backend route or mail service). Add its origin to the CSP `connect-src` if external. |
| Change password in session | Sends a reset link to the user's own address | `POST /auth/change-password` (current + new password) |
| Notification preferences | Disabled switches labelled "Planned" | Preferences API |
| Invoices / checkout | Empty state; "Change plan" links to contact | Payment provider integration (the `invoices` table exists, no route) |
| Session permissions on detail page | Explanatory note | Include `session_permissions` in `GET /sessions/:id` |
| Per-device session list | Filters the 100 most recent sessions client-side | `GET /sessions?deviceId=` |
| Device history | Filters the latest 200 audit entries client-side | `GET /audit-logs?resourceId=` |

## Remote sessions

The backend flow (from `sessions.routes.ts` and the signaling gateways):

1. `POST /sessions` checks organization, device access, the owner's **one-click connections** setting
   (`autoAcceptEnabled`), unattended policy, presence, the signaling connection and plan limits; the session
   starts in `connecting` — there is no pending-approval state in the current backend.
2. The requester takes a one-use ticket (`POST /sessions/:id/signaling-ticket`) and opens `/ws/viewer`.
3. Offer/answer/ICE are relayed; media and input flow over WebRTC (DTLS-SRTP) between the two computers.
4. Either side ends it; `POST /sessions/:id/terminate` notifies both ends.

The website deliberately does **not** call `POST /sessions` or the ticket endpoint: it has no WebRTC viewer,
and creating a session it cannot attach to would occupy the host's session slot. The portal shows each
computer's connection readiness (online, owner allows connections, your access level) and directs the user to
PH Business. A browser viewer would be a separate project: it needs the `/ws/viewer` protocol, H.264 decoding
via WebRTC, the input data-channel encoding in `PH-Shared/src/remote-input.ts`, and TURN credentials from the
backend's ICE configuration.

Note for the PH Remote team: `docs/security/README.md` and the root README in PH-REMOTE still describe an
Accept/Reject prompt on the host for attended sessions, while the code implements one-click connect. The
website follows the code and labels the per-request prompt as planned.
