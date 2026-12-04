---
id: REQ-019
title: Tạo thông báo việc làm (job alert) từ trang tìm kiếm (JS-8826, JS-9156, JS-9104)
status: Confirmed
version: 1.0
risk: high
owner: PO / QA
test_cases: test-cases/REQ-019-job-alert-tu-trang-tim-kiem.md
---

# REQ-019 — Tạo thông báo việc làm từ trang tìm kiếm

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-019 |
| Phiên bản | 1.0 (04/12/2026) |
| Vai trò | Ứng viên đã đăng nhập (khách bấm tạo alert → đăng nhập: xem REQ-015 AC-090) |
| Nền tảng | Desktop + Mobile Web |
| Nguồn tài liệu | Jira JS-8826 Job Alert (Centralized) — Released, checklist 22 mục; JS-9156 Optimize loading/disabled button — Released, checklist 13 mục; JS-9104 Bug lọc xã/phường mất địa điểm — Ready to release; JS-8937 bật lại save job alert khi chọn tới 5 tỉnh |
| Liên quan | REQ-015 (section "Nhận thông báo" cuối danh sách), REQ-020 (danh sách alert trong Cài đặt thông báo) |
| Trạng thái tổng thể | Confirmed; automation TC-234, TC-235 |

## 1. Tổng quan

Một data model Job Alert dùng chung Web / Mobile Web / App. Từ trang tìm kiếm, ứng viên bấm
"+ Tạo thông báo việc làm" để lưu bộ lọc hiện tại thành alert; mọi alert quản lý tập trung ở trang
Cài đặt thông báo (REQ-020).

## 2. Acceptance criteria

### AC-113 — Tạo alert theo bộ lọc với giá trị mặc định
- **Given** ứng viên đã đăng nhập, đang xem kết quả tìm kiếm có ít nhất một tiêu chí, bộ lọc chưa được lưu
- **When** bấm "+ Tạo thông báo việc làm"
- **Then** alert được lưu theo đúng bộ lọc với Email = bật, Ứng dụng = bật, tần suất 2 ngày/lần
- **And** khu vực nút chuyển thành "Đã lưu tìm kiếm" kèm "2 ngày một lần", toast "Đã lưu tìm kiếm", "Tìm kiếm đã lưu (N)" tăng 1.
- **Trạng thái:** Confirmed (JS-8826 US1; quan sát QC 04/12/2026: `POST /seeker/fe/api/v1/seeker-job-alert/save` body `frequency: 2, is_email_enable: 1, is_app_enable: 1`).

### AC-114 — Chống bấm trùng khi đang lưu
- **Given** request lưu đang xử lý (mạng chậm)
- **When** ứng viên bấm thêm vào nút (chuột, bàn phím)
- **Then** nút hiện spinner, bị khoá (`disabled`, `aria-busy="true"`), chỉ có đúng 1 request lưu và 1 alert được tạo.
- **Trạng thái:** Confirmed (JS-9156 Flow 01, 02).

### AC-115 — Bộ lọc đã lưu không tạo trùng
- **Given** bộ lọc hiện tại trùng hoàn toàn một alert đã có
- **When** ứng viên mở lại trang kết quả với bộ lọc đó
- **Then** hiện trạng thái "Đã lưu tìm kiếm", không có nút tạo, số alert không đổi. Alert chồng lấn (khác tiêu chí) vẫn được tạo.
- **Trạng thái:** Confirmed (JS-8826 US2; JS-9156 Flow 09).

### AC-116 — Alert giữ địa điểm xã/phường
- **Given** ứng viên lọc theo xã/phường (tỉnh sau sáp nhập hoặc quận/huyện cũ)
- **When** tạo alert
- **Then** `search_context` gửi lên giữ danh sách xã/phường (`district_ids`) cùng từ khoá, alert không thành "toàn quốc"
- **And** danh sách alert hiển thị chip địa điểm dạng "TP.HCM (2 xã/phường)".
- **Trạng thái:** Confirmed — lỗi JS-9104 đã sửa trên QC (04/12/2026: body chứa `district_ids: [220003430, 220003429]`, card hiện "TP.HCM (2 xã/phường)"). Q2 của bug (lưu cả tỉnh hay chỉ xã/phường) — FE gửi `district_ids`, không gửi `province_ids`.

## 3. Ngoài phạm vi automation (đã PASS thủ công trong checklist)

- Giới hạn 10 alert / tài khoản (alert thứ 11 xoá alert cũ nhất), đổi tần suất, bật/tắt kênh từng alert, phân trang 5 alert/trang (JS-8826 US3–US5).
- Lỗi API khi lưu, phím Enter/Space, guest bấm tạo, race giữa 2 nút (JS-9156 Flow 04–08); Mobile Web (Flow 03, 10).
- Bật lại lưu alert khi lọc tới 5 tỉnh / tỉnh mới (JS-8937).
