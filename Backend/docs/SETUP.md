# GuildForge Setup & Run Instructions

## 1. Environment Setup

### Backend (`Backend/.env`)
Use `Backend/.env.example` as a reference. Ensure the following variables are configured (never commit `.env`):
- `MONGO_URI` (existing MongoDB connection string for `guildforge`)
- `JWT_SECRET`
- `GITHUB_CLIENT_ID`
- `GITHUB_CLIENT_SECRET`
- `GITHUB_CALLBACK_URL=http://localhost:3000/api/auth/github/callback`
- `CLIENT_URL=http://localhost:5173`

### Frontend (`Frontend/.env`)
Configured via `Frontend/.env.example`:
- `VITE_API_BASE_URL=http://localhost:3000`

---

## 2. Running Locally

### Start Backend
```powershell
cd d:\projects\GUILDFORGE-2\Backend
npm install
npm run dev
```
The API starts on `http://localhost:3000` after verifying MongoDB connectivity.

### Start Frontend
```powershell
cd d:\projects\GUILDFORGE-2\Frontend
npm install
npm run dev
```
Vite serves the React app on `http://localhost:5173`.

---

## 3. Running Automated Tests & Checks

### Backend Integration Tests
```powershell
cd d:\projects\GUILDFORGE-2\Backend
npm test
node tests/phase2.test.js
```

### Frontend Lint & Production Build
```powershell
cd d:\projects\GUILDFORGE-2\Frontend
npm run lint
npm run build
```
