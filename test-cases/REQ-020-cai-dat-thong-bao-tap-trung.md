# Test case — REQ-020 Cài đặt thông báo hợp nhất (JS-8779)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-236 | AC-117 | Vào "Cài đặt thông báo" từ menu tài khoản: 3 mục điều hướng, 3 section, đủ 11 nhóm hệ thống với label kênh mặc định | P1 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |
| TC-237 | AC-118 | Tắt Email → "Ứng dụng"; tắt Ứng dụng → "Tắt thông báo", giữ sau reload; bật lại Email → "Email" | P1 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |
| TC-238 | AC-119 | API lưu trả 500: toast lỗi, label giữ "Ứng dụng, Email", reload thấy server không đổi | P2 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |

Hiện trạng automation (04/12/2026): TC-236 → TC-238 PASS trên QC (Desktop Chrome). Mobile Web, đồng bộ đa
nền tảng, unsubscribe email giữ thủ công theo checklist Jira JS-8779 / JS-9106.

## Chi tiết

Chung: QC, Desktop 1920, tài khoản mới qua fixture `authenticatedUser` (mọi nhóm ở giá trị mặc định).
TC-237 và TC-238 dùng hai nhóm khác nhau (`toggleGroup`, `errorGroup` trong `data/jobAlertData.json`) vì
các test trong cùng worker dùng chung tài khoản; TC-236 chạy trước nên thấy giá trị mặc định.

### TC-236 — Lối vào và cấu trúc

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Avatar > "Hỗ trợ và thông báo" > "Cài đặt thông báo" | URL `/cai-dat-thong-bao.html` |
| 2 | Quan sát điều hướng | 3 link: Thông báo việc làm đã lưu, Thông báo từ hệ thống, Nhà tuyển dụng đang theo dõi; có 3 heading section |
| 3 | Quan sát section hệ thống | 11 nhóm, label mặc định đúng bảng trong `systemGroupsDefault` |

### TC-237 — Bật/tắt kênh

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở selector "Cập nhật trạng thái hồ sơ sau ứng tuyển", tắt Email | Request `enabled: false`; switch Email tắt, Ứng dụng bật; label "Ứng dụng" |
| 2 | Tắt Ứng dụng | Label "Tắt thông báo" |
| 3 | Tải lại trang | Label vẫn "Tắt thông báo" |
| 4 | Bật lại Email | Request `enabled: true`; label "Email" |

### TC-238 — Lỗi khi lưu

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở selector "Thông báo việc làm phù hợp", giả lập API lưu trả 500, tắt Email | Toast "Đã có lỗi xảy ra, vui lòng thử lại sau." |
| 2 | Quan sát label | Vẫn "Ứng dụng, Email" |
| 3 | Tải lại trang | Vẫn "Ứng dụng, Email" |
