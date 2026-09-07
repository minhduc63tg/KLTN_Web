# ContractHub Web Frontend

Giao diện web quản lý và ký hợp đồng điện tử, xây dựng bằng React và TypeScript.

## Trạng thái hiện tại

- Quản lý phiên đăng nhập, hồ sơ và phân quyền `USER | ADMIN`.
- Quản lý đối tác, hợp đồng, phiên bản hợp đồng và phụ lục.
- Thiết lập người ký, bắt đầu quy trình ký và theo dõi trạng thái tài liệu.
- Ký bằng tài khoản hoặc qua lời mời khách có xác minh OTP.
- Tính SHA-256 cho PDF, PNG và JPEG, giới hạn 20 MiB; endpoint hashing không lưu file.
- Dashboard dùng dữ liệu thật, bộ lọc lưu trên URL, bảng responsive và mobile cards.
- Loading, empty, error và confirmation states thống nhất trên các luồng chính.

Các chức năng Stage 5–6 như blockchain anchoring, Merkle verification, QR verification, AI extraction, thông báo, báo cáo và audit-log UI chưa được giả lập khi backend chưa cung cấp API tương ứng.

## Công nghệ chính

- React 19, TypeScript và Vite.
- Tailwind CSS 4 cùng các UI primitive dựa trên Radix/shadcn.
- React Router cho điều hướng và route guards.
- TanStack Query và Axios cho server state/API client.
- React Hook Form và Zod cho form/validation.
- Vitest, ESLint và Prettier cho quality gate.

## Yêu cầu môi trường

- Node.js 22.12 trở lên.
- npm.
- Backend NestJS chạy tại `http://localhost:3000`.
- API base path mặc định: `http://localhost:3000/api/v1`.
- Swagger backend: `http://localhost:3000/api/v1/docs`.

## Cài đặt và chạy local

Từ thư mục `KLTN_25_Frontend`, tạo file môi trường local:

```powershell
Copy-Item .env.example .env.local
```

Nội dung mặc định:

```env
VITE_API_BASE_URL=http://localhost:3000/api/v1
```

Cài dependency và khởi động development server:

```powershell
npm.cmd ci
npm.cmd run dev
```

Mở địa chỉ Vite hiển thị trong terminal. Backend cần chạy để đăng nhập và sử dụng các màn hình có dữ liệu.

> Chỉ biến bắt đầu bằng `VITE_` được đưa vào browser bundle. Không thêm database credentials, JWT secrets, OTP keys, private keys hoặc provider secrets vào file môi trường frontend.

## Lệnh thường dùng

| Lệnh                       | Mục đích                                  |
| -------------------------- | ----------------------------------------- |
| `npm.cmd run dev`          | Chạy Vite development server              |
| `npm.cmd run build`        | Type-check và tạo production build        |
| `npm.cmd run preview`      | Xem thử production build                  |
| `npm.cmd test`             | Chạy toàn bộ unit/component tests một lần |
| `npm.cmd run lint`         | Chạy ESLint với `max-warnings=0`          |
| `npm.cmd run typecheck`    | Kiểm tra TypeScript                       |
| `npm.cmd run format`       | Định dạng mã nguồn bằng Prettier          |
| `npm.cmd run format:check` | Kiểm tra định dạng mà không sửa file      |

Quality gate đề xuất trước khi bàn giao:

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

## Các route chính

| Route                 | Quyền truy cập | Chức năng                          |
| --------------------- | -------------- | ---------------------------------- |
| `/login`, `/register` | Công khai      | Xác thực tài khoản                 |
| `/guest-signing`      | Công khai      | Lời mời → OTP → ký → hoàn tất      |
| `/app/dashboard`      | Đã đăng nhập   | Tổng quan công việc                |
| `/app/contracts`      | Đã đăng nhập   | Hợp đồng, phiên bản và phụ lục     |
| `/app/partners`       | Đã đăng nhập   | Quản lý đối tác                    |
| `/app/signing`        | Đã đăng nhập   | Danh sách tài liệu được phép ký    |
| `/app/hashing`        | Đã đăng nhập   | Tính hash SHA-256                  |
| `/app/profile`        | Đã đăng nhập   | Hồ sơ, mật khẩu và phiên đăng nhập |
| `/app/admin/users`    | `ADMIN`        | Quản lý người dùng và vai trò      |

Frontend route guards phục vụ trải nghiệm người dùng; backend vẫn là nơi quyết định authorization cuối cùng.

## Kiến trúc thư mục

```text
src/
├── app/                 # Providers, query client, router và lazy routes
├── components/
│   ├── common/          # Page patterns, states, filter, metadata, form helpers
│   ├── layout/          # App shell, auth shell, navigation và breadcrumbs
│   └── ui/              # UI primitives dùng chung
├── features/            # API, query keys, schemas, types và UI theo domain
├── lib/
│   ├── api/             # Axios client, API error và token storage
│   └── formatters/      # Các hàm định dạng dùng chung
├── pages/               # Thành phần composition ở cấp route
├── styles/              # Global styles và design tokens
└── types/               # Kiểu dữ liệu dùng chung
```

Luồng phụ thuộc chính:

```text
Page → Feature component → TanStack Query/API adapter → Axios client → NestJS API
```

Backend là nguồn có thẩm quyền cho DTO validation, ownership, authorization và state transition. Frontend validation chỉ hỗ trợ UX.

## Xác thực và bảo mật

- Access/refresh token được xử lý tập trung qua Axios client; refresh đồng thời được gom thành một luồng để tránh refresh storm.
- Session tài khoản và guest signing được tách biệt.
- Lời mời khách được đọc từ URL fragment rồi xoá khỏi address bar.
- Guest signing authorization chỉ lưu trong `sessionStorage` kèm thời hạn; OTP không được lưu vào storage hoặc console.
- Đổi mật khẩu và đăng xuất mọi thiết bị kết thúc session local, sau đó yêu cầu đăng nhập lại.
- Không dựa vào account role để quyết định quyền ký; backend kiểm tra signer record của đúng tài liệu.

```

```
