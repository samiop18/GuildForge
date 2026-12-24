# GitHub OAuth Integration Guide

GuildForge implements GitHub's official OAuth App web application flow with **PKCE (`S256`)** and **signed CSRF state cookies**.

---

## 1. GitHub OAuth App Setup
1. Go to **GitHub Settings → Developer settings → OAuth Apps → New OAuth App**.
2. Set **Application name**: `GuildForge (Local)`.
3. Set **Homepage URL**: `http://localhost:5173`.
4. Set **Authorization callback URL**: `http://localhost:3000/api/auth/github/callback` (must match `GITHUB_CALLBACK_URL` in `Backend/.env`).
5. Copy the **Client ID** and generate a **Client Secret**.
6. Configure `Backend/.env`:
   ```env
   GITHUB_CLIENT_ID=<your_github_client_id>
   GITHUB_CLIENT_SECRET=<your_github_client_secret>
   GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback
   ```
   Never commit `Backend/.env` or expose `GITHUB_CLIENT_SECRET` to `Frontend/`.

---

## 2. Scopes Requested
Only minimal permissions are requested:
- `read:user`
- `user:email`

Private repositories are **not** requested or fetched in Phase 2.

---

## 3. Account Linking & Security Rules
- **Stable Identity**: GitHub numeric user `id` is stored as the immutable external identity (`user.github.id` and `user.githubId`), prevented from linking to multiple GuildForge accounts via unique sparse indexes and application checks (`409 Conflict`).
- **Verified Email Requirement**: New GitHub signups require a verified email returned by GitHub's `/user/emails` endpoint.
- **No Unauthenticated Email Auto-Linking**: If GitHub returns a verified email matching an existing email/password account that does not already have GitHub connected, login refuses automatic takeover and instructs the user to sign in with their password first and connect GitHub from `/profile` (`mode=connect`).
- **Manual Profile Preservation**: `POST /api/github/sync` refreshes GitHub profile metrics without overwriting manually entered `fullName`, `bio`, or `avatar` unless `overwriteProfile: true` is explicitly sent.
- **Safe Disconnection**: `DELETE /api/github/disconnect` requires the account to have a local password configured so the developer cannot lock themselves out.
