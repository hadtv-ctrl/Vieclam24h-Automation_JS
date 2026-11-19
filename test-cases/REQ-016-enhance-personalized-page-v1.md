# Test case — REQ-016 Enhance Personalized page v1.0 (JS-8838)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-203 | AC-093 | Khách vãng lai tìm kiếm có filter mức lương không thấy nudge Job Goal | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-204 | AC-093 | Người dùng đã đăng nhập chỉ tìm theo từ khoá (không dùng filter Địa điểm/Lương/Ngành) không thấy nudge | P2 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-205 | AC-094 | Người dùng có Job Goal trống Lương, filter mức lương thì nudge hỏi Lương điền sẵn đúng khoảng lương, sau job card thứ 5 | P0 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-206 | AC-094 | Filter cả Địa điểm và Lương khi Job Goal trống thì nudge chỉ hỏi Địa điểm (ưu tiên Địa điểm > Lương) | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-207 | AC-095 | Lưu nudge Lương thì nudge biến mất, không hỏi lại, và Personalized page vào thẳng job list không cần mini-onboarding | P0 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-208 | AC-096 | CTA "Xem thêm" ở Việc làm gợi ý trang Việc làm đã lưu dẫn về Personalized page, user 0/3 data làm mini-onboarding từ Khu vực | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-209 | AC-096 | CTA "Xem thêm" ở Việc làm gợi ý trang Việc làm đã ứng tuyển dẫn về Personalized page, user 0/3 data làm mini-onboarding từ Khu vực | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |

Thứ tự mini-onboarding mới (US-5) được kiểm qua các test case của REQ-008 AC-024 (TC-095, TC-098…TC-103, TC-106, Desktop + Mobile Web): helper assert nhãn "1/3 - Khu vực", "2/3 - Mức lương", "3/3 - Vị trí công việc" ở từng bước.

## Chi tiết

Chung cho mọi TC:
- **Môi trường:** QC, Desktop 1920.
- **Tài khoản:** ứng viên mới đăng ký qua API cho từng test (Job Goal trống 0/3), đăng nhập qua `authenticatedUser`.
- **Dữ liệu:** `data/enhancePersonalizedData.json` — `q=nhân viên`, `salary_range=5` (= "10 - 15 triệu"), trang SEO TP.HCM `/viec-lam-ho-chi-minh-p122.html`.

### TC-203 — Khách không thấy nudge

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở kết quả tìm kiếm có filter mức lương 10 - 15 triệu | Không có block "Đồng ý lưu" / câu hỏi Job Goal trong danh sách |

### TC-204 — Chỉ từ khoá thì không có nudge

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên 0/3 tìm "nhân viên" không kèm filter | Không có nudge |

### TC-205 — Nudge Lương

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên 0/3 tìm "nhân viên" + mức lương 10 - 15 triệu | Đúng 1 nudge "Đây là mức lương bạn mong muốn?" chứa "10 - 15 triệu", nút "Đồng ý lưu" |
| 2 | Đếm job card đứng trước nudge | Đúng 5 job card |

### TC-206 — Ưu tiên Địa điểm

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên 0/3 mở kết quả TP.HCM + mức lương 10 - 15 triệu | Đúng 1 nudge "Thường xuyên tìm việc ở những khu vực này?" chứa "TP.HCM"; không có nudge Lương |

### TC-207 — Lưu nudge Lương

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên 0/3 thấy nudge Lương | — |
| 2 | Bấm "Đồng ý lưu" | API `POST user-profile` thành công; nudge biến mất; URL không đổi |
| 3 | Mở lại cùng kết quả tìm kiếm | Không còn nudge |
| 4 | Mở Personalized page | Job list hiển thị, không có "1/3 - Khu vực" / "Nhập thông tin để mở khóa danh sách" |

### TC-208, TC-209 — CTA "Xem thêm"

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên 0/3 mở trang Việc làm đã lưu (TC-208) / đã ứng tuyển (TC-209) | Section "Việc làm gợi ý" có link "Xem thêm" trỏ `/viec-lam-danh-rieng-cho-ban.html` |
| 2 | Bấm "Xem thêm" | Chuyển tới Personalized page; mini-onboarding hiện ở bước "1/3 - Khu vực" |
