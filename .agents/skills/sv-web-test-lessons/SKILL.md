---
name: sv-web-test-lessons
description: >-
  Bài học đã xác nhận khi test và viết Playwright cho web người tìm việc Vieclam24h trên QC
  (repo _SV_Automation). Dùng khi viết/sửa/debug script Playwright, phân loại test fail là bug
  sản phẩm hay lỗi script, hoặc test các luồng: ứng tuyển (CV / không CV / bulk apply), hồ sơ và
  dropdown kỹ năng, đăng nhập SĐT + OTP, onboarding, Chớp Web chatbot. Skill riêng của project,
  không đồng bộ từ hub QA.
---

# SV Web — Bài học test đã xác nhận

Skill riêng của project, không đồng bộ từ `D:/Principle_QA`. Đọc cùng
`ai/shared/TEST_AUTOMATION_LESSONS.md` (bài học dùng chung của framework). Mỗi mục chỉ ghi khi đã
tái hiện được và biết nguyên nhân gốc; không ghi credential hay dữ liệu cá nhân.

## Phân loại fail: bug hay script?

- Trước khi báo bug, xem screenshot/video lúc fail: nếu UI đã ra kết quả đúng (ví dụ
  "Ứng tuyển thành công N vị trí!") thì script đang chờ sai tín hiệu → sửa script.
- Repro "bug" mà không can thiệp DOM (không remove node, không event giả). Event do script tạo có
  `isTrusted=false` (ví dụ paste OTP bằng `new ClipboardEvent`), component có thể xử lý khác →
  xác nhận lại bằng `page.keyboard` / clipboard thật trước khi kết luận.

- **CLI pass mà Dashboard fail:** so lệnh (`/api/state` → `command`) và biến môi trường dashboard
  truyền vào. 2026-11-19: dashboard truyền `REGISTRATION_BEARER_TOKEN=''` làm mất token `.env`
  (dotenv không ghi đè biến đã set) → mọi test `@auth` mất phiên; suite tổng hợp (`smoke-all`) từng
  chạy toàn repo vì UI không mở rộng suite con (server nay nhận diện suite theo `suiteLabel`). Đã sửa ở `dashboard/services/runnerService.js`,
  `dashboard/routes/runnerRoutes.js`, `scripts/lib/suiteRunnerHelper.js`.
- **Tên nút có ký tự icon font (2026-12-03):** nút như "Ứng tuyển ngay" trên chi tiết tin mobile có
  accessible name `"<glyph svicon> Ứng tuyển ngay"` (ký tự private-use, không phải khoảng trắng) →
  regex `^\s*Ứng tuyển` không khớp dù UI đúng. Dùng `/^[^\p{L}\p{N}]*(Ứng tuyển…)\s*$/iu`.
  File: `pages/mobile-web/MobileJobSearchPage.js` (`expectJobDetailOpened`).
- Mỗi worker tự đăng ký một tài khoản mới (email + SĐT ngẫu nhiên); test trong cùng worker dùng chung
  tài khoản đó. Đừng quy fail cho "dùng chung tài khoản" giữa các worker.
- Không chạy lại test fail trước khi sao lưu `test-results/.../<test>/` — Playwright xoá thư mục
  output của test khi chạy lại (mất video/screenshot). Ảnh `capture()` vẫn còn ở `evidence/`.
- **Chạy toàn repo trên QC (2026-12-05):** mọi project ghi chung `test-results/<ngày>/all/all-scripts/`
  và mỗi lần `npx playwright test` xoá thư mục này → chạy từng project nối tiếp thì artifact project
  trước mất. Sao lưu liên tục (`rsync -a test-results/ <backup>/` mỗi 10s) trong lúc chạy. Desktop
  Regression đã gồm cả `@smoke` (config bỏ `grepInvert`), không chạy riêng Smoke. 170 test, 1 worker
  ≈ 3,2h, không bị 403.
- Fail chỉ xảy ra một lần, chạy lại đơn lẻ (cả trình duyệt kia) thì pass → nghi script/timing trước
  khi báo bug; bật `PW_TRACE=on` khi chạy lại vì lần đầu chỉ có trace `on-first-retry`.

## Ứng tuyển

- **Bulk Apply — overlay rỗng (2026-11-19):** sau "Nộp hồ sơ ngay", app có thể để lại
  `<div class="overlay-loading full">` rỗng trong DOM. Thông báo "Ứng tuyển thành công" mới là tín
  hiệu hoàn tất; `waitForGlobalLoadingHidden()` chỉ chờ best-effort (`.catch(() => null)`).
  File: `pages/desktop/apply/JobApplyBulkApplyHelper.js`. Kiểm tra lại:
  `npx playwright test tests/e2e/desktop/apply_job_with_CV_flow-bdd.spec.js --project="Desktop Smoke Tests"`.
  `pages/mobile-web/MobileJobApplyPage.js` vẫn chờ overlay bắt buộc; nếu fail cùng kiểu thì sửa
  giống desktop.
- **Việc làm đã ứng tuyển phân trang 10 đơn/trang (2026-11-19):** 1 đơn chính + 10 đơn Bulk Apply
  → đơn chính (cũ nhất) sang trang 2. `AppliedJobsHelper.goToPageContaining()` bấm nút trang kế
  tiếp; không dùng URL `?page=N` vì tải thẳng/reload URL đó vẫn hiện trang 1.
- Luồng composite dài trên QC (lưu nhiều section, capture fullpage) có thể > 10 phút: đặt
  `test.setTimeout(900000)` trước `test.slow()`; với fixture đăng nhập dùng
  `test.describe.configure({ timeout })`.
- **Phân trang Việc làm đã ứng tuyển trên Mobile Web (2026-12-05):** mobile hiển thị thẻ `<div>`, không
  có `tbody tr`; chờ `tbody tr` đổi nội dung sẽ timeout dù app đã sang trang 2 (TC-012 Mobile Chrome).
  `goToPageContaining()` so `innerText` của cả `appliedJobsList`. Kiểm tra lại:
  `npx playwright test tests/e2e/mobile-web/apply_job_with_profile_flow-bdd.mobile.spec.js --project="Mobile Chrome Regression Tests"`.
- **NoCV — bấm "Nộp hồ sơ ngay" bị nuốt (2026-12-05):** thỉnh thoảng form đứng yên, không sang bước
  SĐT/OTP, không tạo đơn → danh sách đã ứng tuyển trống (TC-016 Chrome, TC-014 Safari); chạy lại thì
  pass. `submitProfile()` gọi `JobApplyNoCVSubmitHelper.submit()`: chờ form đóng hoặc tín hiệu
  (dialog xác thực, Bulk Apply, "Ứng tuyển thành công"), bấm lại tối đa 3 lần, không bấm lại khi có lỗi
  validate/nút bị khoá; hết lượt thì throw rõ → lúc đó mới xem là bug. Files:
  `pages/desktop/apply/JobApplyNoCVSubmitHelper.js`, `pages/desktop/JobApplyNoCVPage.js`.
- **Khách vãng lai NoCV — SĐT bị gõ vào ô OTP (2026-12-05):** sau khi nộp, app có thể nhảy thẳng sang
  bước nhập mã (ô `inputmode="numeric"` trong `#headlessui-portal-root`). `submitGuestProfile(phone)`
  chỉ điền SĐT khi chưa thấy ô mã (`isPhoneVerificationCodeInputVisible`). Lưu ý `locator.isVisible()`
  bỏ qua `timeout` (trả ngay) — đừng dùng nó để "chờ". Kiểm tra lại:
  `npx playwright test tests/e2e/desktop/guest_apply_job_noCV_with_otp.spec.js --project="Desktop Regression Tests"`.

## Đăng ký

- **Consent DLCN hiện chậm (2026-11-20):** sau khi bấm Đăng ký, QC có lúc > 15s mới hiện màn "Đồng ý
  cho phép xử lý dữ liệu cá nhân". Chờ consent rồi mới fallback sang trang chủ sẽ kẹt (màn consent
  cũng có logo) tới hết timeout test. `PopupConsent.waitForConsentOrHomepageReady()` chờ đồng thời
  consent HOẶC text "Việc không cần CV" (tối đa 60s).

## Hồ sơ & dropdown kỹ năng

- Dropdown kỹ năng không còn dùng `li[role="listitem"]`: kỹ năng mới hiện `Thêm mới: <tên>`, kỹ
  năng có sẵn hiện dạng checkbox kèm nhãn. Chọn theo thứ tự `text=/Thêm mới:\s*<skill>/i` →
  khớp chính xác → khớp một phần → phím `Enter`.
- Trong `[data-test-id="common__actions-button"]`, nút đầu là **Hủy**, nút thứ hai là **Lưu**.
  Không dùng `.first()`; lọc `.filter({ hasText: /Lưu/i })` hoặc
  `getByRole('button', { name: /Lưu/i })`. Click nhầm Hủy sẽ bật popup "Có thay đổi chưa được lưu"
  chặn các bước sau.
- Files: `pages/desktop/UserProfilePage.js`, `pages/mobile-web/MobileUserProfilePage.js`,
  `pages/desktop/JobApplyPage.js`.

## Đăng nhập SĐT + OTP (JS-8819)

- Ô SĐT seeker giới hạn cứng `maxLength = 10`, tự cắt từ ký tự thứ 11 (kể cả paste `+84`/`84`) và
  hiện "Số điện thoại không hợp lệ" — đây là **by design**, không phải bug.
- Ô SĐT là controlled input trong HeadlessUI modal: scope locator vào `[role="dialog"]`, xoá bằng
  `click()` + `Control+A` + `Backspace` rồi `pressSequentially()`; assert bằng
  `.getByText(/Số điện thoại không hợp lệ/i)`, không nối CSS với `text=`.

## Onboarding & Chớp Web

- Onboarding seeker nằm trong `#common__modal`; dropdown ngành nghề render qua portal
  `[data-test-id="common__select-dropdown"]` nên option nằm ngoài modal. Trên mobile, picker toàn
  màn hình không có nút Đóng (chạm vùng trống để thoát); màn đồng ý DLCN phải cuộn hết mới bật
  "Đồng ý".
- Xác định "hội thoại mới" của chatbot bằng `conversation_id` trong
  `POST apigw/api/v1/chatbot/chats`, không dựa vào UI. Tracking chatbot không bắn phía client trên
  QC → không kết luận tracking qua network.
- **Chớp drawer — filter Ngành nghề là Occupation (2026-12-05, sau JS-9033/JS-9023):** panel mở ra đã
  điền sẵn title lấy từ câu chat vào ô "Tìm kiếm ngành nghề" và chỉ liệt kê title khớp → bấm thẳng
  option khác sẽ không thấy. Dùng `ChopChatbotOccupationHelper.selectOccupation(title)` (xoá ô tìm kiếm,
  gõ title, chọn option khớp tiền tố). Kiểm tra lại:
  `npx playwright test tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js --project="Desktop Regression Tests" -g "TC-025"`.

## Thêm bài học mới

Thêm vào đúng nhóm ở trên với: ngày, triệu chứng, nguyên nhân gốc, cách đúng, file liên quan, lệnh
kiểm tra lại. Bài học chung cho mọi project dùng framework → ghi vào
`ai/shared/TEST_AUTOMATION_LESSONS.md`. Quan sát chưa xác nhận → `.ai/learning/candidates.md`.
