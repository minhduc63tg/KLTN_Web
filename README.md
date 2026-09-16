# ContractHub Web Frontend

Giao diện web quản lý và ký hợp đồng điện tử, xây dựng bằng React và TypeScript.

## Trạng thái hiện tại

- Quản lý phiên đăng nhập, hồ sơ và phân quyền `USER | ADMIN`.
- Quản lý đối tác, hợp đồng, phiên bản hợp đồng và phụ lục.
- Thiết lập người ký, bắt đầu quy trình ký và theo dõi trạng thái tài liệu.
- Ký bằng tài khoản hoặc qua lời mời khách có xác minh OTP.
- Tính SHA-256 cho PDF, PNG và JPEG, giới hạn 20 MiB; endpoint hashing không lưu file.
- Ghi nhận frozen contract version/Appendix trên blockchain, theo dõi `SUBMITTED` đến trạng thái cuối và xác minh bằng hash lưu hoặc file tải lên.
- Phát hành/rotate QR cho tài liệu đã anchor và cung cấp trang xác minh công khai không cần đăng nhập.
- Dashboard dùng dữ liệu thật, bộ lọc lưu trên URL, bảng responsive và mobile cards.
- Loading, empty, error và confirmation states thống nhất trên các luồng chính.

Trang chi tiết Contract Version đã tích hợp Gemini extraction cho hợp đồng `DRAFT`: kiểm tra response bằng schema runtime, hiển thị dữ liệu có cấu trúc/cảnh báo/source hash/cache metadata và chỉ cho phép refresh có chủ đích. Kết quả chỉ hỗ trợ rà soát, không tự động sửa dữ liệu hợp đồng chính thức. Thông báo, báo cáo và audit-log UI vẫn chờ API tương ứng.

## Công nghệ chính

- React 19, TypeScript và Vite.
- Tailwind CSS 4 cùng các UI primitive dựa trên Radix/shadcn.
- React Router cho điều hướng và route guards.
- TanStack Query và Axios cho server state/API client.
- React Hook Form và Zod cho form/validation.
- `qrcode` để sinh ảnh QR ngay trong browser, không chuyển mã công khai sang dịch vụ bên thứ ba.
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
| `/verify/:code`       | Công khai      | Xác minh blockchain và file        |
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

## Xác thực và bảo mật

- Access/refresh token được xử lý tập trung qua Axios client; refresh đồng thời được gom thành một luồng để tránh refresh storm.
- Session tài khoản và guest signing được tách biệt.
- Lời mời khách được đọc từ URL fragment rồi xoá khỏi address bar.
- Guest signing authorization chỉ lưu trong `sessionStorage` kèm thời hạn; OTP không được lưu vào storage hoặc console.
- Đổi mật khẩu và đăng xuất mọi thiết bị kết thúc session local, sau đó yêu cầu đăng nhập lại.
- Không dựa vào account role để quyết định quyền ký; backend kiểm tra signer record của đúng tài liệu.
