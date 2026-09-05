# Frontend Development Progress

File này là bản ghi ngữ cảnh cô đọng để tiếp tục triển khai mà không cần đọc lại toàn bộ lịch sử hội thoại.

## Cách tiếp tục công việc

Trước mỗi phase:

1. Đọc file này.
2. Đọc phần phase tương ứng và các domain rule trong `AGENTS_FRONTEND_WEB.md`.
3. Kiểm tra controller, DTO, service response mapping và Swagger hiện tại của backend cho đúng feature sắp làm.
4. Không suy đoán API contract và không sửa backend từ frontend task.
5. Sau khi triển khai, chạy `format`, `lint`, `typecheck`, `test`, `build` và cập nhật file này.

## Trạng thái phase

| Phase | Phạm vi                    | Trạng thái      |
| ----- | -------------------------- | --------------- |
| W1    | Frontend foundation        | Hoàn tất        |
| W2    | Authentication + profile   | Hoàn tất        |
| W3    | Partners                   | Hoàn tất        |
| W4    | Contracts                  | Hoàn tất        |
| W5    | Contract versions          | Hoàn tất        |
| W6    | Appendices                 | Tiếp theo       |
| W7    | Signer management          | Chưa triển khai |
| W8    | Registered signing         | Chưa triển khai |
| W9    | Guest signing              | Chưa triển khai |
| W10   | File hashing               | Chưa triển khai |
| W11   | Admin users                | Chưa triển khai |
| W12   | UX polish + extended tests | Chưa triển khai |

Review gate hiện tại: **W5 đã hoàn tất; chưa bắt đầu W6**.

## Backend source of truth

- Backend: `../KLTN_25_Backend`
- API base prefix: `/api/v1`
- Local API URL: `http://localhost:3000/api/v1`
- Swagger UI: `http://localhost:3000/api/v1/docs`
- OpenAPI JSON: `http://localhost:3000/api/v1/docs-json`
- Global error envelope:

```ts
interface BackendError {
  statusCode: number;
  error: string;
  message: string | string[];
  code?: string;
  path: string;
  timestamp: string;
}
```

Backend đã hoàn tất Stage 1–4. Không triển khai giả blockchain, Merkle, QR, AI, notification, report hoặc audit UI trước khi API tương ứng tồn tại.

## Quy tắc domain không được vi phạm

- Account role chỉ có `USER | ADMIN`; `SIGNER` không phải account role.
- Backend luôn là nguồn xác thực cuối cùng cho validation, authorization và state transition.
- Frontend không kết nối trực tiếp PostgreSQL hoặc blockchain.
- Contract file thuộc contract version; version number do backend cấp.
- Appendix không có version table.
- Contract code immutable sau khi tạo.
- Chỉ contract `DRAFT` được update/delete theo backend hiện tại.
- Guest signing token tách biệt normal account token; không lưu OTP.
- `/hashing/file` chỉ hash bytes, không lưu file vĩnh viễn.

## Kiến trúc frontend hiện tại

```text
src/
├── app/                 providers, query client, router, lazy route components
├── components/
│   ├── common/          error/loading/empty/form/pagination/search/page header
│   ├── layout/          app shell, auth shell, brand
│   └── ui/              shadcn-compatible primitives
├── features/
│   ├── auth/            API, context, guards, forms, schemas, types
│   ├── users/           profile API/form/schema
│   ├── partners/        API, query keys, CRUD UI, schemas, adapters, types
│   └── contracts/       contract/version API, query keys, workspace UI, schemas
├── lib/
│   ├── api/             Axios client, normalized errors, token storage
│   └── formatters/
├── pages/               route-level composition
├── styles/
└── types/               cross-feature response types
```

Dependency direction:

```text
Page → feature component/hook → feature API → central Axios client → NestJS API
```

TanStack Query quản lý server state; React Hook Form quản lý form state; UI component không gọi API trực tiếp.

## Routes hiện có

```text
/login                              public-only
/register                           public-only
/app/dashboard                      protected
/app/profile                        protected
/app/partners                       protected
/app/partners/new                   protected
/app/partners/:partnerId            protected
/app/partners/:partnerId/edit       protected
/app/contracts                      protected
/app/contracts/new                  protected
/app/contracts/:contractId          protected, overview workspace
/app/contracts/:contractId/edit     protected, DRAFT only
/app/contracts/:contractId/versions protected
/app/contracts/:contractId/versions/new
/app/contracts/:contractId/versions/:versionId
```

`PublicOnlyRoute`, `ProtectedRoute` và `AdminRoute` đã tồn tại. `AdminRoute` chưa được gắn vào screen vì admin UI thuộc W11.

Các page/layout được lazy-load qua `src/app/route-components.tsx` để giữ bundle chính dưới ngưỡng cảnh báo.

## W1 — Foundation đã hoàn tất

- React + TypeScript + Vite.
- Tailwind CSS và cấu hình shadcn/ui.
- React Router, TanStack Query, Axios.
- React Hook Form, Zod, Sonner, Lucide.
- AppProviders, QueryClient, Router, AppLayout, AuthLayout.
- ErrorBoundary, NotFound, loading/error primitives.
- `.env.local` chứa duy nhất public API URL và đã được `.gitignore` bỏ qua.

## W2 — Authentication + Profile đã hoàn tất

API đã tích hợp:

```text
POST  /auth/register
POST  /auth/login
POST  /auth/refresh
POST  /auth/logout
POST  /auth/logout-all
POST  /auth/change-password
GET   /users/me
PATCH /users/me
```

Quyết định chính:

- Auth response trả access token, refresh token, expiry và `user` trong JSON.
- Token handling tập trung trong `src/lib/api`; không log token/password.
- Refresh dùng single-flight promise, rotate token, retry request một lần và phát session-expired event khi thất bại.
- Session bootstrap gọi `/users/me`; lỗi mạng giữ trạng thái retry thay vì giả định user đã logout.
- Đổi mật khẩu và logout-all thành công sẽ xoá local session và yêu cầu login lại.
- Login redirect an toàn về protected route trước đó.
- Error code đã map gồm `INVALID_CREDENTIALS`, `EMAIL_ALREADY_EXISTS`, `CURRENT_PASSWORD_INVALID`, `PASSWORD_UNCHANGED`, `REFRESH_TOKEN_INVALID`, `ACCESS_TOKEN_INVALID`, `SESSION_INVALID`, `AUTHENTICATION_REQUIRED`, `NO_PROFILE_CHANGES`.

Backend caveat cần nhớ: Swagger mô tả `UpdateProfileDto.phone` nullable nhưng implementation hiện tại không nhận `null` và service gọi `.trim()`. Frontend vì vậy không cho xoá phone đã lưu; cần kiểm tra lại backend contract trước khi thay đổi hành vi này.

## W3 — Partners đã hoàn tất

API đã tích hợp:

```text
POST   /partners
GET    /partners
GET    /partners/:id
PATCH  /partners/:id
DELETE /partners/:id
```

Response list thực tế:

```ts
interface PaginatedPartnersResponse {
  data: Partner[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
```

Quyết định chính:

- Backend tự owner-scope mọi partner operation.
- Search chỉ theo name/email, tối đa 255 ký tự, debounce 350 ms và lưu trong URL params.
- Page size hiện tại là 20; page lưu trong URL.
- Dùng dedicated pages nhất quán cho create/detail/edit.
- Desktop dùng table; mobile dùng cards.
- Create bỏ qua optional field rỗng; update map optional field bị xoá thành `null` đúng DTO.
- Xoá partner có confirmation dialog. Contract liên kết vẫn tồn tại và `partnerId` chuyển thành null theo backend.
- Error code đã map gồm `PARTNER_NOT_FOUND`, `PARTNER_EMAIL_ALREADY_EXISTS`, `NO_PARTNER_CHANGES`.
- Query keys: `all`, `lists`, `list(params)`, `details`, `detail(id)`; mutation chỉ invalidate cache liên quan.

## W4 — Contracts đã hoàn tất

API đã tích hợp:

```text
POST   /contracts
GET    /contracts
GET    /contracts/:id
PATCH  /contracts/:id
DELETE /contracts/:id
```

Contract list response thực tế:

```ts
interface PaginatedContractsResponse {
  data: Contract[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
```

Quyết định chính:

- Contract list có search code/title, filter status/partner và pagination lưu trong URL.
- Status enum đúng backend: `DRAFT`, `PENDING_SIGNATURE`, `PARTIALLY_SIGNED`, `SIGNED`, `ACTIVE`, `EXPIRED`, `CANCELLED`, `ARCHIVED`.
- Desktop dùng table, mobile/tablet dùng cards; thao tác edit/delete chỉ hiện cho `DRAFT`.
- Detail là workspace chính. Hiện chỉ có tab Tổng quan và Phiên bản; Appendices/Signers chưa xuất hiện vì thuộc W6/W7.
- Contract code được uppercase khi create và readonly khi edit.
- Date input giữ semantics `YYYY-MM-DD`, không round-trip qua local timezone.
- Optional fields bị xoá khi update được map thành `null`; create bỏ qua field rỗng.
- Partner selector/filter dùng tối đa 100 đối tác do backend pagination cho phép `limit <= 100` và chưa có endpoint options riêng.
- Error code đã map: `CONTRACT_NOT_FOUND`, `CONTRACT_CODE_ALREADY_EXISTS`, `CONTRACT_NOT_EDITABLE`, `CONTRACT_DATE_RANGE_INVALID`, `NO_CONTRACT_CHANGES`, `PARTNER_NOT_FOUND`.
- Query keys tách list/detail và chỉ invalidate cache liên quan.

## W5 — Contract Versions đã hoàn tất

API đã tích hợp:

```text
POST /contracts/:id/versions
GET  /contracts/:id/versions
GET  /contracts/:id/versions/:versionId
```

Quyết định chính:

- Có version list responsive, version detail, create version và external file open action.
- Create form chỉ gửi `fileUrl`, canonical `fileHash` và optional `changeNote`; tuyệt đối không có version-number input.
- Backend tự cấp `versionNumber`; list được backend trả theo version giảm dần.
- Create version chỉ xuất hiện cho contract `DRAFT`; direct route cũng kiểm tra state từ backend.
- File hash được kiểm tra UX theo dạng lowercase `0x` + 64 hex; backend vẫn authoritative.
- File URL chỉ là tham chiếu `http/https` tới storage bên ngoài. Frontend không giả lập upload; UI nói rõ hashing W10 không lưu file.
- Sau create, invalidate version list, contract detail count và contract lists.
- Error code bổ sung: `CONTRACT_VERSION_ALREADY_EXISTS`, `CONTRACT_VERSION_NOT_FOUND`.

## Quality snapshot

Lần kiểm tra gần nhất sau W5:

```text
npm run format      passed
npm run lint        passed
npm run typecheck   passed
npm test            7 files, 19 tests passed
npm run build       passed, no bundle-size warning
npm audit           0 vulnerabilities
```

Live read-only checks đã xác nhận Swagger hoạt động và protected endpoints trả `401 AUTHENTICATION_REQUIRED` khi thiếu token. Không tạo dữ liệu test trong backend.

## Điểm bắt đầu cho W6

Mục tiêu W6 theo guide:

- Appendix list trong contract workspace.
- Create appendix.
- Appendix detail.
- Edit/delete chỉ khi backend status cho phép.
- Thêm tab Phụ lục vào contract workspace.
- Không tạo appendix version UI/type/route.

Trước khi code W6 phải đọc lại ít nhất:

```text
../KLTN_25_Backend/src/modules/appendices/contract-appendices.controller.ts
../KLTN_25_Backend/src/modules/appendices/appendices.controller.ts
../KLTN_25_Backend/src/modules/appendices/appendices.service.ts
../KLTN_25_Backend/src/modules/appendices/dto/create-appendix.dto.ts
../KLTN_25_Backend/src/modules/appendices/dto/update-appendix.dto.ts
../KLTN_25_Backend/src/modules/appendices/dto/list-appendices-query.dto.ts
../KLTN_25_Backend/src/modules/appendices/dto/appendix-response.dto.ts
```

Đồng thời kiểm tra Swagger live vì backend là source of truth. Appendices không có version table; tuyệt đối không triển khai appendix version.
