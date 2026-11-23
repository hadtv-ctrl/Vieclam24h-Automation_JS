---
id: REQ-016
title: Enhance Personalized page v1.0 – nudge Job Goal trên Search, CTA Xem thêm, đổi thứ tự mini-onboarding (JS-8838)
status: Confirmed
version: 1.0
risk: medium
owner: PO / QA
test_cases: test-cases/REQ-016-enhance-personalized-page-v1.md
---

# REQ-016 — Enhance Personalized page v1.0 (JS-8838)

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-016 |
| Phiên bản | 1.0 (19/11/2026) |
| Vai trò | Khách vãng lai; ứng viên đã đăng nhập (0/3 hoặc ≥ 1/3 data Job Goal) |
| Nền tảng | Desktop + Mobile Web (automation nudge/CTA: Desktop; thứ tự mini-onboarding: Desktop + Mobile Web) |
| Nguồn tài liệu | Jira JS-8838 (FE JS-8960, tracking JS-9011, BE JS-9022); Confluence "Enhance Personalized page - V1.0" v5; checklist + câu hỏi confirm tại `D:\_checklist_tc_jira_N_ReleaseNote\tasks\JS-8838` |
| Liên quan | REQ-008 AC-024 (thứ tự mini-onboarding đã cập nhật theo US-5) |
| Trạng thái tổng thể | Confirmed cho các AC có assertion trên QC 19/11/2026 |

## 1. Tổng quan

Bản nâng cấp tăng lượt vào Personalized page và tỉ lệ hoàn thành mini-onboarding:

- **US-1** CTA từ trang "Việc làm phù hợp với bạn" về Personalized page.
- **US-2** Nudge câu hỏi Job Goal trong danh sách kết quả tìm kiếm, điền sẵn giá trị user vừa filter, lưu bằng 1 lần bấm "Đồng ý lưu".
- **US-3** CTA "Xem thêm" ở section "Việc làm gợi ý" của trang Quản lý việc làm.
- **US-4** Dòng chú thích lý do gợi ý dưới tên section gợi ý.
- **US-5** Đổi thứ tự mini-onboarding: Khu vực → Mức lương → Vị trí công việc (ghi tại REQ-008 AC-024).

Wording nudge thực tế trên QC: Địa điểm — "Thường xuyên tìm việc ở những khu vực này?" ("Bạn đã xem việc ở TP.HCM…"); Lương — "Đây là mức lương bạn mong muốn?" ("Lưu thông tin mức lương 10 - 15 triệu…"); nút "Đồng ý lưu".

## 2. Acceptance criteria

### AC-093 — Ai thấy nudge Job Goal
- **Given** một lượt tìm kiếm
- **When** người tìm kiếm là khách vãng lai, hoặc là người đã đăng nhập nhưng không dùng filter Địa điểm / Lương / Ngành
- **Then** danh sách kết quả không có nudge câu hỏi Job Goal (US-2 tiêu chí 1, tiêu chí 2).
- **Trạng thái:** Confirmed.

### AC-094 — Nudge hỏi 1 câu theo thứ tự ưu tiên, điền sẵn giá trị filter, sau job card thứ 5
- **Given** người dùng đã đăng nhập, data tương ứng trong Job Goal đang trống
- **When** người dùng tìm kiếm có filter mức lương (hoặc tỉnh thành)
- **Then** nudge hỏi đúng loại data, điền sẵn đúng giá trị vừa filter (vd. "10 - 15 triệu", "TP.HCM") và người dùng không sửa được giá trị (US-2 tiêu chí 5)
- **And** filter cả Địa điểm và Lương thì chỉ hỏi Địa điểm — mỗi lần 1 câu, ưu tiên Địa điểm > Lương > Ngành (US-2 tiêu chí 4)
- **And** nudge là một block riêng nằm ngay sau job card thứ 5 của trang (US-2 tiêu chí 7).
- **Trạng thái:** Confirmed cho Lương và Địa điểm trên Desktop. Câu hỏi Ngành chưa automation (wording chưa xác định, trang SEO ngành chưa thấy nudge — Q-016-01).

### AC-095 — Sau khi lưu nudge
- **Given** người dùng 0/3 data đang thấy nudge hỏi Lương
- **When** người dùng bấm "Đồng ý lưu"
- **Then** câu trả lời được lưu ngay (API user-profile trả thành công), nudge biến mất tại chỗ, không chuyển trang
- **And** tìm kiếm lại với cùng filter thì không hỏi lại câu đó (US-2 tiêu chí 9)
- **And** vào Personalized page thấy job list ngay, không phải làm mini-onboarding (US-2 tiêu chí 10).
- **Trạng thái:** Confirmed.

### AC-096 — CTA "Xem thêm" ở trang Quản lý việc làm dẫn về Personalized page
- **Given** người dùng đã đăng nhập ở trang Việc làm đã lưu hoặc Việc làm đã ứng tuyển
- **When** người dùng bấm "Xem thêm" ở section "Việc làm gợi ý"
- **Then** Personalized page mở ra; user 0/3 data bắt buộc làm mini-onboarding, bước đầu tiên là "1/3 - Khu vực" (US-3 tiêu chí 1–2).
- **Trạng thái:** Confirmed cho 2 trang. Trang Chờ ứng tuyển / NTD xem hồ sơ chờ PO chốt scope (Q2 checklist).

## 3. Quy tắc và giá trị

| Trường hợp | Kỳ vọng | Test case |
|---|---|---|
| Khách có filter lương | Không có nudge | TC-203 |
| Đã đăng nhập, chỉ từ khoá | Không có nudge | TC-204 |
| Đã đăng nhập 0/3, filter lương | Nudge Lương "10 - 15 triệu" sau card thứ 5 | TC-205 |
| Đã đăng nhập 0/3, filter tỉnh + lương | Chỉ nudge Địa điểm "TP.HCM" | TC-206 |
| Lưu nudge Lương | Nudge biến mất, không hỏi lại, Personalized page bỏ qua mini-onboarding | TC-207 |
| "Xem thêm" trang Việc làm đã lưu / đã ứng tuyển | Personalized page, mini-onboarding từ "1/3 - Khu vực" | TC-208, TC-209 |
| Thứ tự mini-onboarding Khu vực → Lương → Vị trí | Xem REQ-008 AC-024 | TC-095, TC-098…TC-103, TC-106 |

## 4. Open questions

- [ ] Q-016-01 (PO/Dev): nudge Ngành — trang SEO ngành `/viec-lam-ke-toan-o17.html` với user 0/3 không hiện nudge Ngành trên QC 19/11/2026, trong khi video Dev có (Q9 checklist). Rule và wording câu hỏi Ngành cần xác nhận trước khi automation.
- [ ] Q-016-02 (PO): US-1 — URL trang "Việc làm phù hợp với bạn" (mở từ email) chưa có trong tài liệu nên CTA US-1 chưa automation.
- [ ] Q-016-03 (PO): US-4 — dòng chú thích lý do gợi ý (vị trí, text final, fallback) chưa chốt (Q5 checklist), chưa automation.
- [ ] Q-016-04 (QA): tracking JS-9011 (`view_nudge_search`, `click_button_save_nudge`, `click_button_next_onboarding` step theo thứ tự mới) chưa automation.
