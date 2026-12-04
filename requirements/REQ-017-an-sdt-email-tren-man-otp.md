---
id: REQ-017
title: Ẩn số điện thoại và email trên màn hình OTP (JS-9069)
status: Confirmed
version: 1.0
risk: medium
owner: PO / QA
test_cases: test-cases/REQ-017-an-sdt-email-tren-man-otp.md
---

# REQ-017 — Ẩn số điện thoại và email trên màn hình OTP (JS-9069)

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-017 |
| Phiên bản | 1.0 (04/12/2026) |
| Vai trò | Khách vãng lai; ứng viên đã đăng nhập (đã hoặc chưa xác thực SĐT / email) |
| Nền tảng | Desktop + Mobile Web |
| Nguồn tài liệu | Jira JS-9069 (Released; FE JS-9088; QA JS-9096, JS-9097); checklist QA trên ticket (25 mục, Completed 26/11/2026 trên QC); Figma handoff node 16237-85933 |
| Liên quan | REQ-001 (đăng ký), REQ-004 (ứng tuyển không CV + OTP), REQ-012 (OTP Zalo / SMS) |
| Trạng thái tổng thể | Confirmed theo ticket + checklist QA thủ công; automation: TC-212 / TC-213 (luồng Đăng ký, Zalo + SMS, Desktop + Mobile Web) |

## 1. Tổng quan

Màn nhập OTP không còn hiển thị đầy đủ SĐT / email mà người dùng vừa nhập, để người đứng cạnh nhìn
màn hình không biết được thông tin liên hệ. Cách ẩn đồng bộ với tin nhắn OTP của Zalo / SMS.

- **US1** Ẩn SĐT trên màn OTP, cả kênh Zalo và SMS, ở mọi luồng có OTP SĐT.
- **US2** Sửa SĐT khi SĐT đã bị ẩn: quay về màn nhập SĐT với ô trống.
- **US3** Ẩn email trên màn OTP email.

Chỉ thay đổi cách **hiển thị** trên màn OTP. Giá trị gửi lên API và hiển thị ở các màn khác giữ nguyên.

## 2. Acceptance criteria

### AC-101 — Quy tắc ẩn SĐT
- **Given** người dùng đã yêu cầu OTP cho một SĐT hợp lệ
- **When** màn OTP hiển thị
- **Then** SĐT hiện dạng 3 số đầu + `****` + 3 số cuối, luôn đúng 10 ký tự (`0912345678` → `091****678`, `0900000000` → `090****000`)
- **And** không chỗ nào khác trên màn OTP hiện SĐT đầy đủ.
- **Trạng thái:** Confirmed (ticket US1 tiêu chí 1; checklist Flow 01, Flow 18). Quan sát trên QC 04/12/2026: `Zalo số 094****949`, `SMS số 083****238`.

### AC-102 — Áp dụng cho cả kênh Zalo và SMS
- **Given** màn OTP SĐT
- **When** OTP gửi qua Zalo, qua SMS, sau khi đổi kênh Zalo → SMS, hoặc khi Operation tắt Zalo OTP (chỉ còn SMS + nút "Tiếp tục")
- **Then** dòng thông tin kênh hiện đúng kênh thực tế (icon + chữ Zalo / SMS) và SĐT luôn ở dạng ẩn như AC-101.
- **Trạng thái:** Confirmed (ticket US1 tiêu chí 2; checklist Flow 01, Flow 20, Flow 25 — Q11 đã confirm).

### AC-103 — Áp dụng cho mọi luồng OTP SĐT, trừ Leadform
- **Given** người dùng đi vào màn OTP SĐT từ Đăng ký, Đăng nhập, Ứng tuyển (có CV và không CV), Thay đổi SĐT, Xác thực SĐT (Hồ sơ, Quản lý tài khoản, Bật tìm kiếm hồ sơ, banner "Xác thực ngay", URL confirmPhone)
- **When** màn OTP hiển thị
- **Then** SĐT ở dạng ẩn như AC-101; nhập đúng OTP thì luồng tiếp tục như trước ticket
- **And** màn OTP Leadform (shortlink) giữ nguyên như cũ, không áp dụng ẩn.
- **Trạng thái:** Confirmed (ticket US1 tiêu chí 3 + Ngoại lệ; checklist Flow 01–06, Flow 24).

### AC-104 — Sửa SĐT từ màn OTP: ô nhập trống, nút gửi OTP bật
- **Given** màn OTP đang hiện SĐT đã ẩn ở luồng Đăng ký, Đăng nhập, Ứng tuyển hoặc Xác thực SĐT
- **When** người dùng bấm biểu tượng sửa cạnh SĐT
- **Then** quay về màn nhập SĐT, ô SĐT trống (không điền lại số cũ, kể cả khi đã đăng nhập), nút "Nhận OTP qua Zalo" và "Nhận OTP qua SMS" ở trạng thái bật
- **And** bấm nút khi ô còn trống thì hiện lỗi validate SĐT như hiện tại, không gửi OTP, không tính lượt
- **And** nhập SĐT khác rồi nhận OTP thì màn OTP hiện số mới ở dạng ẩn
- **And** nhập lại đúng SĐT cũ khi OTP cũ còn hiệu lực thì ở lại màn nhập SĐT, báo "Yêu cầu đã tồn tại. Vui lòng thử lại sau [m:ss]", nút gửi bị tắt; xoá số thì lỗi ẩn và nút bật lại.
- **Trạng thái:** Confirmed (ticket US2 tiêu chí 1–2; checklist Flow 07–10 — Q2, Q3 đã confirm).

### AC-105 — Sửa SĐT ở luồng Thay đổi số điện thoại
- **Given** màn OTP của luồng Thay đổi SĐT (kênh SMS mặc định) đang hiện SĐT mới đã ẩn
- **When** người dùng bấm biểu tượng sửa
- **Then** quay về màn nhập SĐT mới, ô trống, nút "Lưu số điện thoại mới" bật, không có nút Zalo
- **And** bấm "Lưu số điện thoại mới" khi ô trống thì hiện lỗi validate, không gửi OTP
- **And** bỏ ngang thì SĐT tài khoản không đổi; nhập số đúng + OTP đúng thì SĐT tài khoản đổi sang số mới.
- **Trạng thái:** Confirmed (ticket US2 tiêu chí 3; checklist Flow 06, Flow 11).

### AC-106 — Quy tắc ẩn email
- **Given** người dùng vào màn OTP email từ Đăng ký, Đăng nhập (kể cả "Đăng nhập bằng OTP" từ màn mật khẩu), Ứng tuyển, Quên mật khẩu, Xác thực email, Đổi email, Lưu hồ sơ với email cần xác thực
- **When** màn OTP hiển thị
- **Then** phần trước @ có từ 5 ký tự trở lên: giữ 4 ký tự đầu + `***` + 1 ký tự cuối, phần trước @ hiển thị luôn 8 ký tự (`thanhtruong@gmail.com` → `than***g@gmail.com`, `thanh@gmail.com` → `than***h@gmail.com`)
- **And** phần trước @ dưới 5 ký tự: giữ nguyên rồi thêm `***` (`hanh@gmail.com` → `hanh***@gmail.com`, `h@gmail.com` → `h***@gmail.com`)
- **And** domain giữ nguyên đầy đủ; ký tự đặc biệt (`. _ - +`) và chữ hoa được tính như ký tự thường.
- **Trạng thái:** Confirmed (ticket US3; checklist Flow 12, 13, 15–17). Xem Q-017-01 về ví dụ `hanh***@gmail` trong ticket.

### AC-107 — SĐT / email giữ dạng ẩn ở mọi trạng thái màn OTP và không lộ qua cách khác
- **Given** màn OTP đang hiện SĐT / email đã ẩn
- **When** người dùng nhập sai OTP, OTP hết hạn, bấm "Gửi lại", đổi kênh, reload trang, bấm Back hoặc đóng rồi mở lại popup
- **Then** SĐT / email không bao giờ hiện đầy đủ; reload hoặc Back thì quay về màn nhập SĐT trống, không tự gửi OTP
- **And** giá trị đầy đủ không lộ qua copy, tooltip, aria-label hay nội dung trang của màn OTP.
- **Trạng thái:** Confirmed (checklist Flow 20, 21, 23).

### AC-108 — Ngoài màn OTP, dữ liệu không bị ẩn nhầm
- **Given** người dùng đã xác thực OTP thành công
- **When** mở Hồ sơ cá nhân, Quản lý tài khoản, form Ứng tuyển, CV
- **Then** SĐT / email hiển thị đầy đủ như trước ticket
- **And** giá trị gửi lên API (xác thực, ứng tuyển) là giá trị đầy đủ; event Verification Started / Completed / `otp_channel_switched` không đổi.
- **Trạng thái:** Confirmed (checklist Flow 26, 27).

## 3. Quy tắc và giá trị

| Trường hợp | Kỳ vọng | Test case |
|---|---|---|
| `0912345678` | `091****678` | TC-212, TC-213, TC-218 |
| `0312345678`, `0561234567`, `0701234567`, `0812345678`, `0900000000` | `031****678`, `056****567`, `070****567`, `081****678`, `090****000` | TC-218 |
| Kênh SMS, đổi kênh, Zalo bị tắt | Kênh đúng, SĐT vẫn ẩn | TC-213, TC-219, TC-220 |
| Bấm sửa trên màn OTP | Màn nhập SĐT trống, nút bật | TC-221, TC-222 |
| Nhập lại số cũ khi OTP còn hiệu lực | "Yêu cầu đã tồn tại…", nút tắt | TC-223 |
| Sửa ở luồng Thay đổi SĐT | Ô trống, "Lưu số điện thoại mới" bật | TC-224 |
| Email ≥ 5 ký tự trước @ (5, 6, 11, 30+) | 4 đầu + `***` + 1 cuối | TC-225, TC-226 |
| Email < 5 ký tự trước @ (4, 2, 1) | giữ nguyên + `***` | TC-226 |
| Leadform | Không ẩn, giữ như cũ | TC-229 |
| Màn ngoài OTP | Hiện đầy đủ | TC-230 |

## 4. Open questions

- [ ] Q-017-01 (PO): ví dụ trong ticket ghi `hanh@gmail.com` → `hanh***@gmail` (thiếu `.com`), trong khi quy tắc chung là giữ nguyên domain và checklist QA ghi `hanh***@gmail.com`. Requirement này theo `hanh***@gmail.com`; cần PO sửa ví dụ trong ticket.
- [ ] Q-017-02 (QA): ticket chỉ ghi email dưới 5 ký tự "chèn \*\*\* vào cuối email" — hiểu là cuối phần trước @. Checklist Flow 16 đã PASS theo cách hiểu này.
