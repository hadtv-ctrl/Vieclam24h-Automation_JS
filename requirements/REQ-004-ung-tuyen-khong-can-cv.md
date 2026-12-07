---
id: REQ-004
title: Ứng tuyển việc làm không cần CV
status: Inferred
version: 1.1
risk: high
owner: QA
test_cases: test-cases/REQ-004-ung-tuyen-khong-can-cv.md
---

# REQ-004 — Ứng tuyển việc làm không cần CV

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-004 |
| Phiên bản | 1.1 — 25/11/2026: thêm AC-099 (JS-9044, hiển thị "Không có CV" ở Việc làm đã ứng tuyển) |
| Vai trò | Người tìm việc đã đăng nhập, và khách vãng lai chưa có tài khoản |
| Nguồn dựng | Automation hiện có, dựng ngược theo AI_PROMPTS.md mục 3.4 |
| Trạng thái tổng thể | Inferred |

## Bối cảnh nghiệp vụ

Vieclam24h có một nhóm việc làm riêng cho phép ứng tuyển mà không cần CV: người dùng chỉ điền một hồ
sơ rút gọn (profile mini) ngay trên form ứng tuyển. Đây là luồng dành cho lao động phổ thông, nơi yêu
cầu phải có CV là rào cản.

Điểm nghiệp vụ quan trọng nhất: **khách vãng lai ứng tuyển được mà không cần đăng ký trước**. Tài
khoản được tạo ngầm ngay trong luồng ứng tuyển, xác minh bằng OTP gửi tới số điện thoại người dùng
vừa nhập. Đây là lý do luồng này tách khỏi REQ-003 thay vì là một nhánh của nó.

## Acceptance criteria

### AC-012 — Thành viên đã đăng nhập ứng tuyển bằng hồ sơ rút gọn

**Given** tôi đã đăng nhập và đang ở trang chủ
**When** tôi mở danh sách việc không cần CV và mở chi tiết một việc làm
**And** tôi bắt đầu ứng tuyển, điền hồ sơ rút gọn rồi nộp
**Then** hồ sơ phải được nộp cho việc làm đó

- Trạng thái: Inferred — spec không có assertion nào ở thời điểm nộp; bằng chứng duy nhất là danh sách đã ứng tuyển ở bước cuối.
- Ràng buộc quan sát được: hệ thống có thể hỏi OTP khi bắt đầu ứng tuyển dù người dùng đã đăng nhập.
- Nguồn: tests/e2e/desktop/apply_job_noCV_flow.spec.js, tests/e2e/mobile-web/apply_job_noCV_flow.mobile.spec.js

### AC-013 — Khách vãng lai ứng tuyển và được tạo tài khoản bằng OTP ngay trong luồng

**Given** tôi chưa đăng nhập và đang ở trang chủ
**When** tôi mở một việc không cần CV và bấm "Ứng tuyển không cần CV"
**And** tôi đóng popup nhắc nhở "Khoan đã, Hình như bạn chưa đăng nhập?" (nếu có)
**And** tôi điền thông tin liên hệ gồm họ tên (*), số điện thoại (*), năm sinh (*), học vấn (*) và nộp
**Then** hệ thống phải hiển thị màn hình xác thực OTP gửi tới số điện thoại đó
**And** khi tôi nhập đúng OTP thì tài khoản được tạo tự động và đăng nhập vào hệ thống
**And** popup chấp thuận dữ liệu cá nhân (Consent) xuất hiện, sau khi tôi bấm Đồng ý thì hồ sơ được nộp
**And** trang hiển thị thông báo ứng tuyển thành công kèm danh sách việc làm gợi ý nộp hàng loạt

- Trạng thái: Confirmed cho phần OTP, Consent và thông báo thành công.
- Khác biệt quan trọng so với AC-012: khách vãng lai phải điền thêm thông tin liên hệ, qua popup nhắc đăng nhập nhanh, xác thực OTP và chấp thuận Consent bắt buộc.
- Nguồn: tests/e2e/desktop/guest_apply_job_noCV_with_otp.spec.js, tests/e2e/mobile-web/guest_apply_job_noCV_with_otp.mobile.spec.js

### AC-014 — Nộp hàng loạt bằng hồ sơ rút gọn đã điền

**Given** tôi vừa nộp hồ sơ rút gọn cho một việc không cần CV
**When** hệ thống gợi ý các việc tương tự và tôi chọn nộp hàng loạt
**Then** hồ sơ rút gọn vừa điền phải được dùng lại mà không phải nhập lại

- Trạng thái: Needs confirmation — spec cho phép bước này **không xảy ra** mà test vẫn xanh. Nếu gợi ý bulk apply biến mất khỏi sản phẩm thì automation sẽ không báo gì cả.
- Nguồn: tests/e2e/desktop/apply_job_noCV_flow.spec.js, tests/e2e/desktop/guest_apply_job_noCV_with_otp.spec.js và hai bản mobile tương ứng

### AC-099 — Đơn ứng tuyển không CV hiển thị "Không có CV" trong Việc làm đã ứng tuyển (JS-9044)

**Given** tôi đã ứng tuyển một việc không cần CV, không chọn CV và không đính kèm file
**When** tôi mở trang Việc làm đã ứng tuyển trên Desktop hoặc Mobile Web
**Then** cột/nhãn "CV ứng tuyển" của đơn đó hiển thị text "Không có CV"
**And** "Không có CV" là text thường, không phải link, không mở file PDF rỗng (blank_…pdf)

- Trạng thái: Confirmed — kiểm thủ công trên QC ngày 25/11/2026 (Desktop 1920/1440/1280, Mobile Web 414/390/360).
- Ràng buộc quan sát được: API vẫn trả file blank_…pdf cho đơn không CV kèm cờ `is_attachment_cv = 2`; giao diện dựa vào cờ, không dựa vào tên file (CV thật tên `blank_…` vẫn hiện link).
- Bật "Đính kèm CV của tôi" trong form không CV thì đơn được tính là có CV, hiển thị link file (xem AC-100 của REQ-003).
- Nguồn: Jira JS-9044; tests/e2e/desktop/apply_job_noCV_flow.spec.js, tests/e2e/mobile-web/apply_job_noCV_flow.mobile.spec.js, tests/e2e/desktop/guest_apply_job_noCV_with_otp.spec.js, tests/e2e/mobile-web/guest_apply_job_noCV_with_otp.mobile.spec.js

### AC-128 — Khách vãng lai từ chối Consent sau khi đã nộp hồ sơ không CV

**Given** tôi là khách vãng lai, đã điền thông tin liên hệ và xác thực OTP
**When** popup Consent xuất hiện và tôi không đồng ý (bấm "Để sau"/đóng)
**Then** hệ thống xử lý đơn theo quy tắc Consent (huỷ hoặc giữ đơn — chờ PO chốt)

- Trạng thái: Needs confirmation.
- Test case: TC-246 (bổ sung 2026-12-04, chưa automation).

## Nghiệp vụ và độ phủ Automation

| Nhánh nghiệp vụ | Tình trạng | Test Case / Ghi chú |
|---|---|---|
| Khách vãng lai nhập SĐT đã tồn tại tài khoản | **Đã phủ** | TC-042 (tests/e2e/desktop/khach-vang-lai-ung-tuyen-sdt-da-ton-tai.spec.js) |
| Chu trình xác thực OTP & hoàn thiện hồ sơ | **Đã phủ** | TC-043 (tests/e2e/desktop/kiem-thu-chu-trinh-xac-thuc-otp-va-dieu-kien-hoan-thien-ho-so.spec.js) |
| Ứng tuyển nhanh không CV kèm xác thực OTP | **Đã phủ** | TC-036 (tests/e2e/desktop/ung-tuyen-nhanh-nocv-otp.spec.js) |
| Khách vãng lai từ chối consent sau khi đã nộp | Có test case, chưa automation | TC-246 (AC-128) — Kiểm tra hủy đơn khi từ chối consent |
| Bỏ dở giữa chừng rồi quay lại | Có test case, chưa automation | TC-247 — Kiểm tra lưu cache bản nháp hồ sơ rút gọn |

## Open questions

1. Khi khách vãng lai nhập số điện thoại đã tồn tại, hệ thống xử lý thế nào? — cần PO xác nhận, ưu tiên cao — **Đã chốt (Hà Đinh, 2026-09-24):** thì hệ thống sẽ thực hiện đăng nhập luôn cho user đó sau khi user đó OTP thành công
2. Hồ sơ rút gọn gồm những trường bắt buộc nào? — **Đã chốt (Hà Đinh, 2026-09-24):** các thông tin hiển thị trong popup apply đều là trường bắt buộc, còn form đó hiển thị trường nào là do người đăng tin setting ở hệ thống của họ
3. Tài khoản tạo ngầm qua luồng này khác gì tài khoản đăng ký bình thường ở REQ-001? — **Đã chốt (Hà Đinh, 2026-09-24):** không khác gì cả, nó sẽ thực hiện tạo tài khoản cho user với thông tin như tạo tài khoản bằng số điện thoại, sau khi tạo xong thì user phải chấp nhận consent form thì user mới tiếp tục apply được
4. Vì sao thành viên đã đăng nhập vẫn có thể bị hỏi OTP khi ứng tuyển? — **Đã chốt (Hà Đinh, 2026-09-24):** vì thông tin số điện thoại chưa xác thực thì vẫn bị hỏi OTP
5. Xử lý popup nhắc nhở đăng nhập nhanh cho khách vãng lai? — **Đã chốt (Khảo sát QC 2026-10-03):** Khi khách vãng lai mở form ứng tuyển không cần CV, hệ thống hiển thị popup "Khoan đã, Hình như bạn chưa đăng nhập?". Khách vãng lai bấm nút [X] để tiếp tục luồng nộp đơn mà không cần đăng nhập trước.
6. Đơn không CV tạo trước khi release JS-9044 có hiển thị "Không có CV" không? — cần PO xác nhận (Q2 của JS-9044), chưa kiểm được vì thiếu dữ liệu cũ.
7. Khi đổi ngôn ngữ sang English, "Không có CV" có phải dịch không? — cần PO xác nhận (Q4 của JS-9044). QC 25/11/2026: header đã dịch nhưng text này vẫn tiếng Việt.
