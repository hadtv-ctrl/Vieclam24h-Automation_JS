---
id: REQ-015
title: Smart login nudge Round 1 – card việc vừa xem ở trang chủ và section bật thông báo cuối danh sách việc (JS-8944)
status: Confirmed
version: 1.0
risk: high
owner: PO / QA
test_cases: test-cases/REQ-015-smart-login-nudge-trang-chu-va-tim-kiem.md
---

# REQ-015 — Smart login nudge Round 1 (Home & Search) (JS-8944)

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-015 |
| Phiên bản | 1.0 (19/11/2026) |
| Vai trò | Khách vãng lai; ứng viên đã đăng nhập |
| Nền tảng | Điểm chạm 1: chỉ Desktop web (Q9 chốt 17/11/2026). Điểm chạm 2: Desktop + Mobile Web |
| Nguồn tài liệu | Jira JS-8944 (subtask FE JS-9008, tracking JS-9036); Confluence "Smart login nudge - Round 1 - Trang Home và Search" v7 (17/11/2026); Figma handoff node 17642:80208; checklist + câu hỏi confirm tại `D:\_checklist_tc_jira_N_ReleaseNote\tasks\JS-8944` |
| Ngoài phạm vi | Mobile app; tooltip gợi ý Lưu job (Round 3, JS-8994); sticky bar / AB test (Round 2) |
| Trạng thái tổng thể | Confirmed cho các AC có assertion trên QC 19/11/2026; các mục còn chờ PO ghi ở Open questions |

## 1. Tổng quan

Nhiều khách tìm việc, xem JD mà không đăng nhập. Round 1 thêm hai điểm chạm gắn lời mời đăng nhập với giá trị cụ thể:

1. **Card việc vừa xem** thay nội dung mặc định của login section trên banner trang chủ, dẫn tới đăng nhập rồi vào trang Việc làm dành riêng cho bạn (Personalized page).
2. **Section bật thông báo** "Chưa tìm thấy việc làm ưng ý?" + nút "Nhận thông báo" cuối danh sách kết quả tìm kiếm, tạo job alert theo bộ lọc đang tìm (khách phải đăng nhập trước).

**Lượt xem hợp lệ** (định nghĩa chung): ở trang Job detail ít nhất 20 giây khi tab đang hiển thị **và** đã lướt tới khối "Địa điểm làm việc". Trang chỉ đếm thời gian khi khối đã vào viewport; lượt xem được lưu trên thiết bị (không theo tài khoản).

Wording thực tế theo Figma (khác Confluence, Q1): tiêu đề card "Bạn quan tâm tới việc làm này?", nút "Đăng nhập để xem việc làm tương tự".

## 2. Acceptance criteria

### AC-084 — Xem hợp lệ một job thì login section trang chủ hiện card việc vừa xem
- **Given** khách vãng lai chưa có job nào đạt lượt xem hợp lệ trên thiết bị
- **When** khách ở Job detail đủ 20 giây sau khi lướt tới khối "Địa điểm làm việc" rồi quay lại trang chủ
- **Then** login section thay nội dung mặc định bằng card gồm tiêu đề "Bạn quan tâm tới việc làm này?", tên job, công ty, mức lương và nút "Đăng nhập để xem việc làm tương tự"
- **And** card hiển thị job có lượt xem hợp lệ gần nhất (US 1.1 tiêu chí 3, US 1.4 tiêu chí 3).
- **Trạng thái:** Confirmed (tên job khớp Job detail). Ngoại lệ quan sát: job của NTD cá nhân không được ghi nhận lượt xem hợp lệ — Q-015-01.

### AC-085 — Lượt xem chưa đủ điều kiện không tạo card
- **Given** khách mở Job detail
- **When** khách ở trang hơn 20 giây nhưng chưa lướt tới khối "Địa điểm làm việc" (hoặc đã lướt nhưng ở chưa đủ 20 giây)
- **Then** job không được tính lượt xem hợp lệ và không xuất hiện trên card; không có job hợp lệ nào thì login section giữ nội dung mặc định (US 1.1 tiêu chí 6).
- **Trạng thái:** Confirmed cho nhánh "chưa lướt tới khối"; nhánh "dưới 20 giây" và mốc biên 19/20 giây kiểm thủ công (cần đo thời gian chính xác).

### AC-086 — Bấm job trên card mở Job detail không cần đăng nhập, job đó không hiện lại
- **Given** card đang hiện job A
- **When** khách bấm vào job trên card
- **Then** Job detail của job A mở ra, không yêu cầu đăng nhập
- **And** job A bị ẩn khỏi card; không còn job hợp lệ nào thì login section về mặc định (US 1.2, US 1.4 tiêu chí 4–5).
- **Trạng thái:** Confirmed.

### AC-087 — Đăng nhập từ card chuyển tới Personalized page; từ login section mặc định thì ở lại trang chủ
- **Given** khách ở trang chủ
- **When** khách bấm "Đăng nhập để xem việc làm tương tự" trên card và đăng nhập thành công
- **Then** người dùng được chuyển tới trang Việc làm dành riêng cho bạn
- **And** nếu login section đang ở trạng thái mặc định (không có card), đăng nhập thành công thì người dùng ở lại trang chủ như flow hiện tại (US 1.3 tiêu chí 1–3).
- **Trạng thái:** Confirmed. Nhánh huỷ / OTP sai từ card (US 1.3 tiêu chí 3 thứ hai) kiểm thủ công.

### AC-088 — Người dùng đã đăng nhập không thấy card
- **Given** ứng viên đã đăng nhập
- **When** ứng viên xem hợp lệ một job rồi quay lại trang chủ
- **Then** trang chủ không có card việc vừa xem và không có login section của khách (US 1.1 tiêu chí 1, US 1.4 tiêu chí 1).
- **Trạng thái:** Confirmed.

### AC-089 — Quy tắc hiển thị section "Chưa tìm thấy việc làm ưng ý?"
- **Given** trang kết quả tìm kiếm có tiêu chí (từ khoá hoặc bộ lọc) và có kết quả
- **Then** section nằm ngay sau job card cuối cùng, trước khối phân trang, trên mọi trang kết quả, cho cả khách và người đã đăng nhập (US 2.1 tiêu chí 1–3)
- **And** không hiển thị khi trang không có kết quả (US 2.1 tiêu chí 4) hoặc không có tiêu chí tìm kiếm nào (Q11 chốt 17/11/2026).
- **Trạng thái:** Confirmed cho vị trí, trang 1–2 và trang không tiêu chí. Empty state kiểm thủ công: search trên QC là fuzzy, không có bộ lọc nào cho kết quả rỗng ổn định (TC-197).

### AC-090 — Khách bấm "Nhận thông báo" → đăng nhập → job alert được tạo, quay lại đúng trang kết quả
- **Given** khách đang xem một trang kết quả có bộ lọc (kể cả trang 2)
- **When** khách bấm "Nhận thông báo" và đăng nhập thành công bằng luồng đăng nhập hiện có
- **Then** người dùng quay lại đúng URL kết quả (từ khoá, bộ lọc, số trang)
- **And** job alert theo bộ lọc đó được tạo tự động (Tìm kiếm đã lưu tăng 1) và section ẩn với bộ lọc đã có alert (US 2.2 tiêu chí 1–4).
- **Trạng thái:** Confirmed cho số lượng alert; nội dung tiêu chí của alert trong trang quản lý Thông báo việc làm kiểm thủ công.

### AC-091 — Người dùng đã đăng nhập bấm "Nhận thông báo" tạo job alert ngay
- **Given** ứng viên đã đăng nhập, chưa có alert trùng bộ lọc
- **When** ứng viên bấm "Nhận thông báo"
- **Then** job alert được tạo ngay, không mở popup đăng nhập, không chuyển trang
- **And** đã có alert trùng tiêu chí thì section bật thông báo ẩn trên bộ lọc đó, kể cả sau khi tải lại (Q17 chốt 17/11/2026) (US 2.3).
- **Trạng thái:** Confirmed trên Desktop và Mobile Web.

### AC-092 — Huỷ đăng nhập sau khi bấm "Nhận thông báo" thì không tạo alert
- **Given** khách bấm "Nhận thông báo"
- **When** khách đóng popup đăng nhập, sau đó mới đăng nhập bằng nút ở header
- **Then** khách ở lại trang kết quả với bộ lọc giữ nguyên và không có job alert nào được tạo từ lần bấm đã huỷ (US 2.2 tiêu chí 5).
- **Trạng thái:** Confirmed.

## 3. Quy tắc và giá trị

| Trường hợp | Kỳ vọng | Test case |
|---|---|---|
| Xem hợp lệ 1 job (khách) | Card việc vừa xem ở trang chủ | TC-190 |
| Mở job > 20 giây nhưng chưa lướt tới "Địa điểm làm việc" | Không tính lượt xem, không có trên card | TC-191 |
| Bấm job trên card | Mở Job detail không cần đăng nhập; job ẩn khỏi card | TC-192 |
| Đăng nhập từ card | Chuyển tới Personalized page | TC-193 |
| Đăng nhập từ login section mặc định | Ở lại trang chủ | TC-194 |
| Đã đăng nhập | Không có card | TC-195 |
| Kết quả nhiều trang | Section sau job cuối, trước phân trang, trang 1 và 2 | TC-196 |
| Không có kết quả | Không có section | TC-197 (thủ công) |
| Không có tiêu chí | Không có section | TC-198 |
| Khách → đăng nhập từ section | Tạo alert, quay lại đúng trang | TC-199 |
| Đã đăng nhập (Desktop / Mobile Web) | Tạo alert ngay, section ẩn | TC-200, TC-202 |
| Huỷ đăng nhập rồi đăng nhập từ header | Không tạo alert | TC-201 |

## 4. Open questions

- [ ] Q-015-01 (PO/Dev): job 200820034 "Giám Sát Kinh Doanh" của NTD cá nhân "Cá Nhân Ái Ntd New 0792026" không được ghi nhận lượt xem hợp lệ dù đã lướt tới "Địa điểm làm việc" và mở > 45 giây; 7 job khác cùng trang kết quả đều được ghi nhận (QC 19/11/2026). Đây là rule loại trừ có chủ đích hay lỗi? Automation tạm loại NTD có tên bắt đầu "Cá Nhân" khi chọn job mẫu (`data/smartLoginNudgeData.json`).
- [ ] Q-015-02 (PO): các câu Q2–Q8, Q10, Q12–Q15 trong `questions_JS-8944.md` vẫn chờ trả lời (thứ tự 2 điều kiện, logout, guest apply, alert trùng / giới hạn, giữ số trang…). AC ở trên chỉ ghi hành vi đã quan sát được trên QC.
- [ ] Q-015-03 (QA): tracking JS-9036 (Job Clicked, Job Details Viewed, view_personalized_page, Save Search Click) chưa automation — đề xuất dùng `core/deep-testing/mixpanel-capture.js`.
