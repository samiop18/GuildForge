# GuildForge Backend — Complete Phase 1 & Phase 2 API Reference

Base URL (local development): `http://localhost:3000`

All endpoints return JSON in the standard envelope:
- Success: `{ "success": true, "message": "...", "data": { ... } }`
- Error: `{ "success": false, "message": "...", "errors": [...] }`

---

## Health

### `GET /api/health`
- **Auth**: Public
- **Success `200`**: `{ apiStatus: "ok", databaseStatus: "connected", timestamp }`
- **Error `503`**: Database disconnected

---

## Authentication (`/api/auth`)

### `POST /api/auth/register`
- **Auth**: Public (rate-limited)
- **Body**: `{ fullName, username, email, password, confirmPassword?, githubId? }`
- **Success `201`**: Sets HttpOnly cookie (`guildTokens`), returns `{ user }`.
- **Errors**: `409` duplicate email/username, `422` validation failure, `429` rate limit.

### `POST /api/auth/login`
- **Auth**: Public (rate-limited)
- **Body**: `{ identifier (or email / username), password }`
- **Success `200`**: Sets HttpOnly cookie (`guildTokens`), returns `{ user }`.
- **Errors**: `401` invalid credentials, `403` deactivated account, `422` validation failure, `429` rate limit.

### `POST /api/auth/logout`
- **Auth**: Public
- **Success `200`**: Clears auth cookie.

### `GET /api/auth/me`
- **Auth**: Required (`protect`)
- **Success `200`**: Returns authenticated `{ user }` including `hasPassword` flag.
- **Errors**: `401` unauthenticated.

### `POST /api/auth/forgot-password`
- **Auth**: Public (rate-limited)
- **Body**: `{ email }`
- **Success `200`**: Generates hashed 15m single-use reset token on matching user without disclosing account existence.

### `POST /api/auth/reset-password`
- **Auth**: Public (rate-limited)
- **Body**: `{ token, password, confirmPassword? }`
- **Success `200`**: Updates hashed password and clears cookie.
- **Errors**: `400` invalid/expired token, `422` weak/mismatched password.

### `GET /api/auth/github`
- **Auth**: Optional (`protect` behavior enforced when `?mode=connect`)
- **Query**: `?mode=login|connect&redirect=/dashboard&format=json`
- **Behavior**: Generates cryptographically random `state` + PKCE `code_challenge`, signs `gf_oauth_state` HttpOnly cookie, redirects to GitHub OAuth authorize URL (`read:user user:email`).

### `GET /api/auth/github/callback`
- **Auth**: Optional (verified against `gf_oauth_state` cookie)
- **Query**: `?code=...&state=...`
- **Behavior**: Validates state + PKCE, exchanges code for access token, fetches GitHub user & verified emails, performs login/signup/connect, sets `guildTokens` cookie, and redirects to Frontend (or returns JSON when `Accept: application/json` / `?format=json`).
- **Errors**: `400` missing code / no verified email, `401` invalid/expired OAuth state, `409` GitHub ID already linked or existing password account requires manual linking.

---

## GitHub Integration (`/api/github`)

All endpoints require authentication (`protect`).

- `GET /api/github/profile` — Returns stored `github` subdocument (`404` if not connected).
- `GET /api/github/repositories?page=1&limit=12` — Fetches public repositories (`name`, `description`, `language`, `stars`, `forks`, `url`, `updatedAt`). Handles `429` GitHub rate limits and `502` upstream errors.
- `POST /api/github/sync` — Body: `{ overwriteProfile?: boolean }`. Refreshes GitHub profile metrics without overwriting manual GuildForge fields unless requested.
- `DELETE /api/github/disconnect` — Unlinks GitHub account (`400` if user has no local password set).

---

## Developer Profile (`/api/users`)

- `GET /api/users/me` (`protect`) — Full authenticated private profile.
- `PUT /api/users/me` (`protect`) — Update `fullName`, `bio`, `location`, `avatar`, `specialization`, `secondarySpecialization`, `experienceLevel`, `technicalInterests`, `preferredProjectCategories`, `collaborationPreferences`, `availability`, `technologies`, `profileVisibility`. Rejects protected fields (`role`, `isVerified`, `isActive`, `password`) with `403`.
- `PATCH /api/users/me/skills` (`protect`) — Update 6D skill matrix (`frontend`, `backend`, `aiMl`, `uiUx`, `devOps`, `vibeCoding`, `0–10`) and optional `technologies`.
- `PATCH /api/users/me/availability` (`protect`) — Update `availability` and optional `showAvailability`.
- `POST /api/users/me/portfolio` (`protect`) — Add portfolio build (`201`).
- `PUT /api/users/me/portfolio/:projectId` (`protect`) — Update owned portfolio build (`404` if missing).
- `DELETE /api/users/me/portfolio/:projectId` (`protect`) — Remove owned portfolio build (`404` if missing).
- `GET /api/users/admin/overview` (`protect`, `authorize('admin')`) — User stats (`403` for non-admin).
- `GET /api/users/:username` (`optionalAuth`) — Public profile respecting `profileVisibility`.

---

## Developer Discovery (`/api/discovery`)

### `GET /api/discovery/developers`
- **Auth**: Optional (`optionalAuth`)
- **Query Params**: `q`, `specialization`, `experience`, `availability`, `technology`, `skills` (comma-separated), `minProficiency` (`0–10`), `collaboration`, `interest`, `hackathonInterest` (`true|false`), `excludeSelf` (`true`), `sort` (`recent|experience|skill|alphabetical`), `page`, `limit`.
- **Success `200`**: `{ developers, pagination: { page, limit, totalResults, totalPages } }`.

### `GET /api/discovery/developers/:username`
- **Auth**: Optional (`optionalAuth`)
- **Success `200`**: `{ developer }` (respects `profileVisibility`; `403` if private, `404` if missing).

---

## Squads (`/api/squads`)

- `POST /api/squads` (`protect`) — Create squad; owner automatically added as first active `Owner` member (`201`).
- `GET /api/squads` (`protect`) — List accessible squads (public + active memberships).
- `GET /api/squads/discover` (`optionalAuth`) — Search/filter public squads (`q`, `category`, `skill`, `minProficiency`, `maxSize`, `openOnly`, `collaborationMode`, `hackathonParticipation`, `status`, `page`, `limit`).
- `GET /api/squads/my-squads` (`protect`) — User's owned/joined squads (`?tab=all|created|joined&role=...`).
- `GET /api/squads/:id` (`optionalAuth`) — Squad details (`403` for private squads unless member/invitee).
- `PUT /api/squads/:id` (`protect`, Owner or Admin) — Update squad details, `maximumMembers`, `requiredRoles`, `status`, or transfer ownership (`ownerId`, Owner only).
- `DELETE /api/squads/:id` (`protect`, Owner only) — Delete squad and clean up associated `JoinRequest` and `Invitation` records.

---

## Squad Membership & Invitations (`/api/squads` & `/api/invitations`)

- `POST /api/squads/:id/join-requests` (`protect`) — Submit join request (`{ role, intro, motivation, experience }`). Prevents duplicates (`409`), full squads (`400`), private squads (`403`).
- `GET /api/squads/:id/join-requests` (`protect`, Owner or Admin) — List incoming requests.
- `GET /api/squads/my-join-requests` (`protect`) — List current user's submitted requests.
- `PATCH /api/squads/:id/join-requests/:requestId/accept` (`protect`, Owner or Admin) — Atomically checks capacity and adds applicant as `Member`.
- `PATCH /api/squads/:id/join-requests/:requestId/reject` (`protect`, Owner or Admin) — Reject request.
- `DELETE /api/squads/:id/join-requests/:requestId` (`protect`, applicant only) — Cancel pending request.
- `POST /api/squads/:id/invitations` (`protect`, Owner or Admin) — Invite developer (`{ userId, role }`).
- `GET /api/squads/:id/invitations` (`protect`, Owner or Admin) — View squad invitations.
- `GET /api/squads/my-invitations` (`protect`) — List received invitations.
- `PATCH /api/invitations/:id/accept` (`protect`, invitee only) — Atomically checks capacity and joins squad.
- `PATCH /api/invitations/:id/reject` (`protect`, invitee only) — Decline invitation.
- `GET /api/squads/:id/members` (`optionalAuth`) — List active members.
- `DELETE /api/squads/:id/members/:userId` (`protect`, Owner or Admin) — Remove member (`403` on owner removal or admin-removing-admin).
- `PATCH /api/squads/:id/members/:userId/role` (`protect`, Owner only) — Update role (`Owner` | `Admin` | `Member`) or `positionTitle`.
- `POST /api/squads/:id/leave` (`protect`, active member) — Leave squad; transfers ownership to `nextLeaderId` or next Admin/Member if Owner leaves.
