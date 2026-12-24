# GuildForge Authentication Architecture

## Mechanism
- **HttpOnly Cookie**: Primary session token (`guildTokens`, configurable via `COOKIE_NAME`) signed with `JWT_SECRET` and expiration `JWT_EXPIRES_IN` (default `7d`).
- **Bearer Fallback**: `Authorization: Bearer <token>` is also accepted by `protect` and `optionalAuth` middleware for automated/API clients.

## Cookie & CSRF Protections
- `httpOnly: true` prevents client-side JavaScript from reading the session token.
- `secure: true` is enforced when `NODE_ENV=production`.
- `sameSite` defaults to `lax` in development (`none` in production or per `COOKIE_SAME_SITE`).
- Strict CORS origin allowlist (`CLIENT_URL`) with `credentials: true` prevents unauthorized browser origins from making credentialed requests.
- OAuth state (`gf_oauth_state`) is signed with HMAC/JWT, transmitted via HttpOnly `SameSite=Lax` cookie, validated with `crypto.timingSafeEqual`, and cleared immediately after callback verification.

## Role-Based Access Control (RBAC)
- Account roles: `user` (default) and `admin`.
- Public registration (`POST /api/auth/register`) and GitHub signup always force `role: 'user'`.
- Protected account fields (`role`, `isVerified`, `isActive`, `password`) cannot be modified through `PUT /api/users/me` (`403 Forbidden`).
- `authorize('admin')` protects admin-only endpoints such as `GET /api/users/admin/overview`.

## Password & Reset Security
- Passwords are hashed using `bcrypt` (12 salt rounds) in `User` `pre('save')`.
- Reset tokens generated via `POST /api/auth/forgot-password` are 32-byte cryptographically random tokens stored hashed (SHA-256) with a 15-minute expiration (`passwordResetExpiresAt`) and cleared on single use in `POST /api/auth/reset-password`.
- No email service is configured in Phase 2, so `forgot-password` never claims an email was dispatched and never leaks account existence.
