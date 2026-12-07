---
id: REQ-007
title: Tìm kiếm việc làm qua trợ lý Chop AI chatbot
status: Confirmed
version: 1.2
risk: medium
owner: QA
test_cases: test-cases/REQ-007-tim-viec-qua-chop-ai-chatbot.md
---

# REQ-007 — Tìm kiếm việc làm qua trợ lý Chop AI chatbot

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-007 |
| Phiên bản | 1.2 — 19/11/2026: thêm AC-097, AC-098 (regression JS-9033, JS-9023) |
| Vai trò | Người tìm việc đã đăng nhập hoặc khách vãng lai |
| Nguồn dựng | Automation hiện có, dựng ngược theo AI_PROMPTS.md mục 3.4 |
| Trạng thái tổng thể | Confirmed |

## Bối cảnh nghiệp vụ

Hệ thống cung cấp trợ lý ảo thông minh Chop AI Chatbot cho phép người tìm việc tìm kiếm cơ hội nghề nghiệp thông qua giao diện tương tác hội thoại tự nhiên:
- Khởi chạy chatbot từ trang tìm kiếm việc làm.
- Nhập từ khóa ngành nghề, vị trí mong muốn trực tiếp vào ô chat.
- Lựa chọn tỉnh thành và mức lương khởi điểm từ các phản hồi gợi ý của bot.
- Xem số lượng việc làm phù hợp và mở danh sách chi tiết (Job Drawer).
- Tinh chỉnh bộ lọc linh hoạt: ngành nghề, khu vực quận huyện, mức lương và số năm kinh nghiệm.
- Xem chi tiết việc làm được gợi ý trực tiếp trong chatbot.

## Acceptance criteria

### AC-022 — Tìm kiếm, lọc và xem việc làm qua trợ lý Chop AI chatbot

**Given** tôi đang ở trang tìm kiếm việc làm và mở giao diện Chop AI chatbot
**When** tôi nhập từ khóa tìm việc, chọn tỉnh thành và mức lương khởi điểm
**Then** chatbot hiển thị số lượng công việc phù hợp và cho phép mở danh sách việc làm gợi ý
**And** tôi có thể áp dụng, thay đổi hoặc xóa các bộ lọc về ngành nghề, khu vực, mức lương và kinh nghiệm
**And** tôi có thể xem chi tiết việc làm trong modal và quay trở về trang chủ

- Trạng thái: Confirmed — spec kiểm chứng hiển thị kết quả và các bộ lọc.
- Ràng buộc quan sát được: các câu hỏi trắc nghiệm đã trả lời trong lịch sử chat sẽ bị vô hiệu hóa, tương tác bộ lọc được thực hiện qua thanh công cụ hoặc modal riêng biệt.
- Nguồn: tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js

### AC-027 — Câu mẫu Chớp Web hiển thị đúng theo cấu hình admin (khách vãng lai)

**Given** admin đã cấu hình danh sách câu mẫu `seeker_chatbot_default_prompts` (mảng 3–5 phần tử `slot_key` + `text`)
**When** khách vãng lai mở trang chủ, xem floating panel, mở dialog "Hỏi Chớp" và bấm vào ô tìm kiếm
**Then** cả 3 nơi hiển thị đúng 3 câu đầu của cấu hình, đúng nội dung và đúng thứ tự

- Trạng thái: Confirmed (JS-8786, QC 2026-11-04/05), áp dụng cho Desktop và Mobile Web.
- Ràng buộc: cấu hình mới áp dụng ở lần tải trang kế tiếp, trễ tối đa 5 phút do cache phía server (đo được khoảng 40–66 giây).
- Nguồn: tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js, tests/e2e/mobile-web/chop-web-cau-mau-theo-config-bdd.mobile.spec.js

### AC-028 — Gửi câu mẫu từ floating panel tới Chớp

**Given** khách vãng lai đang xem floating panel ở trang chủ
**When** khách chọn một câu mẫu (câu được điền vào ô nhập), gửi đi và đăng nhập khi trang Chớp yêu cầu
**Then** hội thoại Chớp chứa đúng câu mẫu khách đã chọn

- Trạng thái: Confirmed (JS-8784/8785).
- Ràng buộc: khách gửi câu hỏi được chuyển tới trang Chớp (`chat_entry`) và phải đăng nhập; câu hỏi được giữ lại và gửi sau khi đăng nhập.
- Nguồn: tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js

### AC-029 — Câu mẫu dự phòng theo slot khi job goal thiếu tiêu chí

**Given** ứng viên đã đăng nhập, có job goal có tỉnh thành và ngành nghề nhưng mức lương "Thoả thuận"
**When** ứng viên mở dialog "Hỏi Chớp"
**Then** hai chip đầu được cá nhân hoá theo job goal và chip lương dùng câu đầu tiên có `slot_key = salary_min` trong cấu hình

- Trạng thái: Confirmed (JS-8786; PO xác nhận định dạng chip ở B15).
- Nguồn: tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js

### AC-097 — Job title viết hoa trùng title gợi ý không tạo bản trùng trong filter Occupation (JS-9033)

**Given** người dùng đã đăng nhập tìm việc trong Chớp với job title viết HOA (vd. "KẾ TOÁN NỘI BỘ")
**When** người dùng mở danh sách kết quả và filter Occupation
**Then** chip Occupation chỉ hiển thị title chuẩn trong list gợi ý của API ("Kế toán nội bộ"), không có "+1"
**And** trong panel Occupation chỉ có đúng 1 title được chọn, không có thêm bản viết HOA do người dùng nhập (so sánh không phân biệt hoa/thường).

- Trạng thái: Confirmed (QC 19/11/2026; bug JS-9033 đã fix, verify trên MR-802 ngày 17/11/2026).
- Nguồn: tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js (TC-210)

### AC-098 — Xoá job title trong filter Occupation thì không cho Áp dụng (JS-9023)

**Given** filter Occupation đang có job title từ câu tìm kiếm
**When** người dùng xoá job title trong panel Occupation
**Then** nút "Áp dụng" bị disabled; muốn bỏ lọc theo job title chỉ có thể bấm "Xoá bộ lọc".

- Trạng thái: Confirmed (QC 19/11/2026; trước fix, bấm Áp dụng vẫn lọc theo job title cũ).
- Nguồn: tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js (TC-211)

### AC-126 — Chatbot không tìm thấy việc làm phù hợp

**Given** tôi đang trò chuyện với Chop AI chatbot
**When** tôi nhập tiêu chí không có việc làm nào khớp
**Then** chatbot báo không có kết quả phù hợp thay vì hiển thị danh sách rỗng

- Trạng thái: Needs confirmation — nội dung gợi ý tiếp theo.
- Test case: TC-253 (bổ sung 2026-12-04, chưa automation).

### AC-127 — Ứng tuyển trực tiếp từ Job Drawer của chatbot

**Given** chatbot đã trả về danh sách việc làm và tôi đã đăng nhập
**When** tôi mở chi tiết một việc trong Job Drawer và ứng tuyển
**Then** đơn được nộp và xuất hiện trong Việc làm đã ứng tuyển

- Trạng thái: Needs confirmation.
- Test case: TC-254 (bổ sung 2026-12-04, chưa automation).

## Nghiệp vụ và độ phủ Automation

| Nhánh nghiệp vụ | Tình trạng | Test Case / Ghi chú |
|---|---|---|
| Tìm kiếm, lọc và xem việc làm qua Chop AI chatbot | **Đã phủ** | AC-022 (tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js) |
| Hiển thị & cuộn phân trang danh sách việc làm (Infinite Scroll) | **Đã phủ** | TC-049 (tests/e2e/desktop/kiem-thu-hien-thi-va-dieu-huong-phan-trang-danh-sach-viec-la.spec.js) |
| Quản lý vòng đời & tính toàn vẹn phiên hội thoại Chatbot | **Đã phủ** | TC-050 (tests/e2e/desktop/kiem-thu-quan-ly-vong-doi-va-tinh-toan-ven-phien-hoi-thoai-c.spec.js) |
| Tìm kiếm việc làm theo tỉnh thành | **Đã phủ** | tests/e2e/desktop/job_search_by_cities-bdd.spec.js |
| Lọc nâng cao chi tiết việc làm (Lương, kinh nghiệm, cấp bậc) | **Đã phủ** | tests/e2e/desktop/job_search_filter_detail-bdd.spec.js |
| Chatbot không tìm thấy việc làm phù hợp | Có test case, chưa automation | TC-253 (AC-126) — Kiểm tra hiển thị empty state khi từ khóa không có kết quả |
| Câu mẫu Chớp Web theo cấu hình admin (floating panel, Hỏi Chớp, dropdown tìm kiếm) | **Đã phủ** | AC-027, AC-028, AC-029 (TC-107..TC-109) |
| Filter Occupation: job title khác hoa/thường, xoá job title rồi Áp dụng | **Đã phủ** | AC-097, AC-098 (TC-210, TC-211) — regression JS-9033, JS-9023 |
| Ứng tuyển trực tiếp từ trong danh sách bot | Có test case, chưa automation | TC-254 (AC-127) — Luồng bấm nút apply ngay trong Job Drawer của bot |

## Open questions

1. Có giới hạn số lượng tin hiển thị trong Job Drawer của chatbot không? — **Đã chốt (Hà Đinh, 2026-09-21):** không, hiển thị hết số lượng như chatbot trả về nhưng có chia page (hiện thực trên web QC là cơ chế Infinite Scroll khi cuộn danh sách).
2. Chatbot có lưu lại phiên hội thoại sau khi đóng cửa sổ hay không? — **Đã chốt (Hà Đinh, 2026-09-21):** Return (< 24h): User returns within 24 hours -> Resume the previous conversation flow directly (preserve Chat History, Active Target, and Maturity Score).

Return (> 24h): User returns after 24 hours -> The previous session is considered expired and discarded. Show the Onboarding Starting Screen with fresh suggestions. The expired session history is NOT shown or resumable.
