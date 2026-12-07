---
id: REQ-020
title: Cài đặt thông báo hợp nhất theo nhóm và kênh (JS-8779 Centralized Notification)
status: Confirmed
version: 1.0
risk: high
owner: PO / QA
test_cases: test-cases/REQ-020-cai-dat-thong-bao-tap-trung.md
---

# REQ-020 — Cài đặt thông báo hợp nhất (Centralized Notification)

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-020 |
| Phiên bản | 1.0 (04/12/2026) |
| Vai trò | Ứng viên đã đăng nhập |
| Nền tảng | Desktop + Mobile Web (Mobile App có bottom sheet riêng — ngoài phạm vi repo này) |
| Nguồn tài liệu | Epic JS-8862; Jira JS-8779 [FE] Centralized Notification — Ready to release, checklist 25 mục Completed; BE JS-8974/8976/8977/8978; đồng bộ unsubscribe JS-9106, JS-9125 |
| Liên quan | REQ-019 (section "Thông báo việc làm đã lưu"), REQ-005 (menu tài khoản) |
| Trạng thái tổng thể | Confirmed; automation TC-236 → TC-238 (Desktop) |

## 1. Tổng quan

Một trang "Cài đặt thông báo" (`/cai-dat-thong-bao.html`) thay cho 3 section rời trước đây. Mỗi nhóm
thông báo có một selector với switch theo kênh (Email, Ứng dụng); bật/tắt lưu ngay ở cấp tài khoản và
áp dụng cho mọi nền tảng. Hủy đăng ký từ email chỉ tắt kênh Email của nhóm đó.

## 2. Acceptance criteria

### AC-117 — Lối vào và cấu trúc trang
- **Given** ứng viên đã đăng nhập
- **When** chọn avatar > "Hỗ trợ và thông báo" > "Cài đặt thông báo" (đổi tên từ "Cài đặt thông báo qua Email")
- **Then** mở trang Cài đặt thông báo có điều hướng 3 mục: "Thông báo việc làm đã lưu", "Thông báo từ hệ thống", "Nhà tuyển dụng đang theo dõi", mỗi mục có section tương ứng
- **And** section "Thông báo từ hệ thống" có 11 nhóm, label mặc định theo kênh hỗ trợ: nhóm 1–3 "Ứng dụng, Email"; nhóm 4–9 chỉ "Email"; nhóm 10–11 chỉ "Ứng dụng".
- **Trạng thái:** Confirmed (checklist Entry, US1 Groups; quan sát QC 04/12/2026 với tài khoản mới).

### AC-118 — Bật/tắt lưu ngay, label theo tổ hợp kênh
- **Given** selector của một nhóm đang mở
- **When** bật/tắt switch "Thông báo qua Email" hoặc "Thông báo qua Ứng dụng"
- **Then** thay đổi lưu ngay (`POST /communication-settings/notification-settings` với `notification_id`, `channel_id`, `enabled`), độc lập theo kênh và theo nhóm
- **And** label hiển thị "Ứng dụng, Email" / "Ứng dụng" / "Email" / "Tắt thông báo" đúng tổ hợp, giữ nguyên sau khi tải lại trang.
- **Trạng thái:** Confirmed (US1 tiêu chí 2–5; checklist US1 Label, Toggle).

### AC-119 — Lưu thất bại thì quay về trạng thái cũ
- **Given** API lưu cài đặt lỗi (5xx / mất mạng)
- **When** ứng viên bật/tắt một kênh
- **Then** toggle và label trở về trạng thái trước đó; Desktop hiện toast "Đã có lỗi xảy ra, vui lòng thử lại sau."; Mobile Web hiện pop-up lỗi
- **And** cài đặt trên server không đổi.
- **Trạng thái:** Confirmed cho Desktop (US3; quan sát QC 04/12/2026: selector đóng lại, label giữ nguyên). Mobile Web pop-up: Pending Q3 trên ticket.

## 3. Ngoài phạm vi automation (đã PASS thủ công trong checklist)

- Scroll-spy / anchor navigation, responsive, cross-browser.
- Đồng bộ Desktop ↔ Mobile Web ↔ App, hủy đăng ký từ email (US2, JS-9106), user không có email / chưa cài App (US4, US5), migration giá trị cũ, tracking `toggle_notification_setting`.
