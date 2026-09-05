# ContractHub Web Frontend

React web client for the electronic contract management system. The current review gate is **W1 — Frontend Foundation**; domain workflows start in later phases.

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
```

## W1 architecture

- `src/app` owns application providers, the query client, and routing.
- `src/components/ui` contains shadcn/ui-compatible primitives.
- `src/components/layout` contains responsive application/authentication shells.
- `src/components/common` contains reusable loading, error, and boundary states.
- `src/lib/api` owns the Axios client, token storage, and API error normalization.
- `src/features` is reserved for phase-specific domain modules.
- `src/pages` composes route-level screens.

Swagger is served by the backend at `http://localhost:3000/api/v1/docs`.
