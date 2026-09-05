# AGENTS_FRONTEND_WEB.md — Electronic Contract Web Frontend Implementation Guide

## 1. Purpose

This file is the implementation guide for coding agents working on the **web frontend** of the electronic contract management system.

The backend has completed **Stage 1–4** and currently provides:

- Authentication and refresh-token sessions
- User profile and admin user management
- Partner CRUD
- Contract CRUD
- Contract versions
- Appendix CRUD
- Contract-level and appendix-level signer management
- Registered-signer authorization
- Guest signer invitation + OTP + scoped signing token
- Signing state transitions
- File hashing for PDF/PNG/JPEG

Backend Stage 5+ features such as blockchain anchoring, Merkle verification, QR verification, AI extraction, reminders, notifications, reports, audit-log UI, and extended admin workflows are **not ready yet**.

The immediate frontend objective is therefore:

```text
Build a production-structured React web application
        ↓
Integrate completely with Backend Stage 1–4
        ↓
Keep clean extension points for Stage 5–6
        ↓
Do NOT fake unfinished backend features
```

The frontend should be suitable for a university graduation project while still following practical React conventions.

---

## 2. Backend Source of Truth

The backend is the source of truth for:

- API routes
- DTO validation
- authorization
- ownership rules
- contract and appendix state transitions
- signer permissions
- OTP behavior
- hashing rules
- persistence

The web frontend must **not reproduce backend business rules as authoritative rules**.

Frontend validation exists for user experience only. The backend response remains authoritative.

When backend code and this guide differ:

1. Inspect the current backend controller/DTO/Swagger definition.
2. Follow the current backend implementation.
3. Update frontend types/adapters if needed.
4. Do not silently modify backend behavior from the frontend task.

API base prefix:

```text
/api/v1
```

---

## 3. Frontend Technology Stack

Use the following stack for the web frontend.

### Core

```text
React
TypeScript
Vite
```

### UI

```text
Tailwind CSS
shadcn/ui
Lucide React
```

### Routing

```text
React Router
```

### Server State

```text
TanStack Query
Axios
```

### Forms and Validation

```text
React Hook Form
Zod
```

### Optional UI Utilities

Use only when needed:

```text
Sonner          -> toast notifications
date-fns        -> date formatting
Recharts        -> later dashboard/report charts
Motion          -> later non-essential animation
```

Do not introduce a second competing UI framework such as MUI or Ant Design unless the project requirements explicitly change.

Do not add Redux unless actual cross-application client state becomes complex enough to justify it.

---

## 4. Frontend Architecture

Use a feature-oriented structure with shared infrastructure.

Recommended structure:

```text
src/
├── app/
│   ├── router.tsx
│   ├── providers.tsx
│   └── query-client.ts
│
├── assets/
│
├── components/
│   ├── ui/
│   ├── layout/
│   └── common/
│
├── features/
│   ├── auth/
│   ├── users/
│   ├── partners/
│   ├── contracts/
│   ├── appendices/
│   ├── signers/
│   ├── signing/
│   └── hashing/
│
├── hooks/
│
├── lib/
│   ├── api/
│   │   ├── api-client.ts
│   │   ├── api-error.ts
│   │   └── token-storage.ts
│   ├── auth/
│   ├── constants/
│   ├── formatters/
│   └── utils/
│
├── pages/
│   ├── public/
│   ├── app/
│   ├── admin/
│   └── guest/
│
├── types/
│
├── styles/
│
├── main.tsx
└── vite-env.d.ts
```

A feature may use:

```text
features/contracts/
├── api/
│   ├── contract-api.ts
│   └── contract-queries.ts
├── components/
├── hooks/
├── schemas/
├── types/
└── utils/
```

Do not create one giant global `services.ts`, `types.ts`, or `utils.ts`.

---

## 5. Dependency Direction

Use this dependency direction:

```text
Page
 ↓
Feature component
 ↓
Feature hook / TanStack Query
 ↓
API function
 ↓
Axios client
 ↓
NestJS REST API
```

Rules:

- Pages compose screens.
- Feature components implement domain-specific UI.
- Reusable primitives live in `components/ui`.
- TanStack Query owns remote/server state.
- React Hook Form owns form state.
- React local state owns small UI state.
- API calls do not live directly inside visual components.
- Components do not construct raw authorization headers themselves.
- Components do not manually refresh tokens.

---

## 6. Environment Configuration

Create:

```text
.env.example
.env.local
```

Minimum public environment variable:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Read configuration through a small typed helper.

Example concept:

```ts
export const env = {
  apiBaseUrl: import.meta.env.VITE_API_BASE_URL,
};
```

Fail clearly during development if required values are missing.

Never put these backend secrets in the frontend:

```text
DATABASE_URL
DIRECT_URL
JWT secrets
OTP keys
blockchain private keys
provider secrets
```

Only `VITE_*` variables are intended to be exposed to the browser.

---

## 7. Authentication Model

The backend uses:

- JWT access token
- refresh token mechanism
- server-side refresh-token session validation
- USER and ADMIN account roles

`SIGNER` is **not** an account role.

Frontend authorization must follow the same model.

### Required account roles

```ts
type UserRole = 'USER' | 'ADMIN';
```

Do not add:

```text
SIGNER
```

to account roles.

Signing authorization is document-specific and comes from signer records.

---

## 8. Token Handling

Implement one central Axios client.

Responsibilities:

```text
api-client.ts
├── attach access token
├── normalize API errors
├── intercept 401 where appropriate
├── attempt one refresh
├── retry the original request
└── force logout if refresh fails
```

Avoid:

- infinite refresh loops
- multiple simultaneous refresh storms
- storing secrets unrelated to browser authentication
- exposing tokens in logs

If backend response contracts show that refresh tokens are sent in JSON, follow that contract.

If the backend later switches to secure cookies, adapt the client instead of forcing the existing strategy.

The frontend must inspect the actual backend auth DTOs/controllers before finalizing token persistence.

---

## 9. Route Groups

Recommended route structure:

```text
/
├── /login
├── /register
│
├── /app
│   ├── /dashboard
│   ├── /partners
│   ├── /partners/:partnerId
│   ├── /contracts
│   ├── /contracts/new
│   ├── /contracts/:contractId
│   ├── /contracts/:contractId/edit
│   ├── /contracts/:contractId/versions
│   ├── /contracts/:contractId/appendices
│   ├── /contracts/:contractId/signers
│   ├── /signing
│   └── /profile
│
├── /admin
│   └── /users
│
└── /guest-signing
    └── /*
```

The exact guest signing URL structure must follow how invitation links are generated by the backend/client integration.

Do not invent a public URL contract that conflicts with the actual invitation response.

---

## 10. Route Guards

Implement:

```text
PublicOnlyRoute
ProtectedRoute
AdminRoute
```

### PublicOnlyRoute

For:

```text
/login
/register
```

Authenticated users should normally be redirected to:

```text
/app/dashboard
```

### ProtectedRoute

Requires authenticated account session.

### AdminRoute

Requires:

```text
role === ADMIN
```

Frontend guards improve UX only.

Backend guards remain authoritative.

---

## 11. Application Layout

Desktop application layout:

```text
┌──────────────────────────────────────────────┐
│ Topbar                                       │
├──────────────┬───────────────────────────────┤
│ Sidebar      │ Main content                  │
│              │                               │
│ Dashboard    │                               │
│ Contracts    │                               │
│ Partners     │                               │
│ Signing      │                               │
│ Profile      │                               │
│ Admin*       │                               │
└──────────────┴───────────────────────────────┘
```

`Admin` navigation is shown only for ADMIN users.

Mobile/tablet responsiveness for the web version should collapse the sidebar into a Sheet/Drawer.

Do not design the future React Native mobile application inside this repository.

---

## 12. Design System Rules

Create consistent primitives for:

```text
PageHeader
SectionCard
EmptyState
ErrorState
LoadingState
ConfirmDialog
StatusBadge
DataTable
Pagination
SearchInput
FilterBar
FileDropzone
FormField
DateField
```

Prefer shadcn/ui primitives for:

```text
Button
Input
Textarea
Select
Dialog
AlertDialog
DropdownMenu
Tabs
Table
Badge
Card
Sheet
Skeleton
Tooltip
Popover
Command
Calendar
```

Use Lucide icons.

Avoid inline styles unless technically necessary.

Use Tailwind tokens/classes consistently.

---

## 13. Visual Direction

The UI should feel:

```text
professional
clean
trustworthy
document-oriented
enterprise-friendly
not overly decorative
```

Prefer:

- clear typography hierarchy
- generous whitespace
- restrained color usage
- clear state badges
- accessible forms
- high-contrast actions
- consistent empty/loading/error states

Do not overuse animation.

Do not create a visually complex dashboard before core workflows work.

---

## 14. Responsive Rules

Support at least:

```text
mobile web
tablet
desktop
```

General behavior:

```text
Desktop:
- sidebar visible
- wide tables
- split detail layouts where useful

Tablet:
- collapsible navigation
- reduced column count

Mobile web:
- drawer navigation
- cards or horizontally scrollable tables
- stacked forms
- full-width primary actions when appropriate
```

This is still a web frontend.

A separate React Native/Expo app will be implemented later.

---

# PART II — BACKEND STAGE 1–4 INTEGRATION

## 15. Existing API Inventory

Current implemented APIs must be treated as the available integration scope.

---

## 16. Authentication APIs

```text
POST /auth/register
POST /auth/login
POST /auth/refresh
POST /auth/logout
POST /auth/logout-all
POST /auth/change-password
```

Remember that the configured client base URL already contains:

```text
/api/v1
```

Therefore Axios feature calls should use:

```ts
'/auth/login';
```

instead of repeating:

```text
/api/v1/auth/login
```

---

## 17. User APIs

```text
GET   /users/me
PATCH /users/me

GET   /users               ADMIN
GET   /users/:id           ADMIN
PATCH /users/:id/role      ADMIN
```

Required frontend screens:

```text
Profile
Edit Profile
Change Password
Admin User List
Admin User Detail or Drawer
Admin Role Update
```

Do not expose admin controls to USER accounts.

---

## 18. Partner APIs

```text
POST   /partners
GET    /partners
GET    /partners/:id
PATCH  /partners/:id
DELETE /partners/:id
```

Backend behavior already includes:

- owner scoping
- pagination
- search
- normalized email
- conflict handling

Frontend should provide:

```text
Partner List
Search
Pagination
Create Partner
View Partner
Edit Partner
Delete Confirmation
```

Do not assume users can view other users' partners.

---

## 19. Contract APIs

```text
POST   /contracts
GET    /contracts
GET    /contracts/:id
PATCH  /contracts/:id
DELETE /contracts/:id
```

Backend rules include:

- owned contract CRUD
- pagination and filters
- partner ownership validation
- immutable contract code
- uppercase normalization
- effective/expiry date validation
- update/delete restricted to DRAFT

Frontend must reflect these rules in UX.

Examples:

```text
If contract is DRAFT:
- Edit can be shown
- Delete can be shown

If contract is not DRAFT:
- Hide or disable Edit/Delete
- Explain why where helpful
```

However, always handle server rejection even if the button was hidden.

Do not allow editing contract code after creation.

---

## 20. Contract Version APIs

```text
POST /contracts/:id/versions
GET  /contracts/:id/versions
GET  /contracts/:id/versions/:versionId
```

Backend rules:

- version numbers are allocated server-side
- contract version file URL/hash are authoritative document metadata
- version creation is limited by backend contract-state rules

Frontend must **not ask the user to choose a version number**.

The create-version form should collect only fields the actual backend DTO requires.

Inspect backend Swagger/DTO before implementing the final form.

---

## 21. Appendix APIs

```text
POST   /contracts/:contractId/appendices
GET    /contracts/:contractId/appendices
GET    /appendices/:id
PATCH  /appendices/:id
DELETE /appendices/:id
```

Important domain rule:

```text
Appendices do NOT have an appendix version table.
```

Do not create UI concepts such as:

```text
Appendix Version
Appendix Version History
appendixVersionId
```

Each appendix stores its own file metadata.

Frontend should support:

```text
Appendix List
Appendix Detail
Create Appendix
Edit Appendix when backend permits
Delete Appendix when backend permits
```

Always respect current backend status validation.

---

## 22. Signer APIs

### Contract signers

```text
POST /contracts/:contractId/signers
GET  /contracts/:contractId/signers
POST /contracts/:contractId/signing/start
```

### Appendix signers

```text
POST /appendices/:appendixId/signers
GET  /appendices/:appendixId/signers
POST /appendices/:appendixId/signing/start
```

### Signer actions

```text
GET    /signers/me
POST   /signers/:id/invitation
POST   /signers/:id/sign
DELETE /signers/:id
```

Frontend should support:

```text
Signer list
Add signer
Remove signer where allowed
Invitation generation/renewal
Start signing
Current registered user's signing queue
Registered signer signing action
```

Do not authorize signing based on account role.

A USER or ADMIN can only sign when the backend recognizes the exact signer row.

---

## 23. Guest Signing APIs

```text
POST /guest-signing/otp/request
POST /guest-signing/otp/verify
POST /guest-signing/signers/:id/sign
```

Guest workflow:

```text
Invitation
   ↓
OTP Request
   ↓
OTP Entry
   ↓
OTP Verify
   ↓
Short-lived scoped guest signing token
   ↓
Exact signer/document signing action
```

The guest signing token is not a normal account access token.

Keep guest signing authentication isolated from the normal user session.

Recommended separate module:

```text
features/signing/guest/
```

Do not put the guest token into the normal account auth store.

Clear guest signing state when:

- signing succeeds
- token expires
- user leaves/abandons the flow where appropriate

---

## 24. OTP UX Rules

Backend Stage 4 already enforces:

- 6-digit OTP
- cryptographic generation
- expiry
- resend cooldown
- maximum attempts
- single-use invalidation
- previous challenge replacement on resend

Frontend should:

- show exactly six OTP input digits
- provide resend countdown based on backend contract/response
- show expired/invalid messages
- disable duplicate submission
- never log OTP values
- never persist OTP in localStorage/sessionStorage

Development-only OTP exposure may exist in local backend configuration.

Do not build production UI that depends on OTP being returned in the API response.

---

## 25. Signing Status UX

Backend can atomically move contract status through signing states such as:

```text
PENDING_SIGNATURE
PARTIALLY_SIGNED
SIGNED
```

Appendix can reach:

```text
SIGNED
```

Do not manually mutate these statuses optimistically as if they were client-owned state.

After signing:

```text
invalidate signer query
invalidate contract/appendix detail
invalidate lists
refetch authoritative status
```

---

## 26. File Hashing API

```text
POST /hashing/file
```

Backend behavior:

- authenticated endpoint
- multipart upload
- accepted: PDF, PNG, JPEG
- maximum: 20 MiB
- computes canonical SHA-256
- canonical format is lowercase `0x`-prefixed hash
- uploaded file bytes are not persisted by this endpoint

Frontend should create a reusable file hashing component/service.

Example user flow:

```text
Select file
   ↓
Validate basic client constraints
   ↓
Upload multipart file to /hashing/file
   ↓
Receive canonical hash
   ↓
Display result / use in relevant form
```

Client validation is UX only.

Backend validation remains authoritative.

---

## 27. File Upload Clarification

The hashing endpoint does **not** act as permanent document storage.

The backend data model stores external references such as:

```text
file_url
signature_image_url
```

Do not invent permanent file storage behavior in the frontend.

If a separate storage provider or upload endpoint is not present, create an interface boundary and a clear placeholder state rather than pretending files were uploaded permanently.

Example abstraction:

```text
FileStorageAdapter
```

but do not implement a fake production upload.

If backend/controller code already contains another upload mechanism not listed in this guide, follow the actual backend source.

---

# PART III — DATA AND STATE

## 28. TanStack Query Conventions

Use query keys consistently.

Example:

```ts
export const contractKeys = {
  all: ['contracts'] as const,
  lists: () => [...contractKeys.all, 'list'] as const,
  list: (params: ContractListParams) =>
    [...contractKeys.lists(), params] as const,
  details: () => [...contractKeys.all, 'detail'] as const,
  detail: (id: string) => [...contractKeys.details(), id] as const,
};
```

Do the same for:

```text
users
partners
contracts
contract versions
appendices
signers
```

Mutation success should invalidate the minimum relevant keys.

Avoid global refetches after every mutation.

---

## 29. Pagination

Partner and contract APIs already support pagination.

Create reusable pagination types only after inspecting the actual backend response envelope.

Do not assume whether backend uses:

```text
items
data
results
meta
page
limit
total
totalPages
```

Read the Swagger DTO/controller response first.

Then centralize the mapping.

---

## 30. Filtering and Search

For list pages:

```text
URL search params should represent user-visible filters where practical.
```

Example:

```text
/app/contracts?page=2&status=DRAFT&search=abc
```

Benefits:

- refresh-safe
- shareable
- back/forward navigation works

Debounce text search if it triggers server requests.

Do not debounce select/button filters unnecessarily.

---

## 31. API Response Types

Do not duplicate arbitrary request and response shapes inside components.

Use types such as:

```text
AuthResponse
CurrentUser
Partner
PartnerListParams
Contract
ContractListParams
ContractVersion
Appendix
ContractSigner
GuestOtpVerifyResponse
FileHashResponse
ApiError
```

Generate or manually model them from current Swagger/backend DTOs.

Do not expose Prisma-specific types in the frontend.

---

## 32. Zod Usage

Use Zod for frontend forms.

Examples:

```text
loginSchema
registerSchema
partnerSchema
contractSchema
appendixSchema
signerSchema
otpSchema
changePasswordSchema
```

Frontend schemas should improve UX but should not be treated as replacements for backend DTO validation.

Keep schemas near the feature they belong to.

---

## 33. Date Handling

Backend business dates use date semantics.

Frontend should avoid accidental timezone shifts for fields such as:

```text
effective_date
expiry_date
```

Do not blindly convert date-only values through UTC timestamps.

Use date-only form values where the API expects date-only data.

Display timestamps such as `createdAt`, `updatedAt`, `signedAt` using the user's locale.

---

## 34. Money Handling

If contract monetary fields are later exposed in current DTOs:

- do not use floating point for authoritative calculations
- keep server decimal values as strings unless a display-only conversion is safe
- format with `Intl.NumberFormat`

Do not invent monetary fields not present in the actual backend DTO.

---

# PART IV — ERROR, LOADING, SECURITY

## 35. API Error Handling

Backend intentionally distinguishes:

```text
400 Bad Request
401 Unauthorized
403 Forbidden
404 Not Found
409 Conflict
422 Unprocessable Entity
500 Internal Server Error
```

Create a normalized frontend error type.

Example concept:

```ts
interface ApiError {
  status: number;
  code?: string;
  message: string;
  details?: unknown;
}
```

Support machine-readable business error codes where returned.

Known examples from backend design include:

```text
CONTRACT_VERSION_ALREADY_EXISTS
APPENDIX_CODE_ALREADY_EXISTS
SIGNER_NOT_AUTHORIZED
OTP_EXPIRED
OTP_INVALID
```

Stage 5 examples may later include blockchain errors, but do not build those screens now.

---

## 36. Error UX

Use:

```text
Inline field errors
Toast for operation result
Page-level ErrorState for load failure
Dialog-specific error for destructive actions
```

Do not show raw stack traces.

Do not show backend internals.

Do not expose request headers/tokens to users.

---

## 37. Loading UX

Use:

```text
Skeletons for initial page load
Button spinner for mutations
Table skeleton for lists
Disabled controls during submission
```

Avoid full-page blocking loaders for small actions.

Avoid duplicate submissions.

---

## 38. Empty States

Provide meaningful empty states.

Examples:

```text
No contracts yet
No partners yet
No appendices
No signers
No contracts waiting for your signature
```

Empty-state CTA should lead to the correct next action when the user has permission.

---

## 39. Destructive Actions

Use confirmation dialogs for:

```text
Delete partner
Delete draft contract
Delete appendix when permitted
Remove signer
Logout all sessions
```

The dialog must describe the object being affected.

Do not rely on browser `confirm()`.

---

## 40. Security Rules

Never:

- put backend secrets in the frontend
- log access/refresh/guest tokens
- log passwords
- log OTPs
- log full sensitive API payloads in production
- trust hidden buttons as authorization
- call PostgreSQL directly
- call blockchain directly
- put contract document contents on-chain
- manufacture a normal account session for guest signers

Always assume backend authorization can reject a request.

---

# PART V — SCREENS

## 41. Phase W1 — Frontend Foundation

Implement first:

```text
Vite + React + TypeScript
Tailwind CSS
shadcn/ui
React Router
TanStack Query
Axios client
React Hook Form
Zod
Sonner
Lucide
```

Then create:

```text
AppProviders
QueryClient
Router
AppLayout
AuthLayout
ErrorBoundary
NotFoundPage
Loading primitives
Error primitives
```

Verification:

```text
npm run lint
npm run typecheck
npm run build
```

If scripts differ, define appropriate equivalents.

---

## 42. Phase W2 — Authentication

Implement:

```text
Login
Register
Session bootstrap
Refresh flow
Logout
Logout all
Profile
Edit profile
Change password
```

Required UX:

- form validation
- loading states
- meaningful 401 feedback
- redirect after login
- session restore
- protected routes

Do not implement admin pages before basic auth is stable.

---

## 43. Phase W3 — Partners

Implement:

```text
Partner List
Search
Pagination
Create
Detail
Edit
Delete
```

Use modal/drawer or dedicated pages consistently.

Do not mix patterns randomly.

---

## 44. Phase W4 — Contracts

Implement:

```text
Contract List
Filters
Pagination
Create Contract
Contract Detail
Edit Draft Contract
Delete Draft Contract
```

Contract detail should act as the main workspace.

Recommended tabs:

```text
Overview
Versions
Appendices
Signers
```

Later tabs may include:

```text
Verification
Audit
```

but do not implement fake Stage 5–6 data.

---

## 45. Contract List UI

Recommended columns on desktop, subject to actual API fields:

```text
Code
Title
Partner
Status
Effective Date
Expiry Date
Updated
Actions
```

On mobile web:

```text
Contract card
├── code
├── title
├── status
├── partner
├── important date
└── action menu
```

Do not overload mobile screens with desktop tables.

---

## 46. Contract Detail UI

Recommended header:

```text
Contract title
Contract code
Status badge
Primary actions
```

Overview section:

```text
Partner
Effective date
Expiry date
Created information
Extracted data if actually returned
```

Action visibility must be state-aware.

For non-DRAFT contracts, do not offer editing/deleting controls that backend rejects.

---

## 47. Phase W5 — Contract Versions

Implement:

```text
Version list
Version detail
Create version
Hash display
File reference display/open action when valid URL exists
```

Important:

- server chooses version number
- frontend shows version number after creation
- no client-side version-number input
- contract file metadata belongs to versions

---

## 48. Phase W6 — Appendices

Implement:

```text
Appendix list within contract
Create appendix
Appendix detail
Edit when permitted
Delete when permitted
```

Important:

```text
NO appendix version UI
NO appendix version route
NO appendix version type
```

---

## 49. Phase W7 — Signer Management

Implement on contract and appendix detail:

```text
Signer table/list
Add signer
Signer status
Registered/guest indication if backend exposes it
Invitation action
Remove action when permitted
Start signing action
```

Do not infer account linkage from email on the frontend.

The backend automatically links by normalized email.

---

## 50. Phase W8 — Registered Signer Flow

Implement:

```text
GET /signers/me
```

Create a page such as:

```text
/app/signing
```

It should show documents the current user is authorized to sign.

Signing action:

```text
POST /signers/:id/sign
```

Inspect actual signing DTO before implementing signature input.

Backend stores an external signature image URL.

Do not assume a base64 signature blob is accepted unless Swagger/backend DTO confirms it.

---

## 51. Phase W9 — Guest Signer Flow

Implement guest flow separately from app layout.

Recommended conceptual screens:

```text
Guest Invitation Landing
        ↓
Request OTP
        ↓
Verify OTP
        ↓
Signing Screen
        ↓
Success / Expired state
```

Guest pages should not show normal account navigation.

Guest token must be scoped and isolated.

---

## 52. Phase W10 — Hashing Utility

Implement a protected utility/component for:

```text
PDF
PNG
JPEG
<= 20 MiB
```

Use multipart `FormData`.

Show:

```text
filename
size
hash result
copy hash action
```

Never claim that hashing stored the file.

---

# PART VI — ADMIN

## 53. Admin User Management

Available Stage 2 admin APIs:

```text
GET   /users
GET   /users/:id
PATCH /users/:id/role
```

Implement:

```text
Admin User List
User Detail
Role Update USER <-> ADMIN
```

Guard at both route and UI level.

Backend remains authoritative.

Do not create signer role management here.

---

# PART VII — FUTURE BACKEND STAGES

## 54. Stage 5 Features — Do Not Implement Yet

Backend Stage 5 is pending:

```text
Hardhat/Solidity
Merkle service
Individual anchoring
Blockchain verification
```

Frontend may create only neutral extension points such as:

```text
features/blockchain/
```

but should not ship fake screens, fake transactions, fake hashes, or mock "verified" results as if they were real backend data.

When Stage 5 becomes available, expected integration areas will likely include:

```text
Anchor document
Verify contract version
Verify appendix
Show transaction state
Show Merkle proof/result
```

Wait for the actual Stage 5 API contract.

---

## 55. Stage 6 Features — Do Not Implement Yet

Pending backend areas:

```text
Fixed/adaptive batching
QR verification
AI extraction
Reminders
Notifications
Reports
Audit logs
Extended admin
```

Do not build production integrations for these until the backend APIs exist.

UI placeholders are allowed only if clearly labeled as unavailable and specifically requested by the product owner.

Default behavior: omit unavailable features from navigation.

---

# PART VIII — CODING RULES FOR CODEX

## 56. Before Implementing Any Frontend Feature

Codex must:

1. Inspect the existing frontend workspace.
2. Inspect the relevant backend controller and DTO.
3. Inspect Swagger/OpenAPI if available.
4. Reuse existing UI components.
5. Reuse existing query keys and API clients.
6. Follow current route/layout patterns.
7. Follow actual API response shapes.
8. Preserve backend authorization boundaries.
9. Avoid new dependencies if current stack can solve the requirement.
10. Run lint/typecheck/build after meaningful changes.

Do not code from guessed API contracts.

---

## 57. Backend Inspection Rule

If frontend and backend are in the same workspace, before adding an API integration inspect:

```text
backend/src/modules/<feature>/
```

Relevant files may include:

```text
*.controller.ts
dto/
types/
service response mappings
Swagger decorators
```

The frontend should never import NestJS backend source files directly.

Inspection is for contract understanding only.

---

## 58. API Adapter Rule

If backend naming differs from preferred frontend naming, normalize through API adapters/types.

Example:

```text
Backend DTO
   ↓
API adapter
   ↓
Frontend model
```

Do not scatter mapping logic across JSX.

---

## 59. Component Size Rule

Avoid giant page components.

A page should usually compose smaller pieces such as:

```text
ContractDetailPage
├── ContractHeader
├── ContractOverview
├── ContractVersionTab
├── AppendixTab
└── SignerTab
```

Extract a component when:

- it is reused
- it owns meaningful behavior
- it represents a clear UI concept
- extraction improves readability

Do not fragment trivial markup into dozens of tiny files.

---

## 60. Form Rule

For non-trivial forms use:

```text
React Hook Form
+
Zod
```

Keep:

```text
schema
default values
submit mapping
API mutation
```

separated enough to remain readable.

Use backend errors to supplement frontend validation.

---

## 61. Accessibility

At minimum:

- labels for form controls
- keyboard-accessible dialogs/menus
- visible focus states
- semantic buttons
- proper table headers
- alt text for meaningful images
- sufficient contrast
- errors associated with relevant fields

Prefer accessible shadcn primitives rather than building custom interaction components from scratch.

---

## 62. Testing Priorities

At minimum prepare for:

### Unit/component

```text
validation schemas
formatters
status mapping
critical form behavior
route guards
API error normalization
```

### Integration

```text
login
session refresh
partner CRUD
contract CRUD
draft-state UI
version creation
appendix CRUD
signer management
registered signing
guest OTP/signing
hashing
```

Use MSW only if test infrastructure genuinely needs API mocking.

Do not add a large testing stack before the core app builds.

---

## 63. Build Quality Gate

Before declaring a phase complete, run:

```text
format
lint
typecheck
build
tests
```

Fix:

- TypeScript errors
- React warnings
- broken imports
- obvious responsive issues
- invalid query invalidation
- unhandled loading/error states

Do not leave dead code or temporary debug logs.

---

## 64. Git/Change Discipline

For each implementation phase:

- keep changes scoped
- avoid unrelated backend edits
- do not reformat the whole repository unnecessarily
- do not rename backend APIs
- do not modify Prisma schema from a frontend task
- do not commit `.env.local`
- keep generated UI code maintainable

---

# PART IX — RECOMMENDED IMPLEMENTATION ORDER

## 65. Web Frontend Delivery Plan

Implement in this order:

```text
W1  Frontend foundation
 ↓
W2  Authentication + profile
 ↓
W3  Partners
 ↓
W4  Contracts
 ↓
W5  Contract versions
 ↓
W6  Appendices
 ↓
W7  Signer management
 ↓
W8  Registered signing
 ↓
W9  Guest OTP/signing
 ↓
W10 File hashing
 ↓
W11 Admin users
 ↓
W12 UX polish + responsive + tests
```

This order follows the backend Stage 1–4 domain dependencies.

---

## 66. Core End-to-End Web Flow

The first complete frontend flow should be:

```text
Register / Login
      ↓
Create Partner
      ↓
Create Contract
      ↓
Create Contract Version
      ↓
Add Signers
      ↓
Start Signing
      ↓
Registered or Guest Signing
      ↓
Contract becomes PARTIALLY_SIGNED / SIGNED
```

Also support:

```text
Contract
   ↓
Create Appendix
   ↓
Add Appendix Signers
   ↓
Start Appendix Signing
   ↓
Appendix SIGNED
```

And separately:

```text
Choose File
   ↓
POST /hashing/file
   ↓
Display canonical SHA-256 hash
```

---

# PART X — INITIAL CODEX TASK

## 67. First Task for Codex

When this file is first added to an empty/partial frontend workspace, Codex should begin with:

```text
1. Inspect the repository structure.
2. Locate the NestJS backend and confirm Stage 1–4 APIs.
3. Locate Swagger/OpenAPI and relevant DTOs.
4. Scaffold or normalize the React frontend using:
   - React
   - TypeScript
   - Vite
   - Tailwind CSS
   - shadcn/ui
   - React Router
   - TanStack Query
   - Axios
   - React Hook Form
   - Zod
5. Create the application architecture described in this guide.
6. Implement W1 only.
7. Run lint/typecheck/build.
8. Report:
   - files created
   - dependencies added
   - architecture decisions
   - commands run
   - remaining issues
9. Stop at the W1 review gate unless explicitly instructed to continue.
```

Do not immediately generate every screen in one pass.

---

## 68. Prompt Template for Continuing a Phase

Use a command like:

```text
Read AGENTS_FRONTEND_WEB.md and the current frontend code.

Implement Phase W2 — Authentication.

Before coding:
- inspect the actual NestJS auth/users controllers and DTOs
- inspect existing frontend patterns
- do not guess API payloads

After coding:
- run format/lint/typecheck/build/tests
- fix errors
- summarize files changed
- stop at the W2 review gate
```

Repeat with:

```text
W3 Partners
W4 Contracts
W5 Contract Versions
W6 Appendices
W7 Signers
W8 Registered Signing
W9 Guest Signing
W10 Hashing
W11 Admin
W12 Polish
```

---

# PART XI — NON-NEGOTIABLE DOMAIN RULES

## 69. Never Break These Rules

1. `SIGNER` is not a user account role.
2. Web/mobile clients never connect directly to PostgreSQL.
3. Web/mobile clients never call the blockchain directly.
4. Contract files belong to contract versions, not the main contract row.
5. Appendices do not have a version table.
6. Contract version numbers are allocated by the backend.
7. Contract code is immutable after creation.
8. Contract update/delete is restricted by backend state; DRAFT is the editable lifecycle state already enforced in Stage 3.
9. Signer authorization is based on exact signer records, not account role.
10. Guest signing uses a short-lived scoped guest token, not a normal user session.
11. OTP must never be logged or persisted client-side.
12. Hashing uses canonical lowercase `0x`-prefixed SHA-256.
13. `/hashing/file` hashes uploaded bytes but does not permanently store the file.
14. Do not fake unfinished blockchain/AI/QR/report/audit features.
15. Backend remains authoritative for validation, authorization, and state transitions.

---

## 70. Definition of Done for Stage 1–4 Web Frontend

The Stage 1–4 frontend can be considered functionally complete when a user can:

```text
Register
Login
Refresh session
Logout
View/update profile
Change password

Manage partners

Manage DRAFT contracts
View all owned contracts according to backend rules
Create/view contract versions
Manage appendices according to backend rules

Add/remove signers according to backend rules
Generate/renew guest invitations
Start contract/appendix signing

View registered signing assignments
Sign as registered signer

Complete guest OTP verification
Sign as guest with scoped token

Hash an allowed file

ADMIN:
View users
View user details
Change USER/ADMIN role
```

The UI must also correctly handle:

```text
loading
empty
error
permission denied
expired session
expired/invalid OTP
conflict
not found
responsive layouts
```

Stage 5+ features are explicitly outside this completion definition until their backend APIs are implemented.

---

## 71. Final Principle

Build the web frontend around the real backend that exists today.

Prefer:

```text
correct API integration
clear architecture
reusable components
predictable state
good error handling
responsive UI
```

over:

```text
large amounts of generated UI
fake data
premature abstractions
unfinished feature simulations
visual complexity
```

The frontend should make Backend Stage 1–4 usable end-to-end first, then extend cleanly when Stage 5 and Stage 6 become available.
