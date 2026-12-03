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

## Thêm bài học mới

Thêm vào đúng nhóm ở trên với: ngày, triệu chứng, nguyên nhân gốc, cách đúng, file liên quan, lệnh
kiểm tra lại. Bài học chung cho mọi project dùng framework → ghi vào
`ai/shared/TEST_AUTOMATION_LESSONS.md`. Quan sát chưa xác nhận → `.ai/learning/candidates.md`.
