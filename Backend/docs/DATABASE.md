# GuildForge MongoDB Database Architecture

Database name: `guildforge` (reused from `Backend/.env` `MONGO_URI`).

---

## Collections

### 1. `users` ([User.js](file:///d:/projects/GUILDFORGE-2/Backend/src/models/User.js))
- Stores developer accounts, authentication credentials (`password` `select: false`), 6-axis skill matrix (`skills`: `frontend`, `backend`, `aiMl`, `uiUx`, `devOps`, `vibeCoding`, validated `0–10`), `technologies` per dimension, `portfolio` subdocuments, `profileVisibility` settings, and `github` subdocument (`accessToken` `select: false`).
- Preserves legacy Phase 0 fields (`name`, `gender`, `university`, `githubId`, `skillMatrix`) for full backward compatibility with existing records.
- Indexes: `email` (unique), `username` (unique, sparse), `githubId` (unique, sparse), `github.id` (unique, sparse), `specialization`, `availability`, `experienceLevel`.

### 2. `squads` ([Squad.js](file:///d:/projects/GUILDFORGE-2/Backend/src/models/Squad.js))
- Stores squads (`name`, `initials`, `slug`, `description`, `logo`, `owner`, `members`, `projectTitle`, `projectDescription`, `category`, `technologies`, `requiredSkills`, `requiredRoles`, `maximumMembers`, `collaborationMode`, `visibility`, `status`).
- Automatically transitions `status` between `'recruiting'` and `'full'` based on active member count vs `maximumMembers`.
- Indexes: `slug` (unique), `owner`, `members.userId`, `{ visibility, status, category }`.

### 3. `joinrequests` ([JoinRequest.js](file:///d:/projects/GUILDFORGE-2/Backend/src/models/JoinRequest.js))
- Stores developer join applications (`squad`, `applicant`, `role`, `intro`, `motivation`, `experience`, `status`: `'pending' | 'accepted' | 'rejected' | 'cancelled'`).
- Compound partial unique index on `{ squad: 1, applicant: 1 }` where `status: 'pending'` prevents duplicate pending requests.

### 4. `invitations` ([Invitation.js](file:///d:/projects/GUILDFORGE-2/Backend/src/models/Invitation.js))
- Stores squad manager invitations (`squad`, `inviter`, `invitee`, `role`, `status`: `'pending' | 'accepted' | 'rejected' | 'cancelled'`).
- Compound partial unique index on `{ squad: 1, invitee: 1 }` where `status: 'pending'` prevents duplicate pending invitations.

### 5. `teams` ([Team.js](file:///d:/projects/GUILDFORGE-2/Backend/src/models/Team.js))
- Preserved legacy collection from initial backend setup (`/api/team/*`).
