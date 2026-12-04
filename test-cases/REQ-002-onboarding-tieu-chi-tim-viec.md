# Test case — REQ-002 Onboarding tiêu chí tìm việc

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-007 | AC-005 AC-006 AC-007 | Hoàn tất năm bước onboarding trên desktop | P1 | Có | tests/e2e/desktop/onboarding-bdd.spec.js |
| TC-008 | AC-005 AC-006 AC-007 | Hoàn tất năm bước onboarding trên mobile web | P1 | Có | tests/e2e/mobile-web/onboarding-bdd.mobile.spec.js |
| TC-031 | AC-005 | Xác nhận thành công khi bỏ trống trường tùy chọn (trường tùy chọn theo quyết định) | P2 | Có | tests/e2e/desktop/xac-nhan-thanh-cong-khi-bo-trong-truong-tuy-chon-truong-tuy-.spec.js |
| TC-035 | AC-005 | Kiểm tra đóng modal onboarding giữa chừng và kiểm tra trạng thái trang chủ | P1 | Có | tests/e2e/desktop/dong-modal-onboarding-giua-chung.spec.js |
| TC-041 | AC-005 | Kiểm thử luồng Bỏ qua Onboarding (Skip flow) và hiển thị lại Onboarding khi đăng nhập lại mà tiêu chí còn thiếu | P2 | Có | tests/e2e/desktop/kiem-thu-luong-bo-qua-onboarding-skip-flow-va-duy-tri-trang.spec.js |
| TC-213 | AC-007 | Hoàn tất onboarding rồi đối chiếu tiêu chí đã khai tại trang Hồ sơ (Tiêu chí tìm việc) (desktop) | P0 | Chưa | — |
| TC-214 | AC-006 | Quay lại bước trước trong onboarding và sửa lựa chọn (desktop) | P2 | Chưa | — |
| TC-215 | AC-006 | Chọn nhiều khu vực / nhiều ngành nghề trong một bước onboarding (desktop) | P2 | Chưa | — |
| TC-216 | AC-006 | Bỏ trống một bước onboarding rồi bấm "Tiếp theo >" (desktop) | P1 | Chưa | — |


## Chi tiết

### TC-007 và TC-008 — Hoàn tất onboarding

- **Precondition**: người dùng đã đăng nhập qua fixture xác thực và modal onboarding đang mở ở bước 1.
- **Dữ liệu**: `data/onboardingData.json` gồm khu vực (nút và tùy chọn), ngành nghề, công việc mong muốn, mức lương, số năm kinh nghiệm.
- **Các bước**: chọn khu vực, chọn ngành nghề, nhập công việc mong muốn rồi chọn từ danh sách gợi ý, chọn mức lương, chọn số năm kinh nghiệm, bấm hoàn tất.
- **Expected result thực tế đang kiểm**:
  - Ô chọn khu vực hiển thị ở bước 1 — Có assertion.
  - Dropdown ngành nghề hiển thị ở bước 2 — Có assertion.
  - Ô nhập công việc mong muốn hiển thị ở bước 3 — Có assertion.
  - Danh sách gợi ý công việc hiện ra rồi ẩn đi sau khi chọn — Có assertion cả hai chiều.
  - Tiêu đề bước 5 hiển thị — Có assertion.
  - Nút hoàn tất hiển thị trước khi bấm — Có assertion.
  - Modal đóng lại sau khi hoàn tất — Có assertion.
  - Tiêu chí vừa khai được lưu lại — **Không kiểm chứng**. Không có bước nào mở lại hồ sơ để đối chiếu.
- **Điểm yếu nghiêm trọng của test case này**: bước 4 và bước 5 đều có nhánh "nếu tiêu đề bước không hiển thị thì kết thúc bước và đi tiếp". Nghĩa là nếu modal tự đóng sau bước 3, test **vẫn xanh** dù hai bước cuối chưa bao giờ chạy. Cần làm rõ nghiệp vụ ở REQ-002 rồi siết lại nhánh này.
- **Ghi chú độ ổn định**: thời gian chờ đặt tới bốn phút cho cả kịch bản, dài hơn mọi luồng khác cùng độ phức tạp.

## Ứng viên automation cho REQ-002

| Test case đề xuất | AC liên quan | Vì sao đáng automation | Ưu tiên |
|---|---|---|---|
| Đối chiếu tiêu chí đã khai tại trang Hồ sơ sau khi hoàn tất | AC-007 | Biến onboarding từ "bấm được" thành "lưu đúng" | P0 |
| Đóng modal giữa chừng rồi đăng nhập lại | AC-005 | Quyết định dữ liệu dở dang có mất không, rủi ro dữ liệu | P1 |
| Bỏ trống một bước rồi bấm Tiếp tục | AC-006 | Xác định bước nào bắt buộc, hiện chưa ai biết | P1 |
| Quay lại bước trước và sửa lựa chọn | AC-006 | Luồng điều hướng ngược hoàn toàn chưa được phủ | P2 |
| Chọn nhiều ngành nghề cùng lúc | AC-006 | Giá trị biên của dữ liệu đầu vào | P2 |


### TC-031 — Xác nhận thành công khi bỏ trống trường tùy chọn (trường tùy chọn theo quyết định)

- **Loại:** Chức năng | **Ưu tiên:** P2 | **Kỹ thuật:** Phân tích giá trị biên / Quyết định chốt
- **Automation:** Có
- **Tiền điều kiện:** Người dùng đang ở màn hình đăng ký / nhập liệu
- **Dữ liệu kiểm thử:** Bỏ trống trường trường tùy chọn
> *Ghi chú nghiệp vụ:* Kiểm thử luồng rẽ nhánh từ quyết định Q-1: trường tùy chọn không bắt buộc.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhập đầy đủ các trường thông tin bắt buộc khác | Các trường bắt buộc hợp lệ |
| 2 | Để trống trường trường tùy chọn và bấm gửi form | Hệ thống xử lý thành công, không báo lỗi thiếu trường tùy chọn |


### TC-035 — Kiểm tra đóng modal onboarding giữa chừng và kiểm tra trạng thái trang chủ

- **Loại:** Chức năng | **Ưu tiên:** P1 | **Kỹ thuật:** Kiểm thử luồng bỏ qua / State transition
- **Automation:** Có
- **Tiền điều kiện:** Người dùng đã đăng nhập và thấy modal Onboarding (Bước 1)
- **Dữ liệu kiểm thử:** Bấm nút đóng modal
- > *Ghi chú nghiệp vụ:* Kiểm thử khả năng bỏ qua onboarding mà không gây treo màn hình hoặc mất quyền truy cập trang chủ.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Bấm nút đóng modal onboarding giữa chừng | Modal onboarding đóng lại thành công |
| 2 | Kiểm tra giao diện trang chủ | Nội dung trang chủ hiển thị đầy đủ, không còn overlay chặn tương tác |


### TC-041 — Kiểm thử luồng Bỏ qua Onboarding (Skip flow) và hiển thị lại Onboarding khi đăng nhập lại mà tiêu chí còn thiếu

- **Loại:** Chức năng / Tích hợp | **Ưu tiên:** P2 | **Kỹ thuật:** Luồng kiểm thử trạng thái / Lifecycle
- **Automation:** Có
- **Spec:** `tests/e2e/desktop/kiem-thu-luong-bo-qua-onboarding-skip-flow-va-duy-tri-trang.spec.js`
- **Tiền điều kiện:** Tài khoản người dùng mới tạo chưa từng onboarding, đang ở màn hình trang chủ sau khi đăng nhập lần đầu.
- **Dữ liệu kiểm thử:** Tài khoản test mới tạo qua API cho mỗi lần chạy (đăng nhập lại bằng SĐT, OTP SMS `1111`)
> *Ghi chú nghiệp vụ:* Kịch bản hợp nhất từ các case kiểm thử phân mảnh trước đây theo các quyết định chốt Q-1 và Q-2. Đảm bảo tính năng bỏ qua Onboarding hoạt động trơn tru ngay từ bước đầu tiên. **Cập nhật 2026-11-06 (QA xác nhận):** môi trường testing cấu hình Onboarding hiển thị hơn 1 lần/ngày — khi tiêu chí tìm việc (thông tin Onboarding) còn thiếu, Onboarding hiển thị lại mỗi khi người dùng quay lại trang chủ / đăng nhập lại; đây là hành vi đúng, không phải bug. (Lưu ý: Luồng đồng bộ dữ liệu Onboarding sang Tiêu chí tìm việc được kiểm chứng tập trung tại kịch bản kiểm thử thuộc REQ-005).

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Đăng nhập tài khoản mới vào hệ thống | Modal Onboarding hiển thị tại Bước 1 kèm nút 'Bỏ qua' (Skip) |
| 2 | Nhấn nút 'Bỏ qua' (Skip) trên modal Onboarding | Modal đóng lại ngay lập tức, overlay biến mất, người dùng truy cập trang chủ bình thường |
| 3 | Thực hiện Đăng xuất khỏi hệ thống | Đăng xuất thành công, chuyển hướng về trang Đăng nhập |
| 4 | Đăng nhập lại với tài khoản vừa thao tác | Đăng nhập thành công; do tiêu chí tìm việc còn thiếu nên modal Onboarding hiển thị lại từ Bước 1 kèm nút 'Bỏ qua', bấm 'Bỏ qua' thì modal đóng và trang chủ dùng bình thường |

## Test case bổ sung 2026-12-04 — chưa automation

Dựng từ các nhánh "Chưa phủ"/"Đã quy hoạch" trong requirement. Bước nào đánh dấu **Needs confirmation** thì chưa được viết script cho tới khi PO/BA chốt expected result.

### TC-213 — Hoàn tất onboarding rồi đối chiếu tiêu chí đã khai tại trang Hồ sơ (Tiêu chí tìm việc)

- **AC:** AC-007 | **Nền tảng:** Desktop | **Ưu tiên:** P0 | **Kỹ thuật:** Data integrity / End-to-end
- **Automation:** Chưa | **Trạng thái expected:** Inferred
- **Tiền điều kiện:** Tài khoản mới tạo qua API, chưa khai tiêu chí, modal onboarding đang ở bước 1/5
- **Dữ liệu kiểm thử:** `data/onboardingData.json` (khu vực, ngành nghề, công việc mong muốn, mức lương, số năm kinh nghiệm)
> *Ghi chú:* Hiện TC-007/TC-008 chỉ kiểm modal đóng, chưa kiểm dữ liệu được lưu. Đồng bộ onboarding → Tiêu chí tìm việc đã ghi ở ghi chú TC-041.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Hoàn tất đủ 5 bước onboarding | Khối onboarding đóng lại (AC-007) |
| 2 | Mở trang Hồ sơ → Tiêu chí tìm việc | Khu vực, ngành nghề, công việc mong muốn, mức lương, số năm kinh nghiệm khớp đúng giá trị đã chọn ở 5 bước |
| 3 | Tải lại trang chủ | Onboarding không hiển thị lại vì tiêu chí đã đủ |

### TC-214 — Quay lại bước trước trong onboarding và sửa lựa chọn

- **AC:** AC-006 | **Nền tảng:** Desktop | **Ưu tiên:** P2 | **Kỹ thuật:** Điều hướng ngược / State transition
- **Automation:** Chưa | **Trạng thái expected:** Needs confirmation
- **Tiền điều kiện:** Tài khoản mới, modal onboarding đang ở bước 3/5
- **Dữ liệu kiểm thử:** Khu vực A ở lần chọn đầu, khu vực B khi sửa lại
> *Ghi chú:* Nếu PO xác nhận không có nút Quay lại thì đổi TC thành kiểm "không có điều hướng ngược" và ghi vào REQ-002.

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Bấm nút Quay lại (nếu có) ở bước 3 | **Needs confirmation:** onboarding có nút Quay lại không; nếu có, bước 2 hiển thị với lựa chọn cũ được giữ |
| 2 | Quay về bước 1, đổi sang khu vực B, đi tiếp tới hết | Các bước sau vẫn giữ lựa chọn đã làm |
| 3 | Mở trang Hồ sơ → Tiêu chí tìm việc | Lưu khu vực B, không còn khu vực A |

### TC-215 — Chọn nhiều khu vực / nhiều ngành nghề trong một bước onboarding

- **AC:** AC-006 | **Nền tảng:** Desktop | **Ưu tiên:** P2 | **Kỹ thuật:** Phân tích giá trị biên
- **Automation:** Chưa | **Trạng thái expected:** Needs confirmation
- **Tiền điều kiện:** Tài khoản mới, modal onboarding ở bước 1/5
- **Dữ liệu kiểm thử:** Danh sách khu vực phổ biến và ngành nghề

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Chọn lần lượt nhiều khu vực ở bước 1 | **Needs confirmation:** số khu vực tối đa (Mini-onboarding REQ-008 cho tối đa 5); khi đạt tối đa thì lựa chọn còn lại bị khoá |
| 2 | Ở bước 2 chọn nhiều ngành nghề | Giới hạn số ngành nghề theo quyết định PO |
| 3 | Hoàn tất và mở Tiêu chí tìm việc | Lưu đủ các giá trị đã chọn |

### TC-216 — Bỏ trống một bước onboarding rồi bấm "Tiếp theo >"

- **AC:** AC-006 | **Nền tảng:** Desktop | **Ưu tiên:** P1 | **Kỹ thuật:** Negative / Validation
- **Automation:** Chưa | **Trạng thái expected:** Needs confirmation
- **Tiền điều kiện:** Tài khoản mới, modal onboarding ở bước 1/5
- **Dữ liệu kiểm thử:** Không chọn giá trị nào
> *Ghi chú:* Kết quả của TC này xác định ràng buộc bắt buộc của từng bước — hiện chưa ai biết (Ứng viên automation P1 của REQ-002).

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Không chọn khu vực, bấm "Tiếp theo >" | **Needs confirmation:** nút bị khoá hoặc báo lỗi bắt buộc, hoặc cho qua (bước tuỳ chọn) |
| 2 | Lặp lại cho từng bước 2–5 | Ghi nhận bước nào bắt buộc, bước nào tuỳ chọn |
