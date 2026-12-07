# Test case — REQ-019 Tạo thông báo việc làm từ trang tìm kiếm (JS-8826, JS-9156, JS-9104)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-234 | AC-113 AC-114 AC-115 | Mạng chậm, bấm liên tiếp 3 lần "Tạo thông báo việc làm": nút khoá + loading, chỉ 1 request / 1 alert với giá trị mặc định; mở lại bộ lọc không tạo trùng | P1 | Có | tests/e2e/desktop/job-alert-tim-kiem-js-9156.spec.js |
| TC-235 | AC-113 AC-116 | Lọc 2 xã/phường TP.HCM rồi tạo alert: request giữ `district_ids`, trang Cài đặt thông báo hiện chip "TP.HCM (2 xã/phường)" | P1 | Có | tests/e2e/desktop/job-alert-tim-kiem-js-9156.spec.js |

Hiện trạng automation (04/12/2026): TC-234, TC-235 PASS trên QC (Desktop Chrome). Phần còn lại của
checklist Jira JS-8826 / JS-9156 / JS-8937 giữ thủ công (xem REQ-019 mục 3).

## Chi tiết

Chung: QC, Desktop 1920, ứng viên mới đăng ký qua fixture `authenticatedUser`. Mỗi worker dùng chung một
tài khoản nên mỗi TC dùng bộ lọc riêng trong `data/jobAlertData.json` và so sánh số alert tương đối.

### TC-234 — Chống bấm trùng

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở `/tim-kiem-viec-lam-nhanh?q=kế toán&experience_range=4` | Có nút "Tạo thông báo việc làm", chưa có "Đã lưu tìm kiếm" |
| 2 | Giữ request `seeker-job-alert/save` (mô phỏng mạng chậm), bấm 3 lần liên tiếp vào nút | Nút `disabled`, `aria-busy="true"`, chỉ 1 request được gửi |
| 3 | Thả request | "Đã lưu tìm kiếm" + "2 ngày một lần"; "Tìm kiếm đã lưu" +1; body: frequency 2, email 1, app 1 |
| 4 | Mở lại đúng bộ lọc | Vẫn "Đã lưu tìm kiếm", không có nút tạo, số alert không đổi |

### TC-235 — Giữ địa điểm xã/phường (JS-9104)

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở `/tim-kiem-viec-lam-nhanh?q=Phục vụ&districts=220003430,220003429` | Bộ lọc chưa lưu |
| 2 | Bấm "Tạo thông báo việc làm" | Đã lưu; body `search_context` có `q` = "Phục vụ" và `district_ids` = [220003430, 220003429] |
| 3 | Mở Cài đặt thông báo | Card alert có "Phục vụ" và chip "TP.HCM (2 xã/phường)" |
