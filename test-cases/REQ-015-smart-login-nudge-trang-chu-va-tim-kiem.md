# Test case — REQ-015 Smart login nudge Round 1 (Home & Search) (JS-8944)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-190 | AC-084 | Khách xem hợp lệ 1 job thì login section trang chủ hiện card việc vừa xem | P0 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-191 | AC-085 | Job chưa lướt tới khối Địa điểm làm việc không được tính lượt xem dù mở lâu hơn 20 giây | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-192 | AC-086 | Bấm job trên card mở Job detail không cần đăng nhập và job đó không hiện lại trên card | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-193 | AC-087 | Đăng nhập từ nút trên card thì chuyển tới trang Việc làm dành riêng cho bạn | P0 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-194 | AC-087 | Đăng nhập từ login section mặc định (không có card) thì ở lại trang chủ | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-195 | AC-088 | Người dùng đã đăng nhập không thấy card việc vừa xem dù có job xem hợp lệ | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-196 | AC-089 | Section "Chưa tìm thấy việc làm ưng ý?" nằm sau job cuối, trước phân trang, ở cả trang 1 và trang 2 | P1 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-197 | AC-089 | Tìm kiếm không có kết quả thì không có section bật thông báo | P2 | Không | - |
| TC-198 | AC-089 | Trang kết quả không có tiêu chí tìm kiếm thì không có section bật thông báo | P2 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-199 | AC-090 | Khách bấm "Nhận thông báo", đăng nhập thành công thì job alert được tạo theo bộ lọc và quay lại đúng trang kết quả | P0 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-200 | AC-091 | Người dùng đã đăng nhập bấm "Nhận thông báo" thì job alert được tạo ngay, không mở đăng nhập | P0 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-201 | AC-092 | Khách huỷ đăng nhập sau khi bấm "Nhận thông báo" thì không tạo alert, kể cả khi đăng nhập lại từ header | P1 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-202 | AC-091 | Mobile Web: người dùng đã đăng nhập bấm "Nhận thông báo" cuối danh sách thì job alert được tạo ngay và section ẩn đi | P1 | Có | tests/e2e/mobile-web/smart-login-nudge-nhan-thong-bao-js-8944.mobile.spec.js |

## Chi tiết

Chung cho mọi TC:
- **Môi trường:** QC. Desktop 1920 (TC-190…TC-201), Mobile Web Pixel 7 (TC-202).
- **Tài khoản:** ứng viên mới đăng ký qua API cho từng test (`workerUserData`), đăng nhập SĐT + OTP SMS 1111.
- **Dữ liệu:** `data/smartLoginNudgeData.json` (từ khoá "kinh doanh"; job mẫu lấy từ kết quả tìm kiếm, bỏ NTD cá nhân — Q-015-01).
- **Lượt xem hợp lệ:** chờ trạng thái thật (job xuất hiện trong danh sách lượt xem hợp lệ trên thiết bị), không tua giờ giả: Playwright clock làm treo tab do một timer của trang tự lặp.
- **Lưu ý evidence:** ảnh full-page kéo khối "Địa điểm làm việc" vào viewport và làm job được tính lượt xem → bước "chưa lướt" chỉ chụp viewport.

### TC-190 — Xem hợp lệ 1 job → card trang chủ

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở trang chủ | Login section mặc định "Đăng nhập để xem ngay việc làm phù hợp hơn!" |
| 2 | Mở Job detail job A, lướt tới "Địa điểm làm việc", ở lại đến khi đủ 20 giây | Job A được ghi nhận lượt xem hợp lệ |
| 3 | Quay lại trang chủ | Card "Bạn quan tâm tới việc làm này?" với đúng tên job A + nút "Đăng nhập để xem việc làm tương tự"; không còn nội dung mặc định |

### TC-191 — Chưa lướt tới "Địa điểm làm việc" thì không tính

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Tab 1: mở Job detail job A, không cuộn trang | — |
| 2 | Tab 2: mở job B, lướt tới "Địa điểm làm việc", chờ đến khi B được tính (mốc ≥ 20 giây) | Job B được ghi nhận |
| 3 | Kiểm tra lượt xem của job A | Job A không được ghi nhận dù tab 1 đã mở hơn 20 giây |
| 4 | Mở trang chủ | Card hiện job B, không phải job A |

### TC-192 — Bấm job trên card

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Xem hợp lệ đúng 1 job, mở trang chủ | Card hiện job đó |
| 2 | Bấm job trên card | Job detail của đúng job mở ra, không có popup đăng nhập |
| 3 | Quay lại trang chủ | Không còn card; login section mặc định |

### TC-193 — Đăng nhập từ card

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Trang chủ đang có card | — |
| 2 | Bấm "Đăng nhập để xem việc làm tương tự", đăng nhập SĐT + OTP | Popup đăng nhập hiện có mở ra |
| 3 | Sau khi đăng nhập | Chuyển tới `/viec-lam-danh-rieng-cho-ban.html` |

### TC-194 — Đăng nhập từ login section mặc định

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Trang chủ, login section mặc định | — |
| 2 | Bấm "Đăng nhập", đăng nhập thành công | Ở lại trang chủ, header ở trạng thái đã đăng nhập, không còn login section của khách |

### TC-195 — Đã đăng nhập không thấy card

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên đã đăng nhập xem hợp lệ 1 job | Job được ghi nhận lượt xem hợp lệ |
| 2 | Mở trang chủ | Không có card việc vừa xem, không có login section của khách |

### TC-196 — Vị trí section ở trang 1 và trang 2

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở kết quả tìm kiếm từ khoá "kinh doanh" | Section sau job card cuối cùng, không có job card nào sau section, phân trang nằm sau section |
| 2 | Chuyển sang trang 2 | Section đúng vị trí như trang 1 |

### TC-197 — Không có kết quả (thủ công)

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Tìm một tổ hợp từ khoá + bộ lọc cho 0 kết quả | Empty state; không có section "Chưa tìm thấy việc làm ưng ý?" |

Không automation: search trên QC là fuzzy, cùng một từ khoá vô nghĩa lúc ra 0, lúc ra 3–17 kết quả nên không có dữ liệu cho kết quả rỗng ổn định.

### TC-198 — Không có tiêu chí

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Mở `/tim-kiem-viec-lam-nhanh` không kèm từ khoá / bộ lọc | Có danh sách việc nhưng không có section bật thông báo |

### TC-199 — Khách tạo alert qua đăng nhập

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở trang 2 kết quả từ khoá "kinh doanh" | Section hiển thị |
| 2 | Bấm "Nhận thông báo", đăng nhập SĐT + OTP | Popup đăng nhập hiện có |
| 3 | Sau khi đăng nhập | URL giống hệt trước khi đăng nhập (gồm `page=2`); "Tìm kiếm đã lưu (1)"; section ẩn |

### TC-200 — Đã đăng nhập tạo alert ngay

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên mở kết quả tìm kiếm | "Tìm kiếm đã lưu (0)", section hiển thị |
| 2 | Bấm "Nhận thông báo" | "Tìm kiếm đã lưu (1)", không có popup đăng nhập, URL không đổi |
| 3 | Tải lại trang kết quả | Section vẫn ẩn |

### TC-201 — Huỷ đăng nhập

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách bấm "Nhận thông báo", đóng popup bằng nút X | Ở lại đúng URL kết quả, section vẫn hiển thị |
| 2 | Đăng nhập bằng nút trên header | — |
| 3 | Mở lại kết quả tìm kiếm | "Tìm kiếm đã lưu (0)", section vẫn hiển thị |

### TC-202 — Mobile Web, đã đăng nhập

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên mở kết quả tìm kiếm trên Mobile Web | Section sau job card cuối cùng |
| 2 | Bấm "Nhận thông báo" | Không có popup đăng nhập, URL không đổi, section ẩn |
| 3 | Tải lại trang | Section vẫn ẩn |
