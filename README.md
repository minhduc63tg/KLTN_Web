# ContractHub Web Frontend

React web client for the electronic contract management system. The current review gate is **W3 — Partners**.

## Requirements

- Node.js 22.12 or newer
- npm
- The NestJS API available at `http://localhost:3000/api/v1`

## Local development

Copy `.env.example` to `.env.local`, then run:

```powershell
npm.cmd install
npm.cmd run dev
```

Only variables prefixed with `VITE_` are exposed to the browser. Never add database credentials, JWT secrets, OTP keys, or provider secrets to frontend environment files.

## Quality checks

```powershell
npm.cmd run format
npm.cmd run lint
npm.cmd run typecheck
npm.cmd run build
npm.cmd test
```

## Architecture

- `src/app` owns application providers, the query client, and routing.
- `src/components/ui` contains shadcn/ui-compatible primitives.
- `src/components/layout` contains responsive application/authentication shells.
- `src/components/common` contains reusable loading, error, and boundary states.
- `src/lib/api` owns the Axios client, token storage, and API error normalization.
- `src/features` is reserved for phase-specific domain modules.
- `src/pages` composes route-level screens.

Swagger is served by the backend at `http://localhost:3000/api/v1/docs`.

## W2 scope

- Login and registration using the backend JSON token contract.
- Session bootstrap through `GET /users/me`.
- Single-flight refresh-token rotation and automatic request retry.
- Public, protected, and admin route guards.
- Profile update, password change, current-session logout, and logout-all.

Changing a password or logging out all sessions clears the local session and requires a new login. Contract workflows are intentionally deferred to later phases.

## W3 scope

- Owner-scoped partner list with URL-backed search and pagination.
- Dedicated create, detail, and edit pages.
- Responsive desktop table and mobile cards.
- Confirmed partner deletion with precise linked-contract behavior.
- Query-key scoped cache updates and invalidation.

Contract workflows remain deferred to W4.
