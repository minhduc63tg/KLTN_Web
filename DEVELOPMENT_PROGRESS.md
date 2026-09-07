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

| Phase | Phạm vi                    | Trạng thái |
| ----- | -------------------------- | ---------- |
| W1    | Frontend foundation        | Hoàn tất   |
| W2    | Authentication + profile   | Hoàn tất   |
| W3    | Partners                   | Hoàn tất   |
| W4    | Contracts                  | Hoàn tất   |
| W5    | Contract versions          | Hoàn tất   |
| W6    | Appendices                 | Hoàn tất   |
| W7    | Signer management          | Hoàn tất   |
| W8    | Registered signing         | Hoàn tất   |
| W9    | Guest signing              | Hoàn tất   |
| W10   | File hashing               | Hoàn tất   |
| W11   | Admin users                | Hoàn tất   |
| W12   | UX polish + extended tests | Hoàn tất   |

Review gate hiện tại: **W12 đã hoàn tất; toàn bộ frontend Stage 1–4 đang ở review gate cuối**.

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
│   ├── admin-users/     admin-only list/detail/account-role management
│   ├── users/           profile API/form/schema
│   ├── partners/        API, query keys, CRUD UI, schemas, adapters, types
│   ├── contracts/       contract/version API, query keys, workspace UI, schemas
│   ├── appendices/      API, query keys, CRUD UI, schemas, adapters, types
│   ├── guest-signing/   isolated guest API, OTP/signing forms, session storage
│   ├── hashing/         protected multipart hashing form/result/schema
│   └── signers/         management + registered signing API/UI/schema
├── lib/
│   ├── api/             Axios client, normalized errors, token storage
│   ├── formatters/
│   └── url-search-params.ts shared list URL parsing/updating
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
/app/contracts/:contractId/appendices
/app/contracts/:contractId/appendices/new
/app/contracts/:contractId/appendices/:appendixId
/app/contracts/:contractId/appendices/:appendixId/edit
/app/contracts/:contractId/signers
/app/signing                        protected, registered signing queue
/app/hashing                        protected, transient file hashing utility
/app/admin/users                    protected, ADMIN only
/app/admin/users/:userId            protected, ADMIN only
/guest-signing                      public, isolated guest OTP/signing flow
```

`PublicOnlyRoute`, `ProtectedRoute` và `AdminRoute` đều đã được gắn vào route tree. Toàn bộ `/app/admin/*` nằm sau cả authenticated guard và account-role guard.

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
- Detail là workspace chính; các tab được thêm theo phase. Hiện workspace có Tổng quan, Phiên bản, Phụ lục và Người ký.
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

## W6 — Appendices đã hoàn tất

API đã tích hợp:

```text
POST   /contracts/:contractId/appendices
GET    /contracts/:contractId/appendices
GET    /appendices/:id
PATCH  /appendices/:id
DELETE /appendices/:id
```

Appendix list response thực tế:

```ts
interface PaginatedAppendicesResponse {
  data: Appendix[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}
```

Quyết định chính:

- Thêm tab Phụ lục vào contract workspace và liên kết appendix count từ Overview.
- Appendix list có search code/title, status filter và pagination lưu trong URL.
- Status enum đúng backend: `DRAFT`, `PENDING_SIGNATURE`, `SIGNED`, `ACTIVE`, `EXPIRED`, `CANCELLED`, `ARCHIVED`.
- Desktop dùng table; mobile/tablet dùng cards; có create/detail/edit/delete và external file open action.
- Create chỉ cho contract `DRAFT`; edit/delete chỉ khi cả contract và appendix đều `DRAFT`. Direct routes cũng kiểm tra authoritative state.
- Appendix code được uppercase và có thể đổi khi còn editable, đúng DTO hiện tại.
- `fileUrl` và canonical `fileHash` nằm trực tiếp trên appendix. Không có appendix version type, API, route hoặc history UI.
- Optional `effectiveDate` được bỏ qua khi create và map thành `null` khi bị xoá lúc update; date giữ semantics `YYYY-MM-DD`.
- Route appendix detail/edit xác nhận `appendix.contractId` khớp contract trong URL trước khi render.
- Create/delete invalidate appendix lists, contract detail count và contract lists; update chỉ invalidate appendix list/detail liên quan.
- Error code đã map: `APPENDIX_NOT_FOUND`, `APPENDIX_CODE_ALREADY_EXISTS`, `APPENDIX_NOT_EDITABLE`, `NO_APPENDIX_CHANGES`, cùng contract ownership/state errors.

## W7 — Signer Management đã hoàn tất

API đã tích hợp:

```text
POST   /contracts/:contractId/signers
GET    /contracts/:contractId/signers
POST   /appendices/:appendixId/signers
GET    /appendices/:appendixId/signers
POST   /contracts/:contractId/signing/start
POST   /appendices/:appendixId/signing/start
POST   /signers/:id/invitation
DELETE /signers/:id
```

Quyết định chính:

- Thêm tab Người ký vào contract workspace; appendix signer manager nằm trực tiếp trong appendix detail.
- Signer form chỉ gửi `fullName`, normalized `email` và optional `signerRole` đúng DTO.
- Loại “Tài khoản/Khách” dựa trực tiếp vào `userId` nullable trong backend response; frontend không tự dò hoặc suy luận account linkage từ email.
- Status enum đúng backend: `PENDING`, `OTP_VERIFIED`, `SIGNED`, `DECLINED`, `EXPIRED`.
- Contract signer add/remove chỉ khi contract `DRAFT`; appendix signer add/remove chỉ phụ thuộc appendix `DRAFT`, đúng service hiện tại.
- Remove chỉ hiện cho signer `PENDING`; backend vẫn authoritative cho mọi state transition.
- Contract start signing cần contract `DRAFT`, ít nhất một version và một signer. Appendix start signing cần appendix `DRAFT` và ít nhất một signer.
- Start signing dùng confirmation dialog, không optimistic-update status; refetch document/list state từ backend sau thành công.
- Guest invitation token từ create/renew chỉ giữ trong React dialog state, không log, không lưu storage và bị xoá khi đóng.
- API chỉ trả raw invitation token, không trả public link; frontend không tự phát minh guest-signing URL trước W9.
- Renew invitation có confirmation vì token/OTP challenge trước đó bị thay thế; registered signer không có invitation action.
- Luồng quản lý W7 không gọi API ký trực tiếp; trang `/app/signing` của W8 đảm nhiệm phần này.
- Error mapping gồm signer not found/duplicate/not removable/invitation errors, missing version/signer prerequisites và concurrent signing-state error.

## W8 — Registered Signing đã hoàn tất

API đã tích hợp:

```text
GET  /signers/me
POST /signers/:id/sign
```

Request ký đúng backend DTO:

```ts
interface SignDocumentPayload {
  signatureImageUrl: string; // external http/https URL, tối đa 2048 ký tự
}
```

Quyết định chính:

- Thêm protected route `/app/signing` và mục “Cần ký” trong app navigation.
- Queue render nguyên danh sách `SignerResponseDto[]` do backend owner-scope theo `current user.id`; frontend không lọc theo account role và không suy luận quyền ký từ email.
- `SignerResponseDto` chỉ có `contractId`, nullable `appendixId` và thông tin signer; không có title/code/file URL của tài liệu. UI vì vậy chỉ hiển thị định danh được trả về, không gọi owner-only contract/appendix detail để enrich và không dựng metadata giả.
- Tài liệu được phân loại là appendix khi `appendixId` khác null, ngược lại là contract. Với appendix vẫn hiển thị parent `contractId` từ cùng response.
- Nút ký chỉ xuất hiện cho signer liên kết account (`userId` khác null) và status `PENDING`; backend vẫn kiểm tra exact signer ownership và document state khi submit.
- Form dùng React Hook Form + Zod, chỉ nhận external `signatureImageUrl` qua http/https, không có base64 canvas hoặc upload giả.
- Dialog mô tả rõ hành động ký không thể lặp lại; không optimistic-update trước response. Sau thành công thay row bằng response backend rồi invalidate queue, document signer list và detail/list cache liên quan.
- Contract phải ở `PENDING_SIGNATURE | PARTIALLY_SIGNED`; appendix phải ở `PENDING_SIGNATURE`. UI map các lỗi `SIGNER_NOT_AUTHORIZED`, `SIGNER_AUTHORIZATION_REQUIRED`, `SIGNER_ALREADY_SIGNED`, `CONTRACT_SIGNING_NOT_OPEN`, `APPENDIX_SIGNING_NOT_OPEN`, `SIGNING_STATE_CHANGED`.
- Có responsive desktop table/mobile cards, summary tổng/chờ/đã ký, loading, load error, empty state và external action xem ảnh chữ ký đã lưu.
- W8 không triển khai guest invitation landing, OTP hoặc scoped guest token; toàn bộ guest flow thuộc W9.

## W9 — Guest OTP / Signing đã hoàn tất

API đã tích hợp:

```text
POST /guest-signing/otp/request
POST /guest-signing/otp/verify
POST /guest-signing/signers/:id/sign
```

Contract chính đã xác nhận từ source và Swagger:

```ts
interface RequestGuestOtpPayload {
  invitationToken: string; // 32..256
}

interface VerifyGuestOtpPayload extends RequestGuestOtpPayload {
  otp: string; // đúng 6 chữ số
}

interface GuestSigningAuthorization {
  guestSigningToken: string;
  expiresAt: string;
  signerId: string;
  contractId: string;
  appendixId: string | null;
}

interface GuestSignDocumentPayload {
  signatureImageUrl: string; // external http/https URL, tối đa 2048
  guestSigningToken: string; // body field, không phải Authorization header
}
```

Quyết định chính:

- Thêm public route `/guest-signing` ngoài `AppLayout`, `ProtectedRoute` và `PublicOnlyRoute`; guest flow không hiển thị normal account navigation.
- Flow theo state rõ ràng: invitation → request OTP → verify OTP → scoped signing → success. Có resend OTP, đổi lời mời, expiration display và confirmation trước khi xoá phiên đã xác minh.
- Thêm `unauthenticatedApiClient` không gắn normal bearer token và không chạy refresh-token interceptor. Guest API hoàn toàn tách khỏi normal account session.
- Invitation link được frontend tạo dạng `/guest-signing#invitation=...`; fragment không được gửi tới web server và được xoá khỏi thanh địa chỉ ngay khi page đọc xong.
- Invitation token và OTP chỉ nằm trong React/form state, không log, không ghi local/session storage. Development OTP chỉ render khi backend trả optional `developmentOtp`.
- Sau verify, chỉ `GuestSigningAuthorization` scoped được lưu tạm trong `sessionStorage` của tab để chịu được refresh; storage validation xoá record malformed/expired. Token được xoá khi ký thành công hoặc người dùng chủ động huỷ phiên.
- Owner invitation dialog giờ cung cấp shareable guest URL thay cho placeholder W7; link/token vẫn chỉ tồn tại trong dialog state cho tới khi đóng.
- Signature URL tái sử dụng schema W8. Guest signing gửi token trong request body đúng `GuestSignDocumentDto`, không tạo normal user session và không dùng account role.
- Verify response chỉ có signer/document IDs, không có tên/nội dung/file tài liệu. Signing UI cảnh báo người ký phải đối chiếu tài liệu từ người gửi, không gọi owner-only endpoints và không dựng metadata giả.
- Error mapping bao phủ invitation invalid/expired/not-pending, OTP invalid/expired/attempts/resend/already-used/delivery, guest-token invalid/scope invalid và document/signing state conflicts.
- Runtime caveat backend hiện tại: khi chưa có notification provider và `OTP_EXPOSE_IN_RESPONSE=false`, request OTP chủ động trả `503 OTP_DELIVERY_NOT_CONFIGURED`. Chỉ local non-production được phép bật development OTP; frontend không giả lập gửi mã.

## W10 — File Hashing đã hoàn tất

API đã tích hợp:

```text
POST /hashing/file
Content-Type: multipart/form-data
field name: file
response status: 201
```

Response đúng Swagger:

```ts
interface FileHashResult {
  fileName: string;
  mimeType: string;
  size: number;
  fileHash: string;
}
```

Quyết định chính:

- Thêm protected route `/app/hashing` và navigation “Tính hash”.
- Form dùng React Hook Form + Zod; kiểm tra UX file không rỗng, PDF/PNG/JPEG và tối đa 20 MiB. File input có `accept` tương ứng và khoá trong lúc upload.
- Frontend validation chỉ dựa trên MIME/extension metadata để phản hồi sớm. Backend vẫn authoritative và kiểm tra magic bytes thật: `%PDF-`, PNG signature hoặc JPEG SOI.
- API adapter tạo `FormData` với đúng field `file`; không tự đặt `Content-Type`, để browser/Axios sinh multipart boundary.
- Hashing là transient mutation, không dùng TanStack Query cache, không lưu lịch sử/file/result vào browser storage. Chọn file mới sẽ xoá result cũ.
- Result hiển thị nguyên `fileName`, `mimeType`, `size` và canonical `fileHash` backend trả về; có định dạng size binary và copy hash action.
- UI nói rõ endpoint chỉ đọc bytes trong memory để tính hash, không lưu file, không tạo contract version và không thay thế external file storage.
- Error mapping có `DOCUMENT_FILE_TYPE_UNSUPPORTED`, HTTP 413 và fallback chuẩn hoá. Không tự tính hash phía client hoặc giả kết quả khi API lỗi.

## W11 — Admin Users đã hoàn tất

API đã tích hợp:

```text
GET   /users
GET   /users/:id
PATCH /users/:id/role
```

List contract đã xác nhận từ source và Swagger:

```ts
interface PaginatedUsersResponse {
  data: UserResponse[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

interface UserResponse {
  id: string;
  email: string;
  phone: string | null;
  fullName: string;
  role: 'USER' | 'ADMIN';
  createdAt: string;
  updatedAt: string;
}
```

Quyết định chính:

- Thêm admin-only routes `/app/admin/users` và `/app/admin/users/:userId`; cả route tree dùng `AdminRoute`, trong khi backend `JwtAuthGuard + RolesGuard` vẫn authoritative.
- Navigation “Người dùng” chỉ render khi session user có role `ADMIN`, trên cả desktop và mobile. Ẩn navigation không được dùng thay cho authorization.
- List dùng page mặc định 1, limit 20, sort `createdAt desc` từ backend; search case-insensitive theo email/họ tên, tối đa 255 ký tự, debounce 350 ms và lưu trong URL.
- Desktop dùng table, mobile dùng cards; detail chỉ render các field công khai trong `UserResponseDto`, không hiển thị password/session/token.
- Account role chỉ có `USER | ADMIN`. Không tạo role `SIGNER`, role filter hoặc CRUD user vì backend không cung cấp contract đó.
- Đổi role là explicit toggle `USER ↔ ADMIN` trong confirmation dialog. Response backend cập nhật detail cache; mọi admin user list được invalidate sau thành công, không optimistic-update.
- Tài khoản đang đăng nhập không hiển thị action tự đổi role và có giải thích rule; backend vẫn bắt `SELF_ROLE_CHANGE_FORBIDDEN` nếu request cạnh tranh hoặc bị gọi ngoài UI.
- Backend hiện cho phép đổi role của admin khác và cho phép gửi lại cùng role; frontend chỉ cung cấp toggle nên luôn gửi role khác hiện tại.
- Error mapping gồm `USER_NOT_FOUND`, `SELF_ROLE_CHANGE_FORBIDDEN`, `INSUFFICIENT_ROLE` và network fallback chuẩn hoá.

## W12 — UX Polish + Responsive + Extended Tests đã hoàn tất

W12 không thêm API hoặc domain mới. Phạm vi là hardening và kiểm tra lại các flow W1–W11.

Quyết định và cải tiến chính:

- Tách pure route-access decisions cho `PublicOnlyRoute`, `ProtectedRoute` và `AdminRoute`, có test đủ loading/error/unauthenticated/USER/ADMIN. Public-only route giờ giữ recoverable session error và cho retry thay vì vô tình render login form.
- Harden account token storage: từ chối token rỗng hoặc expiry timestamp malformed, xoá refresh token hết hạn và không ném lỗi lần hai khi browser storage bị chặn. Guest token vẫn dùng module/session storage tách biệt như W9.
- Chuẩn hoá URL list helpers cho positive page, đổi page và đổi filter. Partner, contract, appendix và admin-user list cùng reset page khi filter đổi, giữ filter khi phân trang và có unit tests cho invalid URL input.
- `FormField` tự gắn `aria-describedby`/`aria-invalid` vào control và error có live alert semantics; có component-level markup tests. Các form vẫn giữ Zod/RHF và backend validation authoritative.
- Thêm skip link cho authenticated app, auth pages và guest signing; main targets có thể nhận keyboard focus. Global focus ring được giữ nguyên và animation/transition tôn trọng `prefers-reduced-motion`.
- `PageHeader` actions wrap/full-width tốt hơn trên mobile. Sidebar navigation có viewport scroll, nút đóng mobile drawer có vùng bấm lớn hơn và confirmation dialog có max-height/scroll trên màn hình thấp.
- Pagination dùng semantic `nav`, accessible labels và live page/total announcement. Clear-search action áp dụng ngay thay vì chờ debounce timer.
- Thêm reusable inline operation error cho delete partner/contract/appendix, remove signer, start signing, renew guest invitation, logout-all và admin role update. Dialog giữ mở khi backend từ chối; success vẫn dùng toast và query invalidation cũ.
- Logout-all confirmation giờ chặn default close trong lúc async mutation, disable duplicate submit và chỉ rời dialog/session sau response thành công.
- Extended tests bao phủ API error normalization, safe public messages, token storage, route access, URL params và form accessibility. Không thêm testing framework lớn hoặc mock API khi pure/component coverage hiện tại đủ cho scope W12.
- Swagger/backend guest OTP được kiểm tra lại khi rà UX resend: `OtpChallengeResponseDto` không cung cấp cooldown duration hoặc `resendAvailableAt`; frontend không đoán countdown và tiếp tục hiển thị exact backend error `OTP_RESEND_TOO_SOON`.

## Quality snapshot

Lần kiểm tra gần nhất sau W12:

```text
npm run format      passed
npm run format:check passed
npm run lint        passed
npm run typecheck   passed
npm test            26 files, 90 tests passed
npm run build       passed, no bundle-size warning
npm audit           0 vulnerabilities
```

Không có API integration mới trong W12. Live/source read-only check chỉ xác nhận lại guest OTP response không có cooldown metadata; không tạo dữ liệu test và không sửa backend.

## Trạng thái sau W12

Frontend đã hoàn tất delivery plan W1–W12 cho backend Stage 1–4. Trước thay đổi tiếp theo:

- Review thủ công các end-to-end flow với backend/local test accounts ở mobile, tablet và desktop viewport.
- Chỉ bắt đầu Stage 5–6 sau khi backend controller/DTO/Swagger tương ứng tồn tại.
- Nếu backend contract thay đổi, cập nhật file này cùng types/adapters/tests liên quan.
- Tiếp tục giữ backend authoritative và guest/account authentication tách biệt.

Nguồn cần đọc lại cho lần mở rộng kế tiếp:

```text
AGENTS_FRONTEND_WEB.md
DEVELOPMENT_PROGRESS.md
../KLTN_25_Backend/DEVELOPMENT_PROGRESS.md
src/app/router.tsx
src/lib/api/*
```

Không tự mở rộng sang audit/report/notification, blockchain, Merkle, QR hoặc AI khi backend chưa có API tương ứng.

## UI/UX modernization — U1 đã triển khai

Kế hoạch chi tiết nằm tại `UI_UX_UPGRADE_PLAN.md`. U1 tập trung vào design foundations và một số màn hình đại diện, không thêm API/domain mới.

Thay đổi chính:

- Bổ sung semantic color tokens cho surface, sidebar, success, warning và info; tinh chỉnh primary, neutral, radius và typography nền.
- Chuẩn hoá button, badge, card, input, textarea, select, table, alert, dialog, sheet và skeleton.
- Nâng cấp PageHeader, FormField, SearchInput, Pagination, EmptyState, ErrorState và PageSkeleton.
- App shell có sidebar enterprise đậm, active state rõ hơn, user summary và content spacing mới; nested route hiện giữ đúng active navigation.
- Auth layout chuyển từ nội dung mô tả kỹ thuật sang value proposition và benefit của sản phẩm.
- Dashboard bỏ placeholder “Authentication đã sẵn sàng”, thay bằng hero, quick actions, workspace links, hashing và profile entry point. Dashboard metrics/data widgets thật vẫn thuộc U3.
- Contract list là data-view đại diện: filter surface, refresh feedback, table hierarchy, mobile card và primary/secondary actions rõ hơn.
- Contract/appendix/signer status dùng semantic tokens thống nhất thay vì màu Tailwind hard-code riêng lẻ.
- Không thay đổi API client, query invalidation, authorization hoặc business state rules.

U0 live baseline caveat:

- Source/code audit đã hoàn tất.
- Backend không lắng nghe trên cổng `3000` trong phiên U1, vì vậy live E2E/visual baseline với dữ liệu thật chưa được chạy. Việc này cần thực hiện trước hoặc trong review U2.

Quality snapshot sau U1:

```text
npm run format       passed
npm run format:check passed
npm run lint         passed
npm run typecheck    passed
npm test             26 files, 90 tests passed
npm run build        passed, no bundle-size warning
```

Review gate hiện tại: **U1 đã hoàn tất về code và automated checks; chờ manual visual review trước U2**.

## UI/UX modernization — U2 đã triển khai

U2 nâng cấp application shell và navigation, không thay đổi route guard hoặc API contract.

Thay đổi chính:

- Tách navigation thành component riêng và phân nhóm `Công việc`, `Công cụ`, `Quản trị`.
- `Hồ sơ` được chuyển khỏi navigation chính sang user menu và profile shortcut cuối sidebar.
- Nhóm quản trị và shortcut quản trị chỉ xuất hiện cho tài khoản `ADMIN`.
- Nested contract/partner/admin routes giữ đúng active section trong sidebar.
- Thêm breadcrumb theo route cho toàn bộ route app hiện tại, bao gồm contract version, appendix và các trang edit/detail động.
- Mobile topbar dùng context title gọn; desktop topbar dùng breadcrumb đầy đủ.
- Thêm accessible user dropdown với thông tin tài khoản, link hồ sơ, admin shortcut và logout.
- User dropdown dùng `@radix-ui/react-dropdown-menu` để có keyboard navigation, focus management và dismiss behavior nhất quán với các Radix primitive hiện có.
- Thêm unit/markup tests cho route breadcrumb mapping, navigation groups, admin visibility và nested active state.

Dependency thêm trong U2:

```text
@radix-ui/react-dropdown-menu
```

Quality snapshot sau U2:

```text
npm run format    passed
npm run lint      passed
npm run typecheck passed
npm test          28 files, 96 tests passed
npm run build     passed, no bundle-size warning
npm audit         0 vulnerabilities
```

Review gate hiện tại: **U2 đã hoàn tất về code và automated checks; chờ review trước U3 Dashboard**.

## UI/UX modernization — U3 đã triển khai

U3 biến dashboard thành điểm bắt đầu công việc dùng dữ liệu thật từ các API Stage 1–4 hiện có.

Backend contract đã kiểm tra lại:

- `GET /contracts` nhận `page >= 1`, `1 <= limit <= 100`, trả pagination total chính xác và sắp theo `createdAt desc`.
- `GET /partners` có cùng pagination range và total chính xác.
- `GET /signers/me` trả toàn bộ signer rows của tài khoản theo `createdAt desc`; quyền ký vẫn dựa trên exact signer record.

Thay đổi chính:

- Dashboard lấy tổng số hợp đồng qua `GET /contracts?page=1&limit=5` và tái sử dụng 5 record trả về cho danh sách hợp đồng được tạo gần nhất.
- Tổng đối tác dùng request tối thiểu `GET /partners?page=1&limit=1`; không tải 100 record chỉ để đếm.
- Số việc chờ ký được tính từ `GET /signers/me` bằng cùng helper `canSignAsRegistered` với trang ký.
- Hero ưu tiên CTA “Xem tài liệu cần ký” khi có pending assignment; nếu không có thì hướng tới tạo hợp đồng mới.
- Ba stat widgets có loading, error, retry độc lập; lỗi một API không làm trắng hoặc khoá toàn dashboard.
- Hợp đồng gần đây có skeleton theo layout, empty state, partial error state và link tới đúng contract workspace.
- Quick actions gồm tạo hợp đồng, thêm đối tác, tính hash; admin có thêm shortcut quản lý người dùng.
- Query keys/API adapters hiện có được tái sử dụng nên dashboard chia sẻ cache với các list/signing pages.
- Không thêm activity feed, chart hoặc số liệu suy diễn khi backend chưa cung cấp API tổng hợp tương ứng.
- Thêm unit test cho dashboard signing summary, bao gồm việc loại guest pending row khỏi số lượt tài khoản có thể ký.

Quality snapshot sau U3:

```text
npm run format    passed
npm run lint      passed
npm run typecheck passed
npm test          29 files, 97 tests passed
npm run build     passed, no bundle-size warning
```

Review gate hiện tại: **U3 đã hoàn tất về code và automated checks; chờ review trước U4 Lists/Data Views**.

## UI/UX modernization — U4 đã triển khai

U4 chuẩn hoá các danh sách và luồng nhiều dữ liệu hiện có, giữ nguyên URL state, API contract, pagination và mutation rules.

Thay đổi chính:

- Thêm `FilterToolbar` dùng chung cho contract, partner, appendix và admin-user pages, gồm active-filter chips có thể xoá riêng, xoá tất cả, result count và live refresh feedback.
- Giữ filter/search trong URL và reset `page` về `1` theo logic hiện có; back/forward navigation và query keys không thay đổi.
- Thêm `DataTableSurface` để đồng nhất border, radius và elevation cho contracts, partners, appendices, contract versions, signers, signing assignments và admin users.
- Nâng cấp mobile cards bằng entity icon rõ hơn, metadata surface dễ quét, action separator và primary action dễ chạm; breakpoint table/card hiện có được giữ nguyên.
- Chuyển các hành động xem chính từ icon-only sang nút có nhãn ở desktop; edit/delete/file actions vẫn giữ thứ bậc secondary và destructive confirmation hiện có.
- Trang tài liệu cần ký ưu tiên các lượt `PENDING` có tài khoản trước, đồng thời giữ nguyên thứ tự backend trong từng nhóm; thêm unit test cho quy tắc presentation này.
- Bổ sung summary rõ ràng cho tổng/đang chờ/đã ký và thay copy kỹ thuật bằng nội dung hướng người dùng, không suy đoán metadata tài liệu mà API chưa trả.
- Thêm markup tests cho semantics, removable filters, result announcement và refresh status của filter toolbar.
- Không thêm endpoint, payload, mutation, role, domain state hoặc dependency mới.

Quality snapshot sau U4:

```text
npm run format    passed
npm run lint      passed
npm run typecheck passed
npm test          30 files, 100 tests passed
npm run build     passed, no bundle-size warning
```

Review gate hiện tại: **U4 đã hoàn tất về code và automated checks; chờ manual review ở 360 px và desktop trước U5 Detail/Forms/Lifecycle**.

## UI/UX modernization — U5 đã triển khai

U5 làm rõ các trang chi tiết, form và bước tiếp theo trong lifecycle bằng dữ liệu và trạng thái thật từ Stage 1–4. Không có API hoặc domain transition mới.

Thay đổi chính:

- Thêm `FormSection` để chia contract, partner, contract-version và appendix forms thành các nhóm thông tin có tiêu đề, mô tả và icon rõ ràng.
- Chuẩn hoá responsive form action bar: nút huỷ/lưu chiếm đủ chiều rộng trên mobile và footer luôn dễ tiếp cận khi form dài; desktop giữ bố cục gọn ở cuối form.
- Di chuyển back navigation ra trước page header trên các trang create/edit để tách rõ điều hướng khỏi primary action.
- Thêm `MetadataGrid`/`MetadataItem` cho contract, partner, contract-version và appendix details; metadata có cấu trúc dễ quét và không còn dùng các khối trình bày rời rạc.
- Thêm `CopyableValue` cho SHA-256 ở version/appendix details, có nhãn accessible, success/error feedback và vẫn hiển thị nguyên giá trị để đối chiếu thủ công.
- Contract detail có next-step card dựa trên `status` và `versionCount`: yêu cầu phiên bản đầu tiên trước signer setup, chuyển sang theo dõi người ký sau khi bắt đầu và chỉ dẫn tra cứu hồ sơ ở trạng thái hoàn tất.
- Contract-version detail đưa “Thiết lập người ký” thành primary action khi hợp đồng còn là bản nháp; partner detail có primary action đi thẳng sang tạo hợp đồng.
- Appendix detail có lifecycle guidance và anchor tới signer management; signer management hiển thị hai prerequisite thật là tài liệu hợp lệ và đã có người ký trước khi bắt đầu.
- Start-signing confirmation diễn đạt rõ hậu quả khoá nội dung/danh sách người ký; các form và blocked routes đã bỏ copy kỹ thuật không cần thiết nhưng vẫn giữ domain rules.
- Hashing utility có dropzone hỗ trợ kéo-thả hoặc file picker, selected-file summary, validation/error association và copy hướng người dùng; request multipart và giới hạn PDF/PNG/JPEG 20 MiB không thay đổi.
- Thêm unit tests cho contract next-step presentation và markup test cho copyable hash action.
- Không thêm dependency, endpoint, payload, role, status hoặc mutation mới.

Quality snapshot sau U5:

```text
npm run format    passed
npm run lint      passed
npm run typecheck passed
npm test          32 files, 104 tests passed
npm run build     passed, no bundle-size warning
```

Review gate hiện tại: **U5 đã hoàn tất về code và automated checks; dừng trước U6 Trust-sensitive flows để manual review core flow partner → contract → version → signer → start signing và direct-route state guards**.

## UI/UX modernization — U6 đã triển khai

U6 hoàn thiện các luồng có yêu cầu niềm tin và bảo mật cao, giữ nguyên auth contract, guest token lifecycle và authorization rules hiện có.

Thay đổi chính:

- Login/register dùng một `h1` thực trên mọi viewport, copy hướng vào lợi ích và yêu cầu mật khẩu/autofill vẫn đúng mục đích.
- Profile hiển thị nhãn vai trò thân thiện, giải thích giới hạn email/số điện thoại bằng ngôn ngữ người dùng và giữ responsive save action.
- Đổi mật khẩu nêu rõ toàn bộ phiên sẽ kết thúc; logout-all có confirmation summary về phạm vi, phiên hiện tại và bước đăng nhập lại.
- Admin role update hiển thị vai trò hiện tại, vai trò sau thay đổi và ảnh hưởng quyền; thao tác gỡ quyền dùng destructive hierarchy rõ ràng.
- Registered signing dialog có confirmation summary cho loại tài liệu, mã định danh và tư cách ký trước khi gửi chữ ký.
- Guest signing có stepper bốn bước `Lời mời → Xác minh → Ký → Hoàn tất`, dùng `aria-current="step"` và trạng thái hoàn tất không chỉ dựa vào màu.
- OTP input hỗ trợ autofill `one-time-code`, numeric keyboard, paste có ký tự phân cách, tự lọc/cắt còn sáu chữ số, countdown và trạng thái hết hạn với đường gửi lại mã.
- Guest signing bổ sung confirmation dialog cuối với loại tài liệu, mã định danh và URL ảnh chữ ký; mutation chỉ chạy sau xác nhận.
- Invitation tiếp tục được đọc từ URL fragment rồi xoá khỏi address bar; authorization ngắn hạn chỉ dùng session storage có expiry; OTP không được ghi storage hoặc console.
- Copy giao diện không còn dùng các thuật ngữ `backend`, `API`, `phase`, `workflow` hoặc `invitation token` khi không cần thiết.

## UI/UX modernization — U7 đã triển khai

U7 đóng các khoảng trống responsive, accessibility và release documentation ở mức implementation/source audit.

Thay đổi chính:

- `PageSkeleton` có ba biến thể `list`, `detail`, `form`; các route detail/edit/create chính dùng skeleton khớp cấu trúc trang thay vì một mẫu generic.
- Default và icon buttons tăng lên touch target 44 px; small buttons đạt 44 px trên mobile và trở lại compact ở desktop.
- Alert title không còn dùng heading `h5` cố định, tránh nhảy cấp heading; informational alert không mặc định tạo assertive live region.
- Auth layout chỉ giữ một page `h1`; app/guest pages tiếp tục có main landmark, skip link và visible focus ring.
- Dialog giữ max-height theo `100dvh`, có vùng scroll, mobile stacked actions, title/description và disabled state khi mutation chạy.
- Reduced-motion CSS hiện có đã được xác nhận bao phủ animation, transition và smooth scroll.
- Rà source cho chuỗi dài, table overflow có chủ ý, mobile-card breakpoints, form stacking và token/OTP logging; không thấy obvious happy-path overflow hoặc secret logging.
- Cập nhật `README.md` từ trạng thái W3 cũ sang phạm vi Stage 1–4 và UI/UX U1–U7 hiện tại.
- Thêm `UI_UX_QUALITY_MATRIX.md`, tách rõ phần đã đạt qua code/automated review với manual viewport/E2E acceptance còn mở.
- Không thêm dependency mới trong U6–U7.

Quality snapshot sau U6–U7:

```text
npm run format       passed
npm run format:check passed
npm run lint         passed
npm run typecheck    passed
npm test             34 files, 108 tests passed
npm run build        passed, no bundle-size warning
```

Manual acceptance caveat:

- Backend không lắng nghe trên cổng `3000` tại thời điểm review ngày 2026-09-07.
- Vì không có backend/data/accounts hợp lệ, chưa chạy live browser matrix ở 360/390/768/1024/1440 px, 200% zoom hoặc core E2E USER/ADMIN/guest.
- Danh sách acceptance còn mở được ghi tại `UI_UX_QUALITY_MATRIX.md`; không đánh dấu các kiểm tra live này là đã đạt khi chưa có bằng chứng.

Trạng thái hiện tại: **U1–U7 hoàn tất về implementation và automated quality gate. Đợt UI/UX chờ manual browser/E2E acceptance với backend local trước khi coi Definition of Done đạt hoàn toàn**.
