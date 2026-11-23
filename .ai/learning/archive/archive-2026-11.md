# Cold Archive


### [LEARN-027] Kiểm Thử Cơ Chế Phục Hồi HTTP 431 (?_restore=1), Cookie Bloat & Client URL Guard
- **Nguồn trích xuất:** Ticket JS-8865 (Fix HTTP 431 Request Header Or Cookie Too Large)
- **Role quan sát:** Senior Automation QA Engineer (Gate 4)
- **Quan sát & Nguyên tắc:**
  1. Với cơ chế self-healing URL dài qua `?_restore=1` và `sessionStorage`, kiểm thử tự động cần intercept tracking network để xác nhận 0 request analytics và assert `<meta name="robots" content="noindex, nofollow">` trên trang restore.
  2. Cookie bloat phòng ngừa bằng cách kiểm tra context cookies không tồn tại các cookie tìm kiếm cũ và `sv_p_r` $\le$ 200 ký tự.
  3. URL vượt ngưỡng API $\ge$ 8 KB (~750 quận): Xác nhận client chặn thành công Search API request và hiển thị đúng Toast warning thay vì để server 431.
- **Trạng thái:** LOCALIZED
- **Moved To:** tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js:129
- **Ghi chú Curator (2026-11-06):** ý 3 đã lỗi thời — 750 ID 10 chữ số (~8,3 KB) bị nginx trả 414; spec dùng ~7,7 KB (xem CAND-20261105-JS8865-THRESHOLDS).

### [CAND-20261102-ZALO-OTP-REQUEST] Request OTP seeker không chứa chữ "otp" (JS-8873)
- **Role quan sát:** Senior QA (Gate 4) — JS-8873 Zalo OTP (2026-11-02)
- **Quan sát & Nguyên tắc:** Request OTP seeker đi qua `GET /<nonce>?phone=…&platform=…&m=s[&channel=zalo]` cùng origin (không chứa chữ "otp") → chặn/mock phải match `?phone=`, nếu không sẽ gửi OTP thật. Response dạng text `1|seconds|request_id|expiredAt` / `0|CODE|message|reason|duration|seconds|expiredAt`.
- **Trạng thái:** LOCALIZED
- **Moved To:** core/utils/zaloOtpMock.js:7

### [CAND-20261105-PROVINCE-PICKER] Picker tỉnh thành /tim-kiem-viec-lam-nhanh (UI 11/2026)
- **Role quan sát:** Senior QA (Gate 4) — UI picker tỉnh thành `/tim-kiem-viec-lam-nhanh` (2026-11-05): trigger là `[data-test-id="location-search__anchor"]` (div role=button, label đổi thành tên tỉnh sau Áp dụng → không neo theo text "Lọc theo tỉnh thành"); panel = `dialog "Chọn địa điểm"` multi-select checkbox, quận/huyện mở bằng button "Xem quận huyện của <Tỉnh>", phải bấm "Áp dụng" rồi "Tìm kiếm". Accessible name checkbox có icon glyph đứng đầu → regex neo ranh giới non-letter, không dùng `^`.
- **Trạng thái:** LOCALIZED
- **Moved To:** pages/desktop/JobSearchPage.js:33

### [CAND-20261105-JS8865-THRESHOLDS] Ngưỡng 431/414 trên QC cho JS-8865
- **Role quan sát:** Senior QA (Gate 4) — JS-8865 regression (2026-11-05): trên QC, context sạch thì URL ≥ ~7,2 KB → 431 → `?_restore=1` → toast "Kết quả sẽ tốt hơn khi chọn ít khu vực" (vượt giới hạn Search API `get-job-list`); URL > ~8,2 KB → nginx 414 (không tái hiện được). Muốn test khôi phục có kết quả thì URL ~6 KB + cookie đệm ~1,5 KB. Trang không kết quả của `/tim-kiem-viec-lam-nhanh` không có `<h1>` → check ready bằng khung search.
- **Trạng thái:** LOCALIZED
- **Moved To:** tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js:129

### [CAND-20261106-MOBILE-FIXTURE-SHORTCUTS] Shortcut fixture mobile-web không resolve được Mobile*.js
- **Role quan sát:** Senior QA (Gate 4) — Mobile fixtures (2026-11-06): shortcut `{ homePage, loginPopup, onboardingPopup, ... }` trên mobile-web luôn lỗi `[PageContainer 10/10]` vì PageContainer tìm `<Tên>Page.js` còn file mobile là `Mobile<Tên>.js` → `core/fixtures/custom/pageObjects.fixture.js` khởi tạo trực tiếp class Mobile* khi platform mobile. Assertion dạng `a.or(b).or(c)` (vd. `.or(logo)`, `.or(otpModalTitle)`) vừa vô nghĩa vừa dễ strict-mode → assert đúng phần tử chứng minh kết quả.
- **Trạng thái:** LOCALIZED
- **Moved To:** core/fixtures/custom/pageObjects.fixture.js:12

### [CAND-20261106-PROFILE-APPLY-UI-2026-11] Luồng CV / modal ứng tuyển / sheet kỹ năng mobile (UI 11/2026)
- **Role quan sát:** Senior QA (Gate 4) — Profile/Apply UI 11/2026 (2026-11-06): (1) Upload CV → màn "Kiểm tra thông tin" → "Thêm vào Hồ sơ của tôi" áp dữ liệu ngay, KHÔNG còn toast "Chuyển đổi thành công" → xác nhận bằng nội dung CV trên Hồ sơ. (2) Modal ứng tuyển bằng hồ sơ: nút chốt "Hoàn thành hồ sơ" (không còn "Lưu"). (3) Mobile kỹ năng: ô trên trang readonly → chạm mở sheet có ô thật + nút "Lưu kỹ năng"; sau đó màn skills-v2 phải đóng (Lưu chớp nhoáng/back) → dùng `toPass` thay vì kiểm tra 1 lần.
- **Trạng thái:** LOCALIZED
- **Moved To:** pages/desktop/profile/ProfileCvHelper.js:105
- **Liên quan:** pages/desktop/JobApplyPage.js:75, pages/desktop/profile/ProfileSectionsHelper.js:96

### [LEARN-026] Chuẩn Hóa Dropdown Kỹ Năng Tùy Chỉnh / Hệ Thống & Bẫy Selector Nút Lưu Tại Actions-Button
- **Nguồn trích xuất:** TASK-PROFILE-AND-APPLY-SKILL-BEHAVIOR-FIX (REQ-005 & REQ-001)
- **Role quan sát:** Senior Automation QA Engineer (Gate 4)
- **Quan sát (Observation):**
  1. Giao diện mới của dropdown Kỹ năng (Skill) trên Hồ sơ cá nhân và Modal Ứng tuyển không còn sử dụng thẻ `<li role="listitem">` truyền thống. Khi nhập kỹ năng mới chưa có trong từ điển hệ thống, UI hiển thị item dạng `Thêm mới: <tên kỹ năng>`. Với kỹ năng đã có trong từ điển, UI hiển thị item dạng checkbox kèm nhãn text. Việc kịch bản cũ chỉ chờ `getByRole('listitem')` hoặc text tuyệt đối khiến Playwright bị treo timeout 30s.
  2. Trong container chứa các nút hành động của form hồ sơ `[data-test-id="common__actions-button"]`, nút đầu tiên là `Hủy` (Cancel), nút thứ hai mới là `Lưu` (Save). Nếu viết selector dạng `locator('[data-test-id="common__actions-button"] button').first()` hoặc `.or()` không lọc text thì Playwright sẽ click trúng nút `Hủy`, kích hoạt popup cảnh báo `Có thay đổi chưa được lưu` và chặn toàn bộ các tương tác kế tiếp.
  3. Kịch bản ứng tuyển qua Hồ sơ gồm chuỗi thao tác lưu 7 section và capture fullpage evidence trên môi trường QC có thời gian thực thi > 10 phút. Cần cấu hình `test.setTimeout(900000)` trước `test.slow()` để tránh bị runner ngắt giữa chừng.
- **Bằng chứng (Evidence):** `pages/desktop/UserProfilePage.js`, `pages/desktop/JobApplyPage.js`, `pages/mobile-web/MobileUserProfilePage.js`, `tests/e2e/desktop/setting_user_profile-bdd.spec.js`, `tests/e2e/desktop/apply_job_with_profile_flow-bdd.spec.js`
- **Đề xuất phân loại:** APPROVED STANDARD
- **Phạm vi đề xuất:** PROJECT
- **Đề xuất Owner duyệt:** Principal QA / Automation Lead
- **Trạng thái:** PENDING
- **Nguyên tắc rút ra:**
  1. Xử lý dropdown kỹ năng bằng selector đa tầng: tìm option `text=/Thêm mới:\s*<skill>/i`, fallback sang exact match hoặc partial match, và dự phòng phím `Enter` nếu dropdown không xuất hiện.
  2. Tuyệt đối không chọn nút Save chung chung bằng `.first()` trong `common__actions-button`; luôn lọc tường minh qua text: `.filter({ hasText: /Lưu/i })` hoặc `getByRole('button', { name: /Lưu/i })`.
  3. Với các luồng composite dài trên QC, luôn chủ động tăng timeout phù hợp trước khi gọi `test.slow()`.
- **Curator (2026-11-19):** PROMOTED → .agents/skills/sv-web-test-lessons/SKILL.md

### [LEARN-028] Quy Tắc Validation Ô Input SĐT SMS OTP (JS-8819) & Tương Tác Controlled Input Trong Modal
- **Nguồn trích xuất:** Ticket JS-8819 (Cải thiện SMS OTP: kiểm tra đầu số SĐT & countdown)
- **Role quan sát:** Senior Automation QA Engineer (Gate 4)
- **Quan sát & Nguyên tắc:**
  1. Ô input SĐT của Seeker giới hạn cứng `maxLength = 10` và tự động cắt từ ký tự thứ 11 (kể cả khi paste số 11 chữ số hoặc mã vùng `+84`/`84`), đồng thời hiển thị dòng cảnh báo `"Số điện thoại không hợp lệ"` bên dưới ô input là **hành vi chủ đích của đội phát triển (By Design)**, không phải bug.
  2. Khi kiểm thử ô input SĐT React trong HeadlessUI modal (`[role="dialog"]`), luôn scope locator vào `dialog`, xóa giá trị cũ bằng `click()` + `Control+A` + `Backspace` trước khi `pressSequentially()`, và dùng `.getByText(/Số điện thoại không hợp lệ/i)` thay vì nối chuỗi CSS với `text=`.
- **Trạng thái:** PENDING
- **Curator (2026-11-19):** PROMOTED → .agents/skills/sv-web-test-lessons/SKILL.md

### [CAND-20261030-CHOP-ONBOARDING] Chớp Web – test luồng đăng nhập/onboarding trên QC
- **Role quan sát:** Senior QA (Gate 4)
- **Quan sát & Nguyên tắc:**
  1. Onboarding seeker nằm trong `#common__modal`; dropdown ngành nghề render qua portal `[data-test-id="common__select-dropdown"]` → chọn option ngoài modal. Trên mobile picker toàn màn hình không có nút Đóng (chạm vùng trống để thoát); màn đồng ý DLCN phải cuộn hết mới bật "Đồng ý".
  2. Kiểm tra "hội thoại mới" của chatbot bằng `conversation_id` trong `POST apigw/api/v1/chatbot/chats`, không dựa vào UI. Tracking chatbot không phát ra phía client trên QC → không kết luận tracking qua network.
- **Trạng thái:** PENDING
- **Curator (2026-11-19):** PROMOTED → .agents/skills/sv-web-test-lessons/SKILL.md

### [CAND-20261102-APPBOX-CHECKLIST] Checklist Appbox trong Jira issue property
- **Quan sát:** [2026-11-02] Checklist Appbox lưu ở issue property `com.appbox.ai.checklist-ticket-checklist(_0)` (compress-json); mark DONE = `done:true` + status Completed `241b6786-…` + cập nhật section/stats, sửa tại chỗ và verify round-trip; mỗi property Jira ≤ 32.768 byte (PUT 400 nếu vượt) → đo byte trước khi ghi, đừng ghi header/stats trước data; status khác: Blocked `9433c363-…`, Skipped `4ae1bba0-…` (isDone). Headless lặp nhiều lần trên QC bị chặn autocomplete/reverse-geocode (reCAPTCHA) → chuyển sang browser thật. QC giới hạn ~3 lần gửi OTP/SĐT → dùng user mới cho mỗi luồng login.
- **Trạng thái:** PENDING
- **Đề xuất Curator:** REJECTED — ngoài phạm vi repo automation (thao tác Jira/Appbox); đã lưu vào memory cá nhân của agent. Cần Owner ký duyệt trong promotion-log.
- **Curator (2026-11-19):** REJECTED → (ngoài phạm vi repo — memory cá nhân của agent)

### [CAND-20261103-OTP-PASTE-TRUSTED] Paste OTP bằng ClipboardEvent giả có isTrusted=false
- **Role quan sát:** Senior QA (Gate 4) — JS-8873 (2026-11-03): paste OTP do script tạo (`new ClipboardEvent`) có `isTrusted=false`; component OTP có nhánh riêng cho paste trusted 4 số → không kết luận bug paste từ event giả, phải xác nhận trên thiết bị/Playwright `page.keyboard` với clipboard thật.
- **Trạng thái:** PENDING
- **Đề xuất Curator:** giữ PENDING (1 evidence, Severity NORMAL).
- **Curator (2026-11-19):** PROMOTED → .agents/skills/sv-web-test-lessons/SKILL.md

### [CAND-20261106-REACT-DOM-REMOVE] Xoá node React để đóng popup làm hỏng router (404 → redirect)
- **Role quan sát:** Senior QA (Gate 4) — TC-094 (2026-11-06): `el.remove()` trên `.ReactModalPortal`/`.mbep-popup` (BasePage.closeAllPopupsIfVisible, auto-handler) làm hỏng cây React → điều hướng client-side kế tiếp render 404 "Không tìm thấy trang" ~6s rồi redirect về `/tim-kiem-viec-lam-nhanh`, ghi đè bộ lọc → dễ báo nhầm bug sản phẩm. Chỉ ẩn (`style.display='none'`), không remove node React; repro "bug" phải chạy không can thiệp DOM. Ngành ở Home là `<a href="/viec-lam-...-oN.html">` (không còn trong heading).
- **Trạng thái:** PENDING
- **Severity:** HIGH
- **Đề xuất Curator:** RESOLVED — cùng nguyên nhân gốc với lesson 2026-11-05 "Shared popup helpers close or corrupt feature modals"; đã mở rộng lesson đó (triệu chứng 404/redirect, helper chung nay chỉ ẩn). Cần Owner ký duyệt trong promotion-log.
- **Merged Into (đề xuất):** ai/shared/TEST_AUTOMATION_LESSONS.md
- **Curator (2026-11-19):** MERGED → ai/shared/TEST_AUTOMATION_LESSONS.md
