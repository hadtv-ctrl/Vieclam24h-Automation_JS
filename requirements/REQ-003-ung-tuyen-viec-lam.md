---
id: REQ-003
title: Ứng tuyển việc làm bằng CV hoặc hồ sơ trực tuyến
status: Inferred
version: 1.2
risk: high
owner: QA
test_cases: test-cases/REQ-003-ung-tuyen-viec-lam.md
---

# REQ-003 — Ứng tuyển việc làm bằng CV hoặc hồ sơ trực tuyến

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-003 |
| Phiên bản | 1.2 — 04/12/2026: thêm AC-120 (JS-9143/JS-9147, toggle "Nhận thông báo việc làm tương tự"); 1.1 — 25/11/2026: thêm AC-100 (JS-9044) |
| Vai trò | Người tìm việc đã đăng nhập |
| Nguồn dựng | Automation hiện có, dựng ngược theo AI_PROMPTS.md mục 3.4 |
| Trạng thái tổng thể | Inferred |

## Bối cảnh nghiệp vụ

Từ trang chi tiết một việc làm, người dùng bấm Ứng tuyển ngay và chọn một trong hai phương thức nộp
hồ sơ: tải lên file CV, hoặc dùng hồ sơ trực tuyến điền trực tiếp trên hệ thống.

Sau khi nộp xong, hệ thống gợi ý nộp hàng loạt (bulk apply) sang các việc làm tương tự bằng chính hồ
sơ vừa dùng. Mọi việc đã nộp phải xuất hiện trong danh sách việc làm đã ứng tuyển.

Luồng ứng tuyển không cần CV tách riêng tại REQ-004 vì nó có quy tắc nghiệp vụ khác hẳn.

## Acceptance criteria

### AC-008 — Ứng tuyển bằng file CV tải lên

**Given** tôi đã đăng nhập và đang mở trang chi tiết một việc làm
**When** tôi bấm Ứng tuyển ngay, chọn phương thức ứng tuyển bằng CV, tải lên file CV và bấm Tiếp tục
**Then** hồ sơ phải được nộp cho việc làm đó

- Trạng thái: Inferred — không có assertion nào xác nhận thời điểm nộp thành công; kết luận dựa vào việc bước bulk apply và danh sách đã ứng tuyển sau đó chạy được.
- Ràng buộc quan sát được: hệ thống có thể hỏi OTP ngay khi bắt đầu ứng tuyển; spec luôn chuẩn bị sẵn mã OTP.
- Nguồn: tests/e2e/desktop/apply_job_with_CV_flow-bdd.spec.js, tests/e2e/mobile-web/apply_job_with_CV_flow-bdd.mobile.spec.js

### AC-009 — Ứng tuyển bằng hồ sơ trực tuyến điền trực tiếp

**Given** tôi đã đăng nhập và đang mở trang chi tiết một việc làm
**When** tôi bấm Ứng tuyển ngay, chọn phương thức ứng tuyển bằng hồ sơ trực tuyến
**And** tôi điền lần lượt Giới thiệu bản thân, Kinh nghiệm làm việc, Học vấn, Kỹ năng, Thành tựu, Chứng chỉ, Ngoại ngữ
**And** tôi bấm nộp hồ sơ rồi xác nhận
**Then** thông báo nộp hồ sơ thành công phải hiển thị

- Trạng thái: Confirmed — có assertion trên thông báo thành công.
- Ràng buộc quan sát được: mỗi mục được thêm và lưu riêng lẻ; trình tự bảy mục trong spec là cố định nhưng chưa rõ có bắt buộc theo thứ tự đó không.
- Nguồn: tests/e2e/desktop/apply_job_with_profile_flow-bdd.spec.js, tests/e2e/mobile-web/apply_job_with_profile_flow-bdd.mobile.spec.js

### AC-010 — Nộp hàng loạt sang các việc làm tương tự sau khi nộp xong

**Given** tôi vừa nộp hồ sơ cho một việc làm
**When** hệ thống gợi ý các việc làm tương tự và tôi chọn nộp hàng loạt
**Then** hồ sơ vừa dùng phải được nộp cho các việc làm đó mà không phải điền lại

- Trạng thái: Needs confirmation — spec gọi bulk apply nhưng **không assert** kết quả, và ở luồng không cần CV còn cho phép bước này không xảy ra mà test vẫn xanh. Nghĩa là hiện tại nếu bulk apply hỏng thì automation không phát hiện được.
- Nguồn: toàn bộ spec nhóm ứng tuyển

### AC-011 — Việc làm đã nộp hiển thị trong danh sách đã ứng tuyển

**Given** tôi vừa nộp hồ sơ cho một hoặc nhiều việc làm
**When** tôi mở danh sách việc làm đã ứng tuyển
**Then** danh sách phải hiển thị các việc làm đó

- Trạng thái: Inferred — có bước kiểm tra danh sách hiển thị, nhưng việc so khớp đúng việc làm vừa nộp nằm trong Page Object và không lộ ra ở spec.
- Đây là điểm neo quan trọng nhất của cả REQ-003 và REQ-004: nó là bằng chứng duy nhất cho thấy hồ sơ thực sự tới nơi.
- Nguồn: toàn bộ spec nhóm ứng tuyển

### AC-100 — Đơn ứng tuyển có CV vẫn hiển thị tên file dạng link (JS-9044)

**Given** tôi đã ứng tuyển bằng CV tải lên (.pdf, .doc, .docx) hoặc đính kèm CV ở form không CV
**When** tôi mở trang Việc làm đã ứng tuyển trên Desktop hoặc Mobile Web
**Then** cột/nhãn "CV ứng tuyển" hiển thị tên file dạng link tới đúng file CV đã nộp
**And** không hiển thị "Không có CV"

- Trạng thái: Confirmed — kiểm thủ công trên QC ngày 25/11/2026: link CDN trả 200 đúng file, tên dài được rút gọn "…".
- Ghi nhận thêm: tải lên file có nội dung trùng file đã có (chỉ khác tên) thì đơn dùng lại file cũ và hiển thị tên file cũ — Needs confirmation, ngoài phạm vi JS-9044.
- Nguồn: Jira JS-9044; tests/e2e/desktop/apply_job_with_CV_flow-bdd.spec.js, tests/e2e/mobile-web/apply_job_with_CV_flow-bdd.mobile.spec.js, tests/e2e/desktop/kiem-tra-trang-thai-viec-lam-da-ung-tuyen.spec.js

### AC-120 — Toggle "Nhận thông báo việc làm tương tự" trên popup ứng tuyển (JS-9143, JS-9147)

**Given** tôi đã đăng nhập và mở popup ứng tuyển (Desktop hoặc Mobile Web)
**When** popup hiển thị phần chọn phương thức ứng tuyển
**Then** footer popup có toggle "Nhận thông báo việc làm tương tự" cạnh nút "Nộp hồ sơ ngay", mặc định bật
**And** nộp hồ sơ khi toggle bật thì request nộp gửi `alert_similar = 1` để tạo job alert (saved search)

- Trạng thái: Confirmed — JS-9143 (Released) từng ẩn toggle trước khi migrate Job Alert; JS-9147 (Released) hiện lại toggle sau migrate. Quan sát QC 04/12/2026: `POST /mix/fe/seeker/resume/applied` chứa `"alert_similar":1`.
- Needs confirmation: tắt toggle thì gửi `alert_similar = 0` và không tạo alert — chưa có automation, JS-9147 chưa có checklist test case trên Jira.
- Nguồn: Jira JS-9143, JS-9147; tests/e2e/desktop/apply_job_with_CV_flow-bdd.spec.js, tests/e2e/mobile-web/apply_job_with_CV_flow-bdd.mobile.spec.js

### AC-121 — Không cho ứng tuyển việc làm đã hết hạn hoặc đã đóng

**Given** tôi đã đăng nhập và mở chi tiết một tin tuyển dụng đã hết hạn nộp hoặc đã bị đóng
**When** tôi tìm cách ứng tuyển
**Then** hệ thống không cho mở form ứng tuyển và không tạo đơn mới

- Trạng thái: Needs confirmation — cách hiển thị (ẩn nút hay vô hiệu hoá, thông báo gì) cần PO chốt.
- Test case: TC-244 (bổ sung 2026-12-04, chưa automation).

### AC-122 — Thu hồi đơn ứng tuyển đã nộp

**Given** tôi có một đơn trong Việc làm đã ứng tuyển
**When** tôi chọn huỷ/thu hồi đơn và xác nhận
**Then** đơn chuyển sang trạng thái đã huỷ hoặc biến mất khỏi danh sách

- Trạng thái: Needs confirmation — chưa xác định sản phẩm có tính năng này.
- Test case: TC-245 (bổ sung 2026-12-04, chưa automation).

## Nghiệp vụ và độ phủ Automation

| Nhánh nghiệp vụ | Tình trạng | Test Case / Ghi chú |
|---|---|---|
| Kiểm soát tần suất nộp lại (1 lần/ngày cho cùng 1 job) | **Đã phủ** | TC-047 (tests/e2e/desktop/kiem-thu-quy-tac-kiem-soat-tan-suat-nop-lai-ho-so-cho-cung-mot-cong-viec.spec.js) |
| Tải lên file CV sai định dạng (.exe/.txt) | **Đã phủ** | TC-044 (tests/e2e/desktop/tai-len-cv-sai-dinh-dang.spec.js) |
| Nộp hồ sơ hàng loạt (Bulk Apply) | **Đã phủ** | TC-045 (tests/e2e/desktop/nop-ho-so-hang-loat-bulk-apply.spec.js) |
| Kiểm tra trạng thái việc làm đã ứng tuyển | **Đã phủ** | TC-046 (tests/e2e/desktop/kiem-tra-trang-thai-viec-lam-da-ung-tuyen.spec.js) |
| Ứng tuyển việc làm đã hết hạn / đã đóng | Có test case, chưa automation | TC-244 (AC-121) — Cần bổ sung kịch bản kiểm tra trạng thái việc làm hết hạn |
| Hủy ứng tuyển | Có test case, chưa automation | TC-245 (AC-122) — Tính năng thu hồi hồ sơ ứng tuyển |

## Open questions

1. Trong bảy mục của hồ sơ trực tuyến, mục nào bắt buộc để nộp được? — **Đã chốt (Hà Đinh, 2026-09-24):** chỉ cần có CV - tức hồ sơ trực tuyến, hoặc có thể ứng tuyển bằng các thông tin trong Hồ sơ của tôi với các thông tin ghi chú bên ngoài hoàn thành là User có thể apply
2. Bulk apply nộp tối đa bao nhiêu việc một lần, và tiêu chí "việc làm tương tự" là gì? — **Đã chốt (Hà Đinh, 2026-09-24):** có thể nộp với tất cả các job xuất hiện trong danh sách job hiển thị, tiêu chí đó là việc làm tương tự của job vừa nộp trước đó, list danh cách là việc làm tương tự job vừa nộp trước đó
3. Vì sao ứng tuyển lại cần OTP dù người dùng đã đăng nhập? — **Đã chốt (Hà Đinh, 2026-09-24):** nếu User chưa xác thực số điện thoại thì cần xác thực số điện thoại để ứng tuyển nhằm mục đích chống spam đối với những user ảo
4. Người dùng có được ứng tuyển cùng một việc nhiều lần không? — **Đã chốt (Hà Đinh, 2026-09-24):** người dùng có thể ứng tuyển cùng 1 việc nhiều lần, nhưng phải không cùng 1 ngày. Tức là trong 1 ngày chỉ được ứng tuyển việc đó 1 lần thôi.
