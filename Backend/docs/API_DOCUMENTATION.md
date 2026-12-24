# GuildForge Backend — Phase 1 API Documentation

Base URL (local development): `http://localhost:3000`

All responses follow a standardized envelope:

- **Success**:
  ```json
  {
    "success": true,
    "message": "Operation successful",
    "data": {}
  }
  ```
- **Error**:
  ```json
  {
    "success": false,
    "message": "Error summary",
    "errors": [{ "field": "email", "message": "Specific validation detail" }]
  }
  ```

---

## Authentication Strategy & Frontend Integration

- **Primary Mechanism**: HttpOnly cookie (`guildTokens` by default, configurable via `COOKIE_NAME`).
- **Fallback Mechanism**: `Authorization: Bearer <token>` header is also accepted by `protect` middleware for API testing tools.
- **Cookie Security Flags**:
  - `httpOnly: true` (inaccessible to client-side JavaScript)
  - `secure: true` when `NODE_ENV === "production"`
  - `sameSite`: `lax` in development (`none` in production or per `COOKIE_SAME_SITE`)
- **Frontend (`fetch` / Axios) Requirements**:
  - Configure requests with `credentials: "include"` (or `withCredentials: true` in Axios).
  - Ensure `CLIENT_URL` in `.env` includes the exact frontend origin (e.g., `http://localhost:5173`).
  - Note on stateless Bearer logout: `POST /api/auth/logout` clears the HttpOnly cookie immediately; if Bearer tokens are used directly by non-browser clients, client-side token disposal is required until a revocation blocklist is introduced in a later phase.

---

## Environment Variables

Configure these in `Backend/.env` (see `.env.example` for placeholders):

| Variable | Required | Default | Purpose |
| --- | --- | --- | --- |
| `NODE_ENV` | No | `development` | Runtime environment (`development`, `production`, `test`) |
| `PORT` | No | `3000` | HTTP server port |
| `MONGO_URI` / `MONGODB_URI` | **Yes** | — | Existing MongoDB connection string (`guildforge` database) |
| `MONGO_DNS_SERVERS` | No | `8.8.8.8,8.8.4.4` | DNS servers for Windows Atlas SRV resolution |
| `JWT_SECRET` | **Yes** | — | Secret key used to sign and verify JWTs |
| `JWT_EXPIRES_IN` | No | `7d` | JWT expiration duration |
| `COOKIE_NAME` | No | `guildTokens` | HttpOnly auth cookie name |
| `COOKIE_SAME_SITE` | No | `lax` (`none` in prod) | Cookie `SameSite` policy |
| `CLIENT_URL` | No | `http://localhost:5173` | Comma-separated allowed CORS origins |
| `AUTH_RATE_LIMIT_WINDOW_MS` | No | `900000` | Auth limiter window (ms) |
| `AUTH_RATE_LIMIT_MAX` | No | `25` | Max auth attempts per window |
| `API_RATE_LIMIT_WINDOW_MS` | No | `900000` | General API limiter window (ms) |
| `API_RATE_LIMIT_MAX` | No | `200` | Max API requests per window |

---

## 1. Health Check

### `GET /api/health`
- **Auth**: Public (not rate-limited).
- **Success (`200`)**:
  ```json
  {
    "success": true,
    "message": "GuildForge API is healthy",
    "data": {
      "apiStatus": "ok",
      "databaseStatus": "connected",
      "timestamp": "2026-12-19T05:45:00.000Z"
    }
  }
  ```
- **Errors**: `503 Service Unavailable` when the database is disconnected.

---

## 2. Authentication APIs (`/api/auth`)

### `POST /api/auth/register`
- **Auth**: Public (rate-limited).
- **Request Body**:
  ```json
  {
    "fullName": "Arjun Mehta",
    "username": "arjun_dev",
    "email": "arjun@guildforge.dev",
    "password": "Password123",
    "confirmPassword": "Password123",
    "githubId": "arjun_dev"
  }
  ```
- **Success (`201`)**: Sets `guildTokens` HttpOnly cookie and returns `{ user }`.
- **Errors**: `422` validation failure (missing fields, invalid email, weak password, mismatched `confirmPassword`), `409` duplicate email/username, `429` rate limit exceeded.

### `POST /api/auth/login`
- **Auth**: Public (rate-limited).
- **Request Body** (accepts `identifier`, `email`, or `username`):
  ```json
  {
    "identifier": "arjun@guildforge.dev",
    "password": "Password123"
  }
  ```
- **Success (`200`)**: Sets `guildTokens` HttpOnly cookie and returns `{ user }`.
- **Errors**: `401` invalid credentials (generic message without disclosing email vs password), `403` deactivated account, `422` missing fields, `429` rate limit exceeded.

### `POST /api/auth/logout`
- **Auth**: Public.
- **Success (`200`)**: Clears `guildTokens` cookie and returns `{ success: true, message: "Logged out successfully.", data: null }`.

### `GET /api/auth/me`
- **Auth**: Required (`protect`).
- **Success (`200`)**: Returns `{ user }` for the authenticated account.
- **Errors**: `401` missing/invalid/expired token.

### `POST /api/auth/forgot-password`
- **Auth**: Public (rate-limited).
- **Request Body**: `{ "email": "arjun@guildforge.dev" }`
- **Success (`200`)**: Generates and hashes a 15-minute single-use reset token on matching active users without disclosing account existence or claiming an email was sent.
- **Errors**: `422` invalid email, `429` rate limit exceeded.

### `POST /api/auth/reset-password`
- **Auth**: Public (rate-limited).
- **Request Body**:
  ```json
  {
    "token": "<raw-reset-token>",
    "password": "NewPassword123",
    "confirmPassword": "NewPassword123"
  }
  ```
- **Success (`200`)**: Updates hashed password, invalidates the reset token, and clears any existing session cookie.
- **Errors**: `400` invalid or expired token, `422` weak/mismatched password.

---

## 3. User Profile APIs (`/api/users`)

### `GET /api/users/me`
- **Auth**: Required (`protect`).
- **Success (`200`)**: Complete safe private profile including `skills`, `technologies`, `portfolio`, and `profileVisibility`.

### `PUT /api/users/me`
- **Auth**: Required (`protect`).
- **Request Body** (any subset of allowed fields):
  ```json
  {
    "fullName": "Arjun Mehta",
    "bio": "Full-stack & AI builder",
    "location": "Bengaluru, India",
    "specialization": "Full-Stack & AI Systems",
    "experienceLevel": "Intermediate",
    "technicalInterests": ["AI Agents", "Developer Tooling"],
    "preferredProjectCategories": ["AI/ML", "Web Development"],
    "collaborationPreferences": "Remote",
    "availability": "Available",
    "profileVisibility": {
      "isPublic": true,
      "showSkills": true,
      "showPortfolio": true,
      "showAvailability": true
    }
  }
  ```
- **Success (`200`)**: Returns updated `{ user }`.
- **Errors**: `403` if attempting to modify protected fields (`role`, `isVerified`, `isActive`, `password`), `422` validation failure.

### `PATCH /api/users/me/skills`
- **Auth**: Required (`protect`).
- **Request Body**:
  ```json
  {
    "skills": {
      "frontend": 9,
      "backend": 8,
      "aiMl": 8,
      "uiUx": 7,
      "devOps": 6,
      "vibeCoding": 9
    },
    "technologies": {
      "frontend": ["React", "Tailwind CSS"],
      "backend": ["Node.js", "Express"]
    }
  }
  ```
- **Success (`200`)**: Returns updated `{ user }`.
- **Errors**: `422` if any skill score is outside `0–10` or invalid technology format.

### `PATCH /api/users/me/availability`
- **Auth**: Required (`protect`).
- **Request Body**: `{ "availability": "Open to Hackathons", "showAvailability": true }`
- **Success (`200`)**: Returns updated `{ user }`.
- **Errors**: `422` invalid availability value.

### `POST /api/users/me/portfolio`
- **Auth**: Required (`protect`).
- **Request Body**:
  ```json
  {
    "title": "GuildForge Matchmaker",
    "description": "6-axis developer synergy explorer",
    "technologies": ["React", "Node.js", "MongoDB"],
    "githubUrl": "https://github.com/example/guildforge",
    "liveUrl": "https://guildforge.example.com",
    "category": "AI/ML",
    "status": "Completed"
  }
  ```
- **Success (`201`)**: Returns `{ project, user }`.
- **Errors**: `422` missing title or invalid URL format.

### `PUT /api/users/me/portfolio/:projectId`
- **Auth**: Required (`protect`).
- **Success (`200`)**: Returns updated `{ project, user }`.
- **Errors**: `404` project not found, `422` invalid `projectId` or body.

### `DELETE /api/users/me/portfolio/:projectId`
- **Auth**: Required (`protect`).
- **Success (`200`)**: Deletes owned portfolio project and returns `{ user }`.
- **Errors**: `404` project not found, `422` invalid `projectId`.

### `GET /api/users/:username`
- **Auth**: Optional (`optionalAuth`).
- **Success (`200`)**: Public developer profile omitting sensitive fields (`email`, `password`) and respecting `profileVisibility` (`showSkills`, `showPortfolio`, `showAvailability`).
- **Errors**: `403` when profile is set to private (`isPublic: false`) and caller is not the owner/admin, `404` user not found, `422` invalid username format.

### `GET /api/users/admin/overview`
- **Auth**: Required (`protect`, `authorize('admin')`).
- **Success (`200`)**: Returns `{ totalUsers, activeUsers, verifiedUsers }`.
- **Errors**: `401` unauthenticated, `403` caller role is not `admin`.
