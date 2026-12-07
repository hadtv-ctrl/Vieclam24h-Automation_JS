# Test case — REQ-007 Tìm kiếm việc làm qua trợ lý Chop AI chatbot

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-025 | AC-022 | Người dùng tìm kiếm, lọc và xem việc làm qua Chop AI chatbot trên desktop | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-093 | AC-022 | Tìm kiếm việc làm lần lượt theo tỉnh thành và quận huyện trọng điểm | P2 | Có | tests/e2e/desktop/job_search_by_cities-bdd.spec.js |
| TC-094 | AC-022 | Tìm kiếm việc làm từ trang chủ, áp dụng bộ lọc và xem chi tiết tin tuyển dụng | P2 | Có | tests/e2e/desktop/job_search_filter_detail-bdd.spec.js |
| TC-049 | AC-022 | Kiểm thử hiển thị và điều hướng phân trang danh sách việc làm trong Job Drawer của Chatbot (các trường hợp 0 kết quả, 1 trang, nhiều trang, nút biên trang đầu/cuối và tải danh sách lớn) | P2 | Có | tests/e2e/desktop/kiem-thu-hien-thi-va-dieu-huong-phan-trang-danh-sach-viec-la.spec.js |
| TC-050 | AC-022 | Kiểm thử quản lý vòng đời và tính toàn vẹn phiên hội thoại Chatbot (khôi phục ngữ cảnh < 24 giờ, hết hạn sau 24 giờ, các mốc thời gian biên, xóa cache/storage và đồng bộ đa tab) | P2 | Có | tests/e2e/desktop/kiem-thu-quan-ly-vong-doi-va-tinh-toan-ven-phien-hoi-thoai-c.spec.js |
| TC-107 | AC-027 | Khách vãng lai thấy 3 câu mẫu đầu của cấu hình admin ở floating panel, dialog Hỏi Chớp và dropdown tìm kiếm | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js<br>tests/e2e/mobile-web/chop-web-cau-mau-theo-config-bdd.mobile.spec.js |
| TC-108 | AC-028 | Khách chọn câu mẫu ở floating panel, gửi và đăng nhập thì Chớp nhận đúng câu đã chọn | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js |
| TC-109 | AC-029 | Ứng viên có job goal không có mức lương thấy chip lương lấy câu salary_min đầu tiên của cấu hình | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js |
| TC-210 | AC-097 | Job title viết HOA trùng title gợi ý thì filter Occupation chỉ có 1 title, không hiện "+1" (regression JS-9033) | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-211 | AC-098 | Xoá job title trong filter Occupation thì nút Áp dụng bị disabled, chỉ còn Xoá bộ lọc (regression JS-9023) | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-253 | AC-126 | Chatbot Chớp không tìm thấy việc làm phù hợp (desktop) | P1 | Chưa | — |
| TC-254 | AC-127 | Ứng tuyển trực tiếp từ Job Drawer trong danh sách việc của chatbot (desktop) | P1 | Chưa | — |


## Chi tiết

### TC-025 — Tìm kiếm và lọc việc làm qua Chop AI chatbot

- **Precondition**: người dùng mở trang tìm kiếm việc làm, đã đóng các modal popup/guest prompt.
- **Dữ liệu**: `data/chopChatbotData.json` gồm từ khóa tìm kiếm (`searchKeyword`), ngành nghề lọc, khu vực lọc (`locationFilter`), mức lương lọc (`salaryHighOption`), và từ khóa kinh nghiệm (`experienceKeyword`).
- **Các bước**:
  1. Mở cửa sổ Chop AI chatbot và đăng nhập tài khoản.
  2. Nhập từ khóa tìm kiếm việc làm vào ô chat và gửi tin nhắn.
  3. Chọn địa điểm (TP.HCM) và mức lương khởi điểm từ gợi ý của bot.
  4. Xác nhận số lượng việc làm phù hợp và mở drawer kết quả việc làm.
  5. Lọc theo ngành nghề, kiểm tra áp dụng rồi xóa bộ lọc.
  6. Lọc theo khu vực (Quận 1, Quận 4, Quận 3 tại TP.HCM), kiểm tra hiển thị rồi xóa bộ lọc.
  7. Lọc theo mức lương từ 15 triệu trở lên, kiểm tra hiển thị rồi xóa bộ lọc.
  8. Tìm kiếm theo kinh nghiệm qua chat và chỉnh sửa bộ lọc kinh nghiệm (từ 3 năm về 2 năm).
  9. Xóa toàn bộ bộ lọc và mở xem chi tiết một tin tuyển dụng gợi ý.
  10. Đóng modal chi tiết việc làm và điều hướng quay về trang chủ.
- **Expected result thực tế kiểm chứng**:
  - Số lượng công việc phù hợp hiển thị trong bot — Có assertion kiểm chứng.
  - Các chip/nhãn bộ lọc (khu vực, lương, kinh nghiệm) phản ánh chính xác lựa chọn — Có assertion kiểm chứng.
  - Điều hướng quay về trang chủ thành công — Có assertion kiểm chứng.
- **Đánh giá**: Kịch bản kiểm thử bao phủ toàn diện luồng tương tác với trợ lý ảo Chop AI từ nhập liệu, trắc nghiệm đến quản lý bộ lọc đa chiều.

### TC-093 — Tìm kiếm việc làm lần lượt theo tỉnh thành và quận huyện trọng điểm

- **Precondition**: người dùng mở trang tìm kiếm việc làm, đã đóng các modal popup/guest prompt.
- **Các bước**:
  1. Truy cập trang chủ và điều hướng đến trang tìm kiếm việc làm.
  2. Lần lượt chọn tỉnh thành và quận huyện đại diện (Hà Nội - Cầu Giấy, TP.HCM - Quận 1, Đà Nẵng - Hải Châu, Bình Dương - Thủ Dầu Một, Hải Phòng - Ngô Quyền, Cần Thơ - Ninh Kiều).
  3. Bấm Tìm kiếm và xác nhận kết quả lọc được áp dụng.
  4. Mở xem chi tiết một tin tuyển dụng.
- **Expected result thực tế kiểm chứng**:
  - URL trang tìm kiếm tải đúng và bộ lọc địa điểm được áp dụng.
  - Trang chi tiết việc làm mở thành công và hiển thị tiêu đề tin tuyển dụng.

### TC-094 — Tìm kiếm việc làm từ trang chủ, áp dụng bộ lọc và xem chi tiết tin tuyển dụng

- **Precondition**: người dùng truy cập trang chủ và đóng các popup cản trở.
- **Các bước**:
  1. Chọn ngành nghề 'Bán sỉ - Bán lẻ' để điều hướng sang trang tìm kiếm việc làm.
  2. Lọc theo tỉnh thành 'TP.HCM' và bấm Tìm kiếm.
  3. Tuần tự áp dụng 8 bộ lọc ngang (Tuyển nhanh, Việc không cần CV, Kinh nghiệm, Mức lương, Cấp bậc, Trình độ, Loại công việc, Giới tính) và xóa lọc sau mỗi lần.
  4. Mở xem chi tiết một tin tuyển dụng.
- **Expected result thực tế kiểm chứng**:
  - Trang chủ và logo hiển thị đầy đủ trước khi chọn ngành nghề.
  - URL trang tìm kiếm việc làm tải chính xác và các bộ lọc cập nhật danh sách việc làm.
  - Trang chi tiết việc làm mở thành công và hiển thị tiêu đề tin tuyển dụng.

## Ứng viên automation cho REQ-007

| Test case đề xuất | AC liên quan | Vì sao đáng automation | Ưu tiên |
|---|---|---|---|
| Ứng tuyển nhanh việc làm trực tiếp từ Drawer của chatbot | AC-022 | Nối liền luồng tìm kiếm sang ứng tuyển | P1 |
| Tìm kiếm bằng từ khóa không có việc làm phù hợp (Zero-result) | AC-022 | Kiểm tra xử lý biên khi không có việc | P2 |
| Tự động phục hồi phiên chat khi mất kết nối | AC-022 | Đảm bảo trải nghiệm liền mạch của người dùng | P3 |


### TC-049 — Kiểm thử hiển thị và điều hướng phân trang danh sách việc làm trong Job Drawer của Chatbot

- **Loại:** Chức năng / Tích hợp | **Ưu tiên:** P2 | **Kỹ thuật:** Phân tích giá trị biên / Luồng kiểm thử liên hoàn
- **Automation:** Có
- **Tiền điều kiện:** Người dùng đã đăng nhập và đang mở cửa sổ Chatbot Chop AI.
- **Dữ liệu kiểm thử:**
  - Tìm kiếm không có việc: từ khóa `xyz123nonexistentjob` (0 kết quả)
  - Tìm kiếm số lượng ít: kết quả 1 việc làm (<= 1 trang)
  - Tìm kiếm thông thường: kết quả 25 việc làm (nhiều trang, page size = 10)
  - Tải danh sách lớn: kết quả 500+ việc làm (stress UI)
> *Ghi chú nghiệp vụ:* Kịch bản hợp nhất từ các kiểm thử phân trang Job Drawer trước đây theo quyết định Q-1. Kiểm chứng đầy đủ trạng thái rỗng (empty state), ẩn hiện bộ phân trang khi <= 1 trang, trạng thái disabled của nút điều hướng trang đầu/trang cuối, duy trì trang khi chuyển đổi tin nhắn và hiệu năng hiển thị danh sách lớn.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhập từ khóa không tồn tại `xyz123nonexistentjob` vào chatbot | Chatbot phản hồi thông báo không tìm thấy việc; Job Drawer hiển thị trạng thái rỗng và không hiện phân trang |
| 2 | Nhập câu lệnh trả về đúng 1 việc làm | Job Drawer hiển thị 1 việc làm; thanh phân trang ẩn đi hoặc các nút Next/Prev ở trạng thái disabled |
| 3 | Nhập tìm kiếm việc làm trả về 25 kết quả | Job Drawer hiển thị 10 việc/trang; nút 'Trang trước' disabled ở Trang 1; bấm 'Next' tải trang tiếp theo mượt mà |
| 4 | Chuyển đến trang cuối cùng của kết quả | Nút 'Trang tiếp' chuyển sang trạng thái disabled, nút 'Trang trước' enabled |
| 5 | Đóng Drawer, chat thêm 1 tin và mở lại Drawer | Job Drawer duy trì trạng thái phân trang nhất quán, không lỗi hiển thị |
| 6 | Thử nghiệm với kết quả lớn (500+ việc làm) | Tính toán chính xác tổng số trang, chuyển trang mượt mà không vỡ layout |


### TC-050 — Kiểm thử quản lý vòng đời và tính toàn vẹn phiên hội thoại Chatbot

- **Loại:** Chức năng / Tích hợp | **Ưu tiên:** P2 | **Kỹ thuật:** Quản lý vòng đời / Temporal boundary / Multi-tab
- **Automation:** Có
- **Tiền điều kiện:** Người dùng đã có tương tác với Chatbot, thiết lập Active Target và Maturity Score.
- **Dữ liệu kiểm thử:**
  - Ngữ cảnh phiên: Active Target = 'Senior QA Automation', Maturity Score = 80%
  - Các mốc thời gian: < 24 giờ (2 giờ, cận trên 23h59), tròn 24h00, quá hạn 25 giờ
  - Thao tác xóa cache/storage client-side; Mở đồng thời 2 tab trình duyệt
> *Ghi chú nghiệp vụ:* Kịch bản hợp nhất từ các kiểm thử vòng đời phiên chatbot trước đây theo quyết định Q-2. Đảm bảo: tự động khôi phục ngữ cảnh hội thoại khi quay lại dưới 24h (kể cả mốc biên 23:59), tự động tạo phiên mới khi quá hạn >= 24h hoặc khi người dùng xóa cache, duy trì tính toàn vẹn của Active Target/Maturity Score và đồng bộ phiên hai chiều giữa nhiều tab trình duyệt.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Tạo phiên chat với mục tiêu 'Senior QA Automation' và Maturity Score 80%, sau đó đóng trình duyệt | Dữ liệu phiên hội thoại được ghi nhận lưu trữ |
| 2 | Truy cập lại sau 2 giờ (mốc < 24h) và mở lại Chop AI | Phiên cũ được khôi phục nguyên vẹn: Lịch sử chat, Active Target và Maturity Score giữ nguyên |
| 3 | Kiểm tra tại điểm biên cận trên 23 giờ 59 phút | Hệ thống vẫn xác định phiên còn hiệu lực (< 24h) và khôi phục ngữ cảnh thành công |
| 4 | Mở ứng dụng trên Tab B của cùng trình duyệt | Tab B đồng bộ chính xác toàn bộ lịch sử hội thoại và ngữ cảnh phiên giống Tab A |
| 5 | Kiểm tra khi vượt quá 24 giờ (24:00:00 hoặc 25 giờ) | Phiên cũ hết hạn; hệ thống tự động khởi tạo phiên mới sạch hoàn toàn |
| 6 | Xóa Cookies & LocalStorage của trình duyệt và mở Chatbot | Hệ thống khởi tạo phiên mới sạch sẽ, an toàn, không gây crash giao diện |

### TC-107 — Câu mẫu Chớp hiển thị theo cấu hình admin (khách vãng lai)

- **Loại:** Chức năng / Regression | **Ưu tiên:** P1 | **Nền tảng:** Desktop 1920, Mobile Web (Pixel 7)
- **Tiền điều kiện:** Khách vãng lai, chưa đăng nhập. Popup quảng cáo hằng ngày và popup nhắc đăng nhập được tắt trong precondition (ngoài phạm vi).
- **Dữ liệu:** câu mẫu kỳ vọng đọc trực tiếp từ cấu hình `seeker_chatbot_default_prompts` (không hard-code), nên test vẫn đúng khi admin đổi câu mẫu.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở trang chủ | Floating panel hiển thị đúng 3 câu đầu của cấu hình, đúng thứ tự |
| 2 | Đóng floating panel, bấm "Hỏi Chớp" | Dialog "Hỏi Chớp bất cứ điều gì" hiển thị đúng 3 câu đầu của cấu hình |
| 3 | Đóng dialog, bấm vào ô tìm kiếm | Section "Hỏi Chớp - Trợ lý AI" trong dropdown hiển thị đúng 3 câu đầu của cấu hình |

### TC-108 — Gửi câu mẫu từ floating panel tới Chớp

- **Loại:** E2E | **Ưu tiên:** P1 | **Nền tảng:** Desktop
- **Tiền điều kiện:** Khách vãng lai; tài khoản đăng nhập tạo từ API đăng ký.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Chọn câu mẫu đầu tiên ở floating panel | Câu được điền vào ô nhập của panel |
| 2 | Bấm gửi | Chuyển tới trang Chớp (`/chop-tro-ly-ai.html?chat_entry=…`) và yêu cầu đăng nhập |
| 3 | Đăng nhập bằng SĐT + OTP | Hội thoại Chớp chứa đúng câu mẫu đã chọn |

### TC-109 — Câu mẫu dự phòng cho slot lương

- **Loại:** E2E | **Ưu tiên:** P1 | **Nền tảng:** Desktop
- **Tiền điều kiện:** Tài khoản tạo từ API; job goal đặt qua API `POST /seeker/fe/onboarding/job-goals` (Hà Nội / Kế toán / lương Thoả thuận), dữ liệu ở `data/chopWebData.json`.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Đăng nhập ở trang chủ, mở dialog "Hỏi Chớp" | Có 3 chip |
| 2 | Kiểm tra chip | Chip 1–2 bắt đầu bằng "Tôi muốn tìm việc" (cá nhân hoá theo job goal); chip 3 là câu `salary_min` đầu tiên trong cấu hình |

### TC-210 — Occupation viết HOA không tạo "+1" (JS-9033)

- **Tiền điều kiện:** tài khoản ứng viên tạo từ API, đăng nhập trong Chớp (`/chop-tro-ly-ai.html`). Dữ liệu `data/chopChatbotData.json` → `occupationRegression`.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Gửi "tìm việc KẾ TOÁN NỘI BỘ tại TP.HCM lương từ 10 triệu", mở danh sách kết quả | Drawer "Công việc gợi ý cho bạn" mở |
| 2 | Xem chip Occupation | Chỉ "Kế toán nội bộ", không có "+1" |
| 3 | Mở filter Occupation | Đúng 1 option được chọn (icon check) và chỉ có 1 option "Kế toán nội bộ" bất kể hoa/thường |

### TC-211 — Xoá job title thì Áp dụng disabled (JS-9023)

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Như TC-210 bước 1, mở filter Occupation | Có 1 job title được chọn |
| 2 | Bấm X xoá job title trong ô tìm kiếm ngành nghề | Ô trống, không còn option nào được chọn |
| 3 | Kiểm tra nút ở chân panel | "Áp dụng" disabled, "Xoá bộ lọc" bấm được |

## Test case bổ sung 2026-12-04 — chưa automation

Dựng từ các nhánh "Chưa phủ"/"Đã quy hoạch" trong requirement. Bước nào đánh dấu **Needs confirmation** thì chưa được viết script cho tới khi PO/BA chốt expected result.

### TC-253 — Chatbot Chớp không tìm thấy việc làm phù hợp

- **AC:** AC-126 | **Nền tảng:** Desktop | **Ưu tiên:** P1 | **Kỹ thuật:** Negative / Empty state
- **Automation:** Chưa | **Trạng thái expected:** Needs confirmation
- **Tiền điều kiện:** Đang ở trang tìm việc, mở Chop AI chatbot
- **Dữ liệu kiểm thử:** Từ khoá vô nghĩa, ví dụ "zzq khong co ket qua"

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhập từ khoá không có kết quả | Chatbot trả lời không có việc làm phù hợp, không hiện số lượng 0 kèm danh sách rỗng |
| 2 | Quan sát gợi ý tiếp theo | **Needs confirmation:** chatbot gợi ý nới bộ lọc / câu mẫu khác |
| 3 | Nhập từ khoá hợp lệ | Chatbot hoạt động bình thường như AC-022 |

### TC-254 — Ứng tuyển trực tiếp từ Job Drawer trong danh sách việc của chatbot

- **AC:** AC-127 | **Nền tảng:** Desktop | **Ưu tiên:** P1 | **Kỹ thuật:** End-to-end
- **Automation:** Chưa | **Trạng thái expected:** Needs confirmation
- **Tiền điều kiện:** Đã đăng nhập, có CV; chatbot đã trả về danh sách việc làm
- **Dữ liệu kiểm thử:** CV trong `data/applyJobData.json`

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở chi tiết một việc trong Job Drawer của chatbot | Drawer hiển thị nút ứng tuyển |
| 2 | Bấm ứng tuyển và hoàn tất bằng CV | Hiển thị ứng tuyển thành công, không rời khỏi phiên chat |
| 3 | Mở Việc làm đã ứng tuyển | Đơn vừa nộp có trong danh sách với link CV (AC-100) |
