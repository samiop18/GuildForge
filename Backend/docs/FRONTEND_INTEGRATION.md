# Frontend-Backend Integration Guide

## API Client Architecture (`Frontend/src/`)
- **Base URL**: Read from `VITE_API_BASE_URL` in `Frontend/.env` (defaults to `http://localhost:3000`).
- **Services** (`Frontend/src/services/`):
  - `api.js`: Centralized `fetch` wrapper using `credentials: 'include'` and structured `ApiClientError`.
  - `auth.service.js`: Registration, login, logout, session hydration (`/api/auth/me`), forgot/reset password, and GitHub OAuth URL builder.
  - `github.service.js`: GitHub profile, public repositories, sync, and disconnect.
  - `user.service.js`: Profile CRUD, 6D skill matrix, availability, and portfolio project management.
  - `discovery.service.js`: Developer search/filter/sort/pagination and public profile retrieval.
  - `squad.service.js`: Squad CRUD, discovery, join requests, invitations, and member management.
- **Data Mappers** (`Frontend/src/utils/mappers.js`): Translates between backend camelCase schema (`aiMl`, `uiUx`, `devOps`, `bio`, `specialization`, `maximumMembers`, `requiredRoles`) and UI shapes (`'AI/ML'`, `'UI/UX'`, `DevOps`, `intro`, `primarySpecialization`, `maxSize`, `openRoles`).

## Connected Flows
- **Session & Guards**: `GuildForgeContext` hydrates `GET /api/auth/me` on boot; `PersistentAppShell` shows a loading state during verification and redirects unauthenticated visitors to `/login`.
- **Auth Pages**: `LoginPage`, `SignupPage`, and `SocialAuthButtons` execute real backend auth + GitHub OAuth redirects and render API validation/OAuth error banners.
- **Profile & Skills**: `ProfilePage` manages profile updates, avatar uploads, portfolio CRUD, availability updates, and GitHub connect/sync/disconnect + repository cards; `SkillMatrixPage` persists 6-axis scores & technologies; `PublicProfilePage` loads public profiles and enforces visibility states.
- **Discovery & Squads**: `DeveloperDiscoveryPage` and `SquadDiscoveryPage` drive live search, filters, sorting, and pagination; `CreateSquadPage`, `MySquadsPage`, and `SquadDetailPage` execute full squad, join-request, invitation, and member lifecycle operations.
