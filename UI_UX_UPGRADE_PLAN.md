# Kế hoạch nâng cấp UI/UX — ContractHub Web

## 1. Trạng thái tài liệu

- Loại tài liệu: kế hoạch triển khai trước khi viết code.
- Phạm vi repository: `KLTN_25_Frontend`.
- Trạng thái frontend hiện tại: W1–W12 đã hoàn tất, Stage 1–4 đã tích hợp.
- Trạng thái triển khai UI/UX: U1–U7 đã hoàn tất implementation và automated quality gate; manual browser/E2E acceptance còn chờ backend local.
- Nguyên tắc review: hoàn tất và duyệt từng phase trước khi chuyển sang phase kế tiếp.

Tiến độ hiện tại:

- U0: đã hoàn tất audit source/code và kiểm tra backend local; chưa có live E2E baseline vì cổng backend `3000` không hoạt động trong phiên triển khai.
- U1: đã được duyệt để tiếp tục; design token, UI primitives và các màn hình đại diện đã được chuẩn hoá.
- U2: đã được duyệt để tiếp tục; navigation, route-aware breadcrumb và accessible user menu đã hoàn tất.
- U3: dashboard đã dùng tổng số và danh sách gần đây từ API contracts/partners/signers hiện có, với trạng thái độc lập theo widget.
- U4: đã chuẩn hoá filter toolbar, active-filter chips, result/refresh feedback, table surface, mobile cards và action hierarchy cho các data views hiện có.
- U5: đã chuẩn hoá detail metadata, form sections, responsive form actions, state-aware next steps, signer prerequisites và hashing dropzone.
- U6: đã hoàn thiện auth/profile/session, confirmation summary, registered/guest signing và OTP UX mà không thay đổi token/security contract.
- U7: đã hoàn thiện responsive/accessibility/release polish, contextual skeleton, touch target, reduced-motion audit, README và quality matrix.
- U2 thêm `@radix-ui/react-dropdown-menu`; không có API integration mới.

---

## 2. Mục tiêu

Nâng ContractHub từ một giao diện chức năng, nhất quán ở mức cơ bản thành một sản phẩm web có cảm giác hoàn thiện, đáng tin cậy và dễ sử dụng cho nghiệp vụ hợp đồng điện tử.

Kết quả mong muốn:

- Người dùng hiểu ngay việc quan trọng cần làm sau khi đăng nhập.
- Các luồng tạo hợp đồng, thêm phiên bản, quản lý phụ lục, người ký và ký tài liệu có thứ tự rõ ràng.
- Thông tin trạng thái, quyền thao tác và hậu quả của hành động được truyền đạt dễ hiểu.
- Desktop tận dụng tốt không gian; tablet và mobile không chỉ là bản table bị thu nhỏ.
- Giao diện có bản sắc hình ảnh thống nhất, chuyên nghiệp, nhưng không trang trí quá mức.
- Loading, empty, error, success và disabled state có cùng ngôn ngữ thiết kế.
- Giữ nguyên API contract, authorization, query cache và toàn bộ quy tắc domain hiện có.

---

## 3. Giới hạn và nguyên tắc không được phá vỡ

### 3.1. Nguồn dữ liệu và nghiệp vụ

- Backend tiếp tục là nguồn có thẩm quyền cho validation, authorization và state transition.
- Không thêm dữ liệu giả để làm dashboard hoặc trang chi tiết trông “đầy” hơn.
- Không tự tạo metadata tài liệu mà API không trả về.
- Không thêm blockchain, Merkle, QR, AI, notification, report hoặc audit UI khi backend chưa có API.
- Không đổi payload/response adapter chỉ vì thay giao diện.
- Không thêm thao tác mà backend không hỗ trợ.

### 3.2. Quy tắc domain bắt buộc

- Account role chỉ gồm `USER | ADMIN`; `SIGNER` không phải account role.
- Contract file thuộc contract version; version number do backend cấp.
- Appendix không có version.
- Contract code không được sửa sau khi tạo.
- Chỉ contract `DRAFT` được sửa/xoá theo backend hiện tại.
- Quyền ký đến từ exact signer record, không đến từ account role.
- Guest signing token phải tách normal account token; OTP không được log hoặc lưu.
- `/hashing/file` chỉ tính hash và không lưu file.

### 3.3. Kỹ thuật

- Giữ React, TypeScript, Vite, Tailwind CSS, shadcn-compatible primitives, Lucide, React Router, TanStack Query, React Hook Form và Zod.
- Không thêm MUI, Ant Design, Redux hoặc một design system cạnh tranh.
- Ưu tiên CSS/Tailwind và primitive hiện có; chỉ thêm dependency khi có giá trị rõ ràng.
- Không viết lại feature/API layer đang ổn định nếu thay đổi chỉ liên quan trình bày.

---

## 4. Kết quả khảo sát hiện trạng

### 4.1. Điểm mạnh cần giữ

- Cấu trúc feature-oriented rõ ràng; page, feature component, API và query key đã tách lớp.
- Các route public/protected/admin đã được guard đúng.
- Table desktop và card mobile đã có trên các danh sách chính.
- Form dùng React Hook Form + Zod; error từ API đã được chuẩn hoá.
- Có skip link, focus ring, semantic pagination, reduced-motion và accessible dialog cơ bản.
- Các trạng thái loading, empty, error và confirmation đã có reusable component.
- Query invalidation và domain rule đã được xử lý cẩn thận.
- Bộ kiểm tra hiện tại đã qua format, lint, typecheck, test và build.

### 4.2. Vấn đề UX/UI ưu tiên

1. Dashboard còn là màn hình thông báo tiến độ kỹ thuật, chưa phải trung tâm công việc của người dùng.
2. Copywriting ở một số nơi đang nói về “backend”, “API”, “phase” hoặc chi tiết triển khai thay vì ngôn ngữ nghiệp vụ.
3. Sidebar là một danh sách phẳng; chưa phân nhóm công việc, công cụ, tài khoản và quản trị.
4. Topbar mới chỉ hiển thị danh tính và nút logout; thiếu breadcrumb/context và user menu gọn hơn.
5. Visual hierarchy còn phẳng: nhiều card trắng, border và `space-y-6` có trọng lượng thị giác tương đương nhau.
6. Filter bar chưa có active-filter summary, số kết quả hoặc cách thu gọn tốt trên mobile.
7. Hành động trên table dùng nhiều icon riêng lẻ; khó quét và dễ chạm nhầm trên màn hình nhỏ.
8. Trang chi tiết hợp đồng có thông tin đúng nhưng chưa thể hiện rõ lifecycle và “bước tiếp theo”.
9. Form dài vẫn là một card duy nhất; chưa chia section, chưa có action area ổn định và helper copy hướng người dùng.
10. Trang ký và guest signing đúng về bảo mật nhưng còn nặng mô tả kỹ thuật, chưa tạo đủ cảm giác tin cậy và tiến trình rõ ràng.
11. Loading skeleton còn generic, chưa phản ánh layout thật của list/detail/form.
12. README và một số microcopy đã cũ so với trạng thái W12.

### 4.3. Cơ hội cải thiện không cần API mới

- Dùng tổng số từ response phân trang của contracts/partners/users để tạo summary hữu ích.
- Dùng `GET /signers/me` để làm “việc cần xử lý” và shortcut trên dashboard.
- Biến trạng thái contract/appendix/signer hiện có thành badge, step và next-action rõ ràng.
- Dùng URL search params hiện có để bổ sung filter chips và reset từng filter.
- Tổ chức lại content, spacing và responsive behavior mà không đổi request/response.

---

## 5. Định hướng trải nghiệm và hình ảnh

### 5.1. Tính cách sản phẩm

Giao diện hướng tới bốn tính chất:

- Tin cậy: bố cục ổn định, trạng thái rõ, destructive action có cảnh báo chính xác.
- Bình tĩnh: màu sắc tiết chế, ít hiệu ứng, khoảng trắng đủ rộng.
- Hiệu quả: hành động chính dễ thấy, thao tác phụ được gom hợp lý.
- Hướng tài liệu: metadata, phiên bản, người ký và lifecycle là trọng tâm.

### 5.2. Visual language đề xuất

- Primary: xanh navy/indigo sâu, dùng cho điều hướng và hành động chính.
- Accent: cyan/teal nhẹ, dùng có kiểm soát cho highlight hoặc progress.
- Semantic: emerald cho thành công/đã ký, amber cho chờ xử lý, red cho lỗi/nguy hiểm, slate cho inactive/archive.
- Background: neutral hơi lạnh; surface chính màu trắng hoặc near-white.
- Border: nhẹ hơn ở card thông thường, rõ hơn ở input/table/dialog.
- Radius: nhất quán theo cấp độ; control nhỏ hơn card/dialog.
- Shadow: chỉ dùng để phân lớp cho sticky header, menu, dialog và card nổi bật.
- Typography: giữ font sans dễ đọc; chuẩn hoá scale cho page title, section title, body, metadata và mono value.
- Icon: Lucide cùng kích thước/stroke; icon hỗ trợ nhận biết, không thay label ở hành động quan trọng.

### 5.3. Motion

- Chỉ dùng transition ngắn cho hover, expand/collapse, drawer và feedback.
- Không thêm animation trang trí liên tục.
- Luôn tôn trọng `prefers-reduced-motion`.

---

## 6. Kiến trúc thông tin đề xuất

### 6.1. Sidebar desktop

Nhóm `Công việc`:

- Tổng quan
- Hợp đồng
- Cần ký
- Đối tác

Nhóm `Công cụ`:

- Tính hash

Nhóm `Quản trị` chỉ dành cho ADMIN:

- Người dùng

Phần cuối sidebar:

- Hồ sơ người dùng
- Vai trò hiện tại
- Menu tài khoản: hồ sơ, đổi mật khẩu/đi tới hồ sơ, đăng xuất

### 6.2. Topbar

- Mobile: menu trigger, brand compact, context title, user menu.
- Desktop: breadcrumb/context của route hiện tại, vùng action theo trang nếu cần, user menu.
- Không thêm global search giả vì backend chưa có endpoint tìm kiếm đa thực thể.

### 6.3. Navigation theo ngữ cảnh hợp đồng

- Giữ workspace tabs: Tổng quan, Phiên bản, Phụ lục, Người ký.
- Thêm status/lifecycle context ở header chung.
- Trên mobile, tab trở thành horizontal scroll hoặc compact select có label rõ.
- Không tạo tab Verification/Audit khi chưa có dữ liệu thật.

---

## 7. Design system cần chuẩn hoá

### 7.1. Token nền tảng

Mở rộng `src/styles/globals.css` theo semantic token, không rải màu cụ thể trong JSX:

- Surface: app, sidebar, card, elevated, inset.
- Text: primary, secondary, tertiary, inverse.
- Border: subtle, default, strong.
- State: success, warning, info, destructive và foreground tương ứng.
- Shadow: xs, sm, floating.
- Layout: content max width, sidebar width, topbar height.
- Typography: display/page/section/body/meta/mono.

Dark mode chỉ triển khai nếu hoàn thiện được toàn bộ token và trạng thái; không bật một theme nửa vời chỉ vì `dark` variant đã tồn tại.

### 7.2. Primitive cần rà soát/nâng cấp

- `Button`: hierarchy, loading state, icon-only hit area, danger variant.
- `Input`, `Textarea`, `Select`: height, focus, invalid, disabled, placeholder.
- `Card`: surface variants thay cho mọi card có cùng border/shadow.
- `Badge`: semantic status variants nhất quán.
- `Table`: sticky header khi hợp lý, row hover, density và mobile strategy.
- `Alert`/`AlertDialog`/`Sheet`: spacing, icon slot và responsive behavior.
- `Skeleton`: variant cho header, stat, table, card list, detail và form.

### 7.3. Component dùng chung cần bổ sung hoặc tái cấu trúc

- `AppBreadcrumbs`: route context, không thay browser history.
- `NavGroup` và `UserMenu`: điều hướng có phân nhóm.
- `PageContainer`/`PageSection`: chuẩn hoá chiều rộng và khoảng cách trang.
- `PageHeader`: eyebrow/breadcrumb, title, description, status và action priority.
- `StatCard`: số liệu, icon, label và optional link.
- `FilterToolbar`: search, filter, reset, result count, mobile collapse.
- `ActiveFilterChips`: thấy và xoá từng filter đang áp dụng.
- `ResponsiveDataView`: giữ table/card cùng một nguồn cấu hình trình bày khi phù hợp.
- `RowActions`: một hành động chính và overflow menu cho thao tác phụ.
- `EntitySummary`: icon/avatar, primary text, secondary metadata.
- `DefinitionList`/`MetadataItem`: chi tiết thực thể dễ quét.
- `StatusBadge`: semantic màu và label tập trung theo domain mapper.
- `LifecycleSteps` hoặc `NextActionCard`: mô tả bước tiếp theo từ trạng thái thật.
- `FormLayout`, `FormSection`, `FormActions`: form có nhóm và action nhất quán.
- `CopyButton`: URL/hash/token với feedback rõ và accessible label.
- `EmptyState`, `ErrorState`, `OperationError`: thống nhất tone, action và kích thước.

Không bắt buộc tạo tất cả thành file riêng nếu abstraction không giúp tái sử dụng hoặc đọc code tốt hơn.

---

## 8. Kế hoạch theo màn hình

### 8.1. Authentication

- Thay nội dung kỹ thuật bằng value proposition dành cho người dùng.
- Tăng độ tin cậy bằng 2–3 benefit ngắn: quản lý phiên bản, quy trình ký, kiểm tra hash.
- Giữ form là trọng tâm, giảm text cạnh tranh với input.
- Chuẩn hoá password reveal, submit loading, error summary và link chuyển login/register.
- Kiểm tra autofill, keyboard navigation và màn hình cao thấp.

### 8.2. Dashboard

- Thay hoàn toàn card “Authentication đã sẵn sàng”.
- Header chào theo thời điểm hoặc tên người dùng, kèm câu định hướng hành động.
- Summary dùng dữ liệu thật từ API hiện có:
  - tổng hợp đồng;
  - tổng đối tác;
  - số lượt đang chờ người dùng ký;
  - role/admin shortcut nếu phù hợp.
- “Việc cần xử lý” ưu tiên lượt ký pending và shortcut tới `/app/signing`.
- “Thao tác nhanh”: tạo hợp đồng, thêm đối tác, tính hash.
- Có empty/error/loading độc lập cho từng vùng để một API lỗi không làm hỏng cả dashboard.
- Không dựng activity feed vì chưa có audit/activity API.

### 8.3. Danh sách hợp đồng

- Làm filter toolbar gọn, có result count và active filter chips.
- Cột quan trọng theo thứ tự: mã + tên, đối tác, trạng thái, thời hạn, cập nhật, action.
- Một hành động chính “Xem”; edit/delete đưa vào menu phụ hoặc vùng actions có hierarchy rõ.
- Trên mobile, ưu tiên title/status/deadline; metadata thứ cấp xếp thành 2 cột hoặc list ngắn.
- Cho thấy rõ record đang refresh mà không làm layout nhảy.
- Empty state phân biệt chưa có dữ liệu và không khớp bộ lọc.

### 8.4. Chi tiết và workspace hợp đồng

- Header chung hiển thị code, title, status và action theo trạng thái.
- Tạo “next step” dựa trên dữ liệu thật:
  - draft chưa có version → thêm phiên bản;
  - draft chưa có signer → thêm người ký;
  - đủ điều kiện → bắt đầu ký;
  - đang ký → theo dõi người ký;
  - đã ký → chỉ xem metadata và các phần liên quan.
- Thể hiện lifecycle bằng status strip/steps mang tính thông tin, không cho frontend tự đổi trạng thái.
- Dùng definition list cho metadata thay vì nhiều ô nền giống nhau.
- Version/appendix/signer count trở thành navigation cards có mô tả ngắn và CTA rõ.
- Giữ extracted data chỉ khi response có thật; trình bày JSON trong disclosure/collapsible region dễ đọc hơn.

### 8.5. Phiên bản hợp đồng

- List nhấn mạnh số phiên bản, ngày tạo, ghi chú và trạng thái file reference.
- Hash hiển thị mono, truncate có kiểm soát, copy được và vẫn xem đầy đủ khi cần.
- Form tạo phiên bản chia thành “Tài liệu” và “Ghi chú”.
- Giải thích storage/hash bằng ngôn ngữ người dùng; chi tiết kỹ thuật đặt trong info disclosure.
- Không thêm input version number hoặc upload giả.

### 8.6. Phụ lục

- Đồng bộ hierarchy với contract list/detail nhưng giữ trạng thái riêng.
- Làm rõ phụ lục thuộc hợp đồng nào bằng context header/breadcrumb.
- Form chia metadata cơ bản, thời hạn và file reference.
- Action sửa/xoá chỉ xuất hiện khi cả contract và appendix cho phép như implementation hiện tại.
- Không thêm appendix version UI.

### 8.7. Quản lý người ký

- Summary số người chờ, đã xác minh, đã ký.
- Row/card hiển thị tên, email, loại tài khoản/khách, vai trò ký và trạng thái theo hierarchy rõ.
- Action “Mời/Gia hạn lời mời”, “Xoá”, “Bắt đầu ký” có điều kiện và helper text dễ hiểu.
- Flow invitation ưu tiên copy link, feedback đã copy và cảnh báo bảo mật ngắn.
- Các prerequisite để bắt đầu ký hiển thị dạng checklist, không chỉ xuất hiện sau khi lỗi.

### 8.8. Trang tài liệu cần ký

- Đặt pending assignments lên trước; đã ký chuyển thành lịch sử/secondary group.
- Summary card có link/filter tương ứng thay vì chỉ là con số tĩnh.
- Thay mô tả API bằng thông báo nghiệp vụ: hệ thống chỉ hiển thị định danh tài liệu vì thông tin chi tiết chưa được chia sẻ qua luồng này.
- Dialog ký nhấn mạnh tài liệu mục tiêu, tính không thể hoàn tác và URL chữ ký đang dùng.
- Không gọi owner-only API để enrich dữ liệu.

### 8.9. Guest signing

- Biến stepper thành 4 trạng thái rõ: Lời mời → Xác minh → Ký → Hoàn tất.
- Mỗi bước có title, mô tả ngắn, trust notice và một primary action.
- OTP dùng sáu ô hoặc input có trải nghiệm tương đương, hỗ trợ paste và mobile numeric keyboard; vẫn chỉ gửi đúng chuỗi 6 số.
- Resend state dựa hoàn toàn response/error backend; không dựng countdown giả.
- Success state xác nhận document reference và hướng dẫn đóng trang an toàn.
- Giữ guest token/session isolation hiện có.

### 8.10. Đối tác

- List/card nhấn mạnh tên và thông tin liên hệ hữu dụng.
- Detail dùng summary header + definition list; hành động sửa/xoá có hierarchy rõ.
- Form nhóm thông tin nhận diện và liên hệ.
- Sửa microcopy cũ đang nói “phase tiếp theo”.

### 8.11. Tính hash

- Biến file input thành dropzone có trạng thái hover/selected/uploading/error.
- Trước khi gửi, hiển thị tên, loại, dung lượng và nút thay tệp.
- Kết quả có khối hash dễ copy, file metadata và cảnh báo rõ “không lưu tệp”.
- Không tính hash client-side và không tạo lịch sử giả.

### 8.12. Hồ sơ và phiên đăng nhập

- Header hồ sơ có initials/avatar dạng text, tên, email và role badge.
- Tách “Thông tin cá nhân”, “Bảo mật” và “Phiên đăng nhập” thành section rõ.
- Destructive session action đặt cuối, khác biệt thị giác nhưng không gây hoảng.
- Copy về giới hạn đổi email/xoá phone ngắn gọn, đặt đúng gần field.

### 8.13. Quản trị người dùng

- Sidebar và page header thể hiện rõ đây là vùng quản trị.
- Table tối ưu quét tên/email/role/ngày tham gia.
- Detail dùng profile summary và role panel riêng.
- Đổi role có before/after state rõ trong confirmation dialog.
- Không thêm user CRUD hoặc role `SIGNER`.

### 8.14. Not found, route error và session states

- Đồng bộ illustration/icon, tone copy và CTA quay lại vị trí an toàn.
- Phân biệt lỗi mạng có thể thử lại, hết phiên cần đăng nhập lại, forbidden và not found.
- Skeleton khớp loại trang để giảm layout shift.

---

## 9. Kế hoạch triển khai theo phase

### U0 — Baseline và UX audit thủ công

Mục tiêu: tạo mốc so sánh trước khi thay đổi.

Công việc:

- Chạy frontend với backend local và account USER/ADMIN/guest hợp lệ.
- Chụp baseline các route chính ở 360, 768, 1024 và 1440 px.
- Đi qua keyboard-only cho login, navigation, list filter, dialog và form.
- Ghi lại overflow, layout shift, focus order, copy kỹ thuật và thao tác dư thừa.
- Lập checklist route/state cần regression test.

Đầu ra:

- Baseline screenshots hoặc checklist nội bộ.
- Danh sách issue được gắn severity P0/P1/P2.
- Không thay đổi giao diện ở phase này.

Review gate:

- Đủ baseline cho auth, dashboard, contracts, contract workspace, signing, guest signing và mobile navigation.

### U1 — Design foundations

Mục tiêu: tạo nền hình ảnh nhất quán trước khi sửa page.

Công việc:

- Chuẩn hoá semantic tokens trong `src/styles/globals.css`.
- Rà `button`, `input`, `textarea`, `select`, `card`, `badge`, `table`, `alert`, `dialog`, `sheet`, `skeleton`.
- Bổ sung variant cần thiết bằng CVA/Tailwind hiện có.
- Tạo/chuẩn hoá `PageContainer`, `PageSection`, `StatCard`, `DefinitionList`, `FilterToolbar`, `RowActions`, `FormSection` nếu có ít nhất hai nơi dùng.
- Viết visual/component examples tạm trong route/dev harness nếu cần; không ship playground vào production navigation.

Files dự kiến tác động:

- `src/styles/globals.css`
- `src/components/ui/*`
- `src/components/common/*`
- Không đụng API modules.

Review gate:

- Primitive có đầy đủ default/hover/focus/disabled/loading/error.
- Contrast đạt WCAG AA cho text và control chính.
- `format`, `lint`, `typecheck`, `test`, `build` đều qua.

### U2 — Application shell và navigation

Mục tiêu: cải thiện khả năng định hướng trên mọi viewport.

Công việc:

- Thiết kế lại sidebar theo nhóm.
- Thêm route-aware breadcrumb/context title.
- Tạo user menu thay cho email + logout button rời.
- Đồng bộ desktop sidebar và mobile sheet từ cùng navigation config.
- Cải thiện active state, hit area, focus state, scroll và safe-area mobile.
- Giữ admin navigation dựa trên role hiện tại.

Files dự kiến tác động:

- `src/components/layout/app-layout.tsx`
- `src/components/layout/auth-layout.tsx`
- `src/components/layout/brand.tsx`
- component navigation/breadcrumb mới trong `src/components/layout` hoặc `common`.

Review gate:

- Không route nào mất truy cập.
- Tab/focus order hợp lý ở desktop và mobile drawer.
- Không hiển thị admin link cho USER.

### U3 — Dashboard hữu ích

Mục tiêu: biến dashboard thành điểm bắt đầu công việc thật.

Công việc:

- Kết nối các query hiện có với tổng số từ response thật.
- Hiển thị summary, việc cần xử lý và quick actions.
- Tách loading/error theo widget.
- Viết lại toàn bộ copy hướng người dùng.
- Thêm test cho logic mapping/summary nếu có tính toán.

Files dự kiến tác động:

- `src/pages/app/dashboard-page.tsx`
- Có thể thêm `src/features/dashboard/*` nếu logic đủ lớn.
- Tái sử dụng API/query keys hiện có; không tạo endpoint giả.

Review gate:

- Dashboard không còn text về phase/auth implementation.
- Partial API failure không làm trắng cả trang.
- Số liệu có nguồn rõ ràng và không vượt dữ liệu backend cung cấp.

### U4 — Danh sách và data-dense workflows

Mục tiêu: tăng tốc độ tìm, quét và hành động.

Phạm vi:

- Contracts.
- Partners.
- Appendices.
- Signing assignments.
- Admin users.
- Contract versions và signer lists.

Công việc:

- Áp dụng filter toolbar, filter chips, result count và refresh feedback.
- Chuẩn hoá table row, mobile card, entity summary, status badge và row actions.
- Giảm icon-only actions không cần thiết.
- Giữ URL-backed filters và pagination hiện có.
- Không hợp nhất component nếu domain/action khác nhau đáng kể.

Review gate:

- Dùng được bằng touch ở 360 px, không horizontal overflow ngoài vùng table được chủ ý.
- Filter/back/forward navigation vẫn đúng.
- Destructive actions vẫn có confirmation và operation error.

### U5 — Detail, form và lifecycle workflows

Mục tiêu: làm các luồng chính rõ bước và ít lỗi hơn.

Phạm vi:

- Contract detail/workspace.
- Contract create/edit/version.
- Appendix create/edit/detail.
- Partner create/edit/detail.
- Signer management và start-signing prerequisites.
- Hashing utility.

Công việc:

- Áp dụng form section, helper copy, action hierarchy và responsive action bar.
- Thêm next-action/lifecycle presentation từ state thật.
- Chuẩn hoá metadata/definition list và copy/hash/file actions.
- Làm dropzone cho hashing nhưng giữ request multipart hiện tại.
- Loại copy kỹ thuật không cần thiết khỏi luồng chính; giữ thông tin quan trọng trong alert/disclosure.

Review gate:

- Hoàn thành được core flow từ partner → contract → version → signer → start signing mà không cần hiểu cấu trúc backend.
- Direct route và state-aware action vẫn tuân thủ domain rules.

### U6 — Trust-sensitive flows

Mục tiêu: hoàn thiện các màn hình có yêu cầu niềm tin/bảo mật cao.

Phạm vi:

- Login/register.
- Profile/security/session.
- Registered signing dialog.
- Guest OTP/signing/success.
- Admin role update.

Công việc:

- Viết lại copy theo ngôn ngữ người dùng và hậu quả thao tác.
- Nâng stepper guest flow và OTP input UX.
- Chuẩn hoá confirmation summary trước khi ký/đổi role/logout-all.
- Đảm bảo token/OTP không xuất hiện trong log, URL sau khi đọc hoặc storage ngoài thiết kế hiện có.
- Rà autofill, paste OTP, expiry, retry và interrupted flow.

Review gate:

- Guest flow hoạt động độc lập normal session.
- Không regression security behavior.
- Screen reader/keyboard có thể hoàn tất các flow chính.

### U7 — Responsive, accessibility và release polish

Mục tiêu: đóng các khoảng trống trước khi coi nâng cấp hoàn tất.

Công việc:

- Rà toàn bộ route ở các viewport mục tiêu.
- Kiểm tra 200% zoom và text dài tiếng Việt.
- Rà contrast, focus visibility, landmark, heading order, dialog title/description và live region.
- Thay generic skeleton bằng skeleton đúng ngữ cảnh tại các trang chính.
- Kiểm tra reduced motion và touch target tối thiểu.
- Dọn copy “backend/API/phase” không cần xuất hiện với end user.
- Cập nhật `README.md` và `DEVELOPMENT_PROGRESS.md` đúng trạng thái mới.
- Rà bundle và tránh thêm dependency nặng không cần thiết.

Review gate:

- Hoàn thành quality matrix và Definition of Done bên dưới.
- `format`, `format:check`, `lint`, `typecheck`, `test`, `build` đều qua.
- Không có warning React, console error hoặc obvious layout overflow trong happy paths.

---

## 10. Responsive strategy

Viewport kiểm tra tối thiểu:

| Nhóm       | Kích thước tham chiếu | Kỳ vọng                                                  |
| ---------- | --------------------: | -------------------------------------------------------- |
| Mobile nhỏ |             360 × 800 | Không tràn ngang, CTA chính dễ chạm, form một cột        |
| Mobile lớn |             390 × 844 | Card/list dễ quét, dialog không vượt viewport            |
| Tablet     |            768 × 1024 | Navigation dạng drawer, filter có thể wrap/collapse      |
| Laptop     |            1024 × 768 | Sidebar hoặc breakpoint được chọn không làm content chật |
| Desktop    |            1440 × 900 | Tận dụng chiều rộng, không kéo line length quá dài       |

Quy tắc:

- Primary CTA full-width trên mobile khi có lợi cho thao tác.
- Table chỉ dùng khi số cột vẫn đọc được; nếu không chuyển sang card/priority columns.
- Dialog trên mobile gần full-screen hoặc có max-height + scroll đúng vùng.
- Sticky action chỉ dùng khi không che nội dung/focus target.
- Chuỗi hash, UUID, email và URL phải wrap/truncate có đường xem/copy đầy đủ.

---

## 11. Accessibility checklist

- Một `h1` rõ ràng trên mỗi page; heading không nhảy cấp vô lý.
- Landmark `header`, `nav`, `main`, `aside` và accessible name đầy đủ.
- Mọi input có label; hint/error nối bằng `aria-describedby`.
- Error quan trọng được announce nhưng không lặp live region quá mức.
- Icon-only button có accessible label và touch target phù hợp.
- Không chỉ dùng màu để truyền trạng thái.
- Focus không bị mất sau mutation, đóng dialog hoặc route transition.
- Sheet/dialog giữ focus, trả focus về trigger và đóng bằng Escape khi an toàn.
- Table có header đúng; mobile card không giả table semantics.
- Loading state có text cho screen reader.
- Contrast text/control đạt WCAG 2.1 AA.
- Flow dùng được ở 200% zoom và bằng keyboard-only.

---

## 12. Kiểm thử và quality gates

### 12.1. Automated checks sau mỗi phase

```powershell
npm.cmd run format
npm.cmd run format:check
npm.cmd run lint
npm.cmd run typecheck
npm.cmd test
npm.cmd run build
```

### 12.2. Component/unit tests ưu tiên bổ sung

- Navigation group và admin visibility.
- Breadcrumb mapping cho route động.
- Filter chips và URL state.
- Status presentation/next-action mapping.
- Dashboard summary mapping và partial-error states.
- OTP input: numeric-only, paste sáu số, submit/invalid state.
- Copy button feedback không làm lộ secret ngoài UI dự kiến.
- Form error association và disabled/loading behavior.

### 12.3. Manual end-to-end flows

1. Register → login → session restore → logout.
2. Thêm partner → tạo contract → thêm version → thêm signer → start signing.
3. Registered signer xem queue và ký.
4. Owner tạo guest invitation → guest request/verify OTP → ký → success.
5. Tạo/edit/delete appendix theo đúng state.
6. Hash PDF/PNG/JPEG hợp lệ; xử lý file sai loại/quá dung lượng.
7. ADMIN xem user và đổi role; USER không truy cập admin.
8. Network error, 401, 403, 404, 409 và server validation trên các flow chính.

### 12.4. Visual regression checklist

- Auth layout.
- App shell/sidebar/topbar/mobile sheet.
- Dashboard đủ dữ liệu và rỗng.
- Contract list filtered/unfiltered/loading/error/empty.
- Contract detail ở DRAFT, PENDING_SIGNATURE, PARTIALLY_SIGNED và SIGNED.
- Form có error dài.
- Dialog destructive và signing trên viewport thấp.
- Guest steps 1–4.
- Long title, long email, long URL, UUID và hash.

---

## 13. Definition of Done

Đợt nâng cấp UI/UX chỉ được coi là hoàn tất khi:

- Không có thay đổi sai lệch API contract hoặc domain rule.
- Dashboard cung cấp thông tin và hành động thật, không còn nội dung placeholder kỹ thuật.
- Navigation có hierarchy rõ và nhất quán desktop/mobile.
- Các route chính dùng chung token, typography, spacing, status và action hierarchy.
- Core end-to-end flow hoàn thành được ở desktop và mobile.
- Loading, empty, error, success, disabled và permission state được thiết kế đầy đủ.
- Không có horizontal overflow ngoài vùng được chủ ý.
- Keyboard và screen reader semantics đáp ứng checklist tối thiểu.
- Copywriting hướng người dùng; chi tiết backend/API chỉ xuất hiện khi thực sự giúp giải thích giới hạn.
- Test hiện có không regression; test mới bao phủ logic UI quan trọng.
- Format, lint, typecheck, test và build đều pass.
- `README.md` và `DEVELOPMENT_PROGRESS.md` được cập nhật sau phase cuối.

---

## 14. Rủi ro và cách kiểm soát

| Rủi ro                                    | Ảnh hưởng  | Cách kiểm soát                                                                |
| ----------------------------------------- | ---------- | ----------------------------------------------------------------------------- |
| Làm đẹp nhưng phá logic state/action      | Cao        | Giữ query/API/domain logic, thay từng slice và regression test sau mỗi phase  |
| Dashboard gây nhiều request               | Trung bình | Tái sử dụng query cache, dùng totals sẵn có, không polling mặc định           |
| Abstraction UI quá mức                    | Trung bình | Chỉ extract khi có reuse/behavior rõ; không tạo wrapper cho markup tầm thường |
| Mobile card và desktop table lệch action  | Cao        | Dùng chung action policy/helper; test theo state                              |
| Semantic color thiếu contrast             | Cao        | Kiểm tra AA trên default/hover/focus/disabled và không dùng màu đơn độc       |
| Copy làm lộ chi tiết hoặc tạo cam kết sai | Cao        | Bám dữ liệu thật; không tuyên bố file đã lưu/đã verify nếu backend không trả  |
| Dark mode nửa vời                         | Thấp       | Chỉ triển khai sau khi đủ token và kiểm tra toàn route; mặc định light-first  |
| Scope lan sang Stage 5–6                  | Cao        | Loại khỏi navigation và backlog hiện tại cho tới khi có controller/DTO thật   |

---

## 15. Thứ tự thực hiện khuyến nghị

```text
U0 Baseline/audit
  ↓
U1 Design foundations
  ↓
U2 App shell/navigation
  ↓
U3 Dashboard
  ↓
U4 Lists/data views
  ↓
U5 Detail/forms/lifecycle
  ↓
U6 Auth/signing/security-sensitive flows
  ↓
U7 Responsive/accessibility/release polish
```

Không nên sửa tất cả page trong một lượt lớn. Mỗi phase cần có diff đủ nhỏ để review visual, behavior và regression trước khi tiếp tục.

---

## 16. Điểm bắt đầu sau khi kế hoạch được duyệt

Lượt code đầu tiên nên thực hiện `U0` và `U1`:

1. Chạy ứng dụng cùng backend và lập baseline thực tế.
2. Chốt palette/token/typography/spacing bằng code trong `globals.css`.
3. Nâng primitive mà không đổi business logic.
4. Áp dụng thử trên app shell, dashboard skeleton và một list representative.
5. Chạy đầy đủ quality gate.
6. Báo cáo file thay đổi, ảnh hưởng visual, test đã chạy và dừng ở review gate U1.

Chỉ sau khi U1 được duyệt mới triển khai diện rộng sang U2–U7.
