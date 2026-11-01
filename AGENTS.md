# AGENTS.md

Permanent development rules for the Student Management System. These rules apply to every phase and every change.

## Technology Rules

- Use JavaScript throughout the project. Do not add TypeScript source files.
- Use React Native, Expo, and Expo Router for the frontend.
- Use Node.js and Express.js for the backend.
- Use MongoDB Atlas and Mongoose exclusively for application database operations.
- Never introduce PostgreSQL, MySQL, Prisma, or any SQL database.
- Maintain separate `frontend/` and `backend/` directories with separate `package.json` files and dependencies.
- Use an MVC-style backend architecture: routes, controllers, services, models, middleware, and configuration.

## Security Rules

- Store secrets in environment variables.
- Never commit `.env` files or credentials. Only `.env.example` templates may be committed.
- Hash passwords with bcryptjs. Never store or return plaintext passwords.
- Protect private APIs using JWT.
- Validate all incoming data on the server. Client-side validation is never authoritative.
- Never expose database credentials, JWT secrets, or Atlas connection strings to the frontend.
- `EXPO_PUBLIC_*` variables are public. Never place secrets in them.

## Engineering Rules

- Do not use mock data as a substitute for the real backend.
- Reuse existing functionality instead of rewriting working code.
- Avoid unnecessary dependencies. Justify every new package.
- Run relevant tests after code changes.
- Never claim a feature works unless it has been verified by an actual command, test, or manual check.
- Implement one approved phase at a time. Do not start the next phase without approval.
- Do not delete, overwrite, or reset existing work without explicit approval.

## Repository Conventions

- Backend code lives in `backend/src`; `backend/server.js` is the only HTTP entry point.
- Frontend routes live in `frontend/app`; shared UI lives outside it.
- API communication belongs in `frontend/services`; no `fetch` calls inside components or screens.
- Business logic belongs in `backend/src/services`; controllers stay thin.
- Environment variables are read only through `backend/src/config/env.js`.
- All API responses use one envelope:
  - Success: `{ "success": true, "message": "...", "data": {}, "meta": {} }`
  - Error: `{ "success": false, "message": "...", "errors": [] }`
- API base path is `/api/v1`.
- All errors flow through the centralized error handler.

## Commands

Run from the repository root unless noted.

```powershell
# Backend
cd backend
npm install
npm run dev
npm test

# Frontend
cd frontend
npm install
npm start
npm run android
```

## Verification Expectations

Before reporting completion:

- Confirm the actual filesystem state, not assumptions.
- Validate JSON configuration files.
- Run syntax checks on changed JavaScript.
- Run backend tests when test infrastructure exists.
- Report what was actually executed and its result, including skipped checks.
