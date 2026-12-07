# Test case — REQ-018 Label "Tích cực phản hồi hồ sơ" theo A/B test (JS-9013, JS-9014, JS-9015)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-231 | AC-109 AC-110 AC-112 | Desktop nhóm treatment: chỉ tin eligible có label ngay sau tên công ty; Job detail tin eligible có dải label dưới Hạn nộp hồ sơ, tin không eligible thì không | P1 | Có | tests/e2e/desktop/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.spec.js |
| TC-232 | AC-111 | Desktop nhóm control: không label trên job card, không dải label trên Job detail của tin eligible | P1 | Có | tests/e2e/desktop/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.spec.js |
| TC-233 | AC-109 AC-110 AC-111 AC-112 | Mobile Web: treatment thấy label dưới tên công ty và dải label Job detail; chuyển sang control thì không thấy | P1 | Có | tests/e2e/mobile-web/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.mobile.spec.js |

Hiện trạng automation (04/12/2026): cả 3 TC PASS trên QC (Desktop Chrome, Mobile Chrome, Mobile Safari).
Các mục tracking, preview hover, điều khiển experiment trên Admin giữ thủ công — đã PASS trong checklist Jira
JS-9013 / JS-9014 / JS-9015 (03/12/2026).

## Chi tiết

Chung cho mọi TC:
- **Môi trường:** QC; Desktop 1920; Mobile Web theo project Mobile Chrome / Mobile Safari.
- **Dữ liệu:** `data/recruiterResponsiveData.json` — giá trị cookie `sv_ckaid_v1` đã được A/B engine gán treatment / control; từ khoá "nhân viên" có cả tin eligible và không eligible.
- **Kiểm nhóm:** bước Given luôn khẳng định `group_name` trong HTML trước khi assert label, để không pass giả khi experiment bị tạo lại.

### TC-231 — Desktop, nhóm treatment

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách (treatment) mở kết quả tìm kiếm "nhân viên" | Ít nhất một job card có label "Tích cực phản hồi hồ sơ", nhưng không phải mọi card |
| 2 | Quan sát card có label | Label cùng dòng, ngay sau tên công ty; nằm trong link của job card, không có nút riêng |
| 3 | Mở thẳng link Job detail của tin có label | Dải "Nhà tuyển dụng đang tích cực phản hồi hồ sơ" dưới dòng Hạn nộp hồ sơ, không phải link/nút |
| 4 | Mở Job detail của tin không có label | Không có dải label |

### TC-232 — Desktop, nhóm control

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Xác định tin eligible từ kết quả tìm kiếm của phiên treatment | Có tin eligible |
| 2 | Đổi phiên sang control, mở lại cùng kết quả tìm kiếm | `group_name` = control; không card nào có label |
| 3 | Mở Job detail của tin eligible | Không có dải label |

### TC-233 — Mobile Web

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách (treatment) mở kết quả tìm kiếm | Có card mang label; label ở dòng riêng ngay dưới tên công ty |
| 2 | Mở Job detail của tin eligible | Dải label dưới dòng Hạn nộp hồ sơ |
| 3 | Đổi phiên sang control, mở lại Job detail đó | Không có dải label |
