# Test case — REQ-017 Ẩn số điện thoại và email trên màn hình OTP (JS-9069)

## Bảng truy vết

| Test case | AC | Mô tả | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|
| TC-212 | AC-101 AC-102 AC-103 | Đăng ký bằng SĐT qua Zalo và qua SMS thì màn OTP hiện SĐT dạng 3 số đầu + **** + 3 số cuối, không còn số đầy đủ | P0 | Có | tests/e2e/desktop/an-sdt-man-otp-js-9069.spec.js |
| TC-213 | AC-101 AC-102 AC-103 | Mobile Web: đăng ký bằng SĐT qua Zalo và qua SMS thì màn OTP hiện SĐT đã ẩn | P0 | Có | tests/e2e/mobile-web/an-sdt-man-otp-js-9069.mobile.spec.js |
| TC-214 | AC-103 | Đăng nhập bằng SĐT đã có tài khoản thì màn OTP hiện SĐT đã ẩn, nhập đúng OTP đăng nhập thành công | P1 | Ứng viên | - |
| TC-215 | AC-103 | Khách ứng tuyển việc không cần CV, bước xác thực SĐT hiện SĐT đã ẩn, ứng tuyển hoàn tất sau OTP | P1 | Ứng viên | - |
| TC-216 | AC-103 | Xác thực SĐT từ Hồ sơ, Quản lý tài khoản và banner "Xác thực ngay" thì màn OTP hiện SĐT đã ẩn | P1 | Ứng viên | - |
| TC-217 | AC-103 AC-105 | Thay đổi SĐT (kênh SMS) thì màn OTP hiện SĐT mới đã ẩn, nhập đúng OTP thì tài khoản đổi sang số mới | P1 | Ứng viên | - |
| TC-218 | AC-101 | SĐT các đầu số 03x/05x/07x/08x/09x và số lặp 0900000000 luôn ẩn đúng 4 số giữa, đủ 10 ký tự | P2 | Ứng viên | - |
| TC-219 | AC-102 AC-107 | SĐT giữ dạng ẩn khi nhập sai OTP, OTP hết hạn, bấm Gửi lại và đổi kênh Zalo sang SMS | P2 | Ứng viên | - |
| TC-220 | AC-102 | Operation tắt Zalo OTP: nhập SĐT, bấm "Tiếp tục" thì màn OTP SMS hiện SĐT đã ẩn, không có lựa chọn Zalo | P2 | Ứng viên | - |
| TC-221 | AC-104 | Bấm sửa trên màn OTP thì về màn nhập SĐT với ô trống, nút Zalo/SMS bật; bấm khi ô trống thì báo lỗi validate, không gửi OTP | P1 | Ứng viên | - |
| TC-222 | AC-104 | Mobile Web: bấm sửa trên màn OTP thì về màn nhập SĐT với ô trống, nút Zalo/SMS bật | P1 | Ứng viên | - |
| TC-223 | AC-104 | Sửa rồi nhập lại đúng SĐT cũ khi OTP còn hiệu lực thì báo "Yêu cầu đã tồn tại…", nút gửi tắt; xoá số thì nút bật lại | P2 | Ứng viên | - |
| TC-224 | AC-105 | Luồng Thay đổi SĐT: bấm sửa thì ô trống, nút "Lưu số điện thoại mới" bật, không có nút Zalo; bỏ ngang thì SĐT tài khoản không đổi | P1 | Ứng viên | - |
| TC-225 | AC-106 | Đăng nhập bằng OTP email (kể cả từ màn mật khẩu) thì màn OTP hiện email đã ẩn, domain giữ nguyên | P1 | Ứng viên | - |
| TC-226 | AC-106 | Giá trị biên độ dài phần trước @: 1, 2, 4, 5, 6, 11, 30+ ký tự và email có ký tự đặc biệt / chữ hoa | P2 | Ứng viên | - |
| TC-227 | AC-107 | Reload, Back hoặc đóng mở lại popup khi đang ở màn OTP thì về màn nhập SĐT trống, không tự gửi OTP, không lộ SĐT | P2 | Ứng viên | - |
| TC-228 | AC-107 | SĐT / email đầy đủ không xuất hiện trong nội dung trang, aria-label hay tooltip của màn OTP | P2 | Ứng viên | - |
| TC-229 | AC-103 | Màn OTP của Leadform (shortlink) giữ nguyên như cũ, không áp dụng ẩn | P2 | manual | - |
| TC-230 | AC-108 | Sau khi xác thực, Hồ sơ cá nhân, Quản lý tài khoản, form Ứng tuyển vẫn hiện SĐT / email đầy đủ; API nhận giá trị đầy đủ | P1 | Ứng viên | - |

Hiện trạng automation (04/12/2026): TC-212 (Desktop) và TC-213 (Mobile Chrome + Mobile Safari) có spec, PASS trên QC.
Assertion ở tầng spec kiểm cả hai chiều: dòng kênh hiện "Zalo/SMS số 091****678" **và** `body` (innerText)
không chứa SĐT đầy đủ; request OTP (Zalo, mock) và form tạo tài khoản vẫn dùng SĐT đầy đủ.
TC-150 / TC-151 (REQ-012) đi qua cùng màn nhưng helper `expectOtpScreenForChannel` chấp nhận cả hai dạng, nên không
dùng để chứng minh AC-101.

Toàn bộ 19 TC đã PASS thủ công trong checklist QA của JS-9069 (26/11/2026, QC, Desktop + Mobile Web).
TC-229 giữ thủ công vì link Leadform có hạn sử dụng.

## Chi tiết

Chung cho mọi TC:
- **Môi trường:** QC, Desktop 1920; Mobile Web cho TC-213, TC-222.
- **Dữ liệu:** SĐT ngẫu nhiên mỗi lần chạy (`generateRandomVNPhone()`) để không chạm giới hạn 5 lần OTP/ngày; OTP SMS / Zalo trên QC là `1111`, OTP đăng nhập email là `1111`.
- **Định dạng SĐT ẩn:** `<3 số đầu>****<3 số cuối>`; assertion phải kiểm cả hai chiều — số ẩn có mặt, số đầy đủ không có mặt trên màn OTP.
- **Không chạy song song nhiều luồng OTP** khi không ở VPN nội bộ (WAF QC chặn theo IP).

### TC-212, TC-213 — Đăng ký: SĐT bị ẩn ở cả hai kênh

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở Đăng ký/Đăng nhập, nhập SĐT mới chưa có tài khoản, bấm "Nhận OTP qua Zalo" | Màn OTP: "Vui lòng nhập mã OTP mà chúng tôi gửi qua Zalo số 091****678" |
| 2 | Kiểm tra toàn bộ màn OTP | Không có chuỗi SĐT đầy đủ |
| 3 | Nhập OTP đúng | Xác thực thành công, chuyển sang form tạo tài khoản như trước |
| 4 | Lặp lại với SĐT mới khác, chọn "Phương thức khác" → "Nhận OTP qua SMS" | Màn OTP hiện icon + chữ SMS, SĐT cùng định dạng ẩn |

### TC-214 — Đăng nhập

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách đăng nhập bằng SĐT đã có tài khoản (tạo qua API), nhận OTP qua Zalo | Màn OTP hiện SĐT đã ẩn, không có số đầy đủ |
| 2 | Nhập OTP đúng | Đăng nhập thành công, header hiện tài khoản |

### TC-215 — Ứng tuyển không cần CV

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Khách mở job không cần CV, bấm Ứng tuyển, nhập SĐT ở bước xác thực, nhận OTP | Màn OTP hiện SĐT đã ẩn |
| 2 | Nhập OTP đúng, hoàn tất form | Ứng tuyển thành công như trước, job có trong Việc làm đã ứng tuyển |

### TC-216 — Xác thực SĐT

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên chưa xác thực SĐT (đăng ký qua API, đăng nhập bằng email OTP) mở Hồ sơ → Xác thực SĐT | Màn OTP hiện SĐT đã ẩn |
| 2 | Đóng, vào Quản lý tài khoản → Xác thực SĐT; rồi bấm banner "Xác thực ngay" | Mỗi lần màn OTP đều hiện SĐT đã ẩn |

### TC-217, TC-224 — Thay đổi SĐT

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ứng viên đã đăng nhập vào Quản lý tài khoản → Thay đổi số điện thoại, nhập SĐT mới, bấm "Lưu số điện thoại mới" | Màn OTP SMS hiện SĐT **mới** đã ẩn |
| 2 | (TC-224) Bấm biểu tượng sửa | Màn nhập SĐT mới, ô trống, nút "Lưu số điện thoại mới" bật, không có nút Zalo |
| 3 | (TC-224) Bấm "Lưu số điện thoại mới" khi ô trống | Lỗi validate, không gửi OTP |
| 4 | (TC-224) Đóng luồng, mở lại Quản lý tài khoản | SĐT tài khoản vẫn là số cũ |
| 5 | (TC-217) Nhập SĐT mới, OTP đúng | SĐT tài khoản đổi sang số mới |

### TC-218 — Giá trị biên SĐT

| SĐT | Hiển thị |
|---|---|
| 0312345678 | 031****678 |
| 0561234567 | 056****567 |
| 0701234567 | 070****567 |
| 0812345678 | 081****678 |
| 0900000000 | 090****000 |

Đúng 4 dấu `*`, tổng 10 ký tự. Gửi 5 lần OTP liên tiếp: chạy tuần tự, có khoảng nghỉ, tránh WAF.

### TC-219 — Các trạng thái màn OTP

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhận OTP qua Zalo | SĐT đã ẩn |
| 2 | Nhập sai OTP | Báo lỗi OTP sai; SĐT vẫn ẩn |
| 3 | Chờ countdown về 0:00, bấm "Nhận OTP qua SMS" | Icon/chữ kênh đổi sang SMS, SĐT vẫn ẩn |

### TC-220 — Zalo OTP bị tắt

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Giả lập cấu hình `zalo_otp_enabled = 0` trong trình duyệt test (không đổi cấu hình chung của QC) | Popup chỉ có nút "Tiếp tục" |
| 2 | Nhập SĐT, bấm "Tiếp tục" | Màn OTP "SMS số 089****297", không có link Zalo |
| 3 | Bấm sửa | Màn nhập SĐT trống, "Tiếp tục" bật, không có nút Zalo / Phương thức khác |

### TC-221, TC-222 — Sửa SĐT

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhập SĐT, nhận OTP | Màn OTP hiện SĐT đã ẩn |
| 2 | Bấm biểu tượng sửa cạnh SĐT | Về màn nhập SĐT, ô trống, nút "Nhận OTP qua Zalo" / "Nhận OTP qua SMS" bật |
| 3 | Bấm "Nhận OTP qua Zalo" khi ô trống | Lỗi validate SĐT, không có request gửi OTP |
| 4 | Nhập SĐT khác, nhận OTP | Màn OTP hiện số mới đã ẩn |

### TC-223 — Nhập lại SĐT cũ khi OTP còn hiệu lực

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Nhập SĐT A, nhận OTP qua Zalo, bấm sửa | Ô trống |
| 2 | Nhập lại SĐT A, bấm "Nhận OTP qua Zalo" | Ở lại màn nhập SĐT, "Yêu cầu đã tồn tại. Vui lòng thử lại sau m:ss", nút Zalo / SMS tắt; không có mã mới |
| 3 | Xoá số trong ô | Lỗi ẩn, nút bật lại |

### TC-225, TC-226 — Ẩn email

| Email | Hiển thị |
|---|---|
| h@gmail.com | h***@gmail.com |
| ha@gmail.com | ha***@gmail.com |
| hanh@gmail.com | hanh***@gmail.com |
| thanh@gmail.com | than***h@gmail.com |
| thanh1@gmail.com | than***1@gmail.com |
| thanhtruong@gmail.com | than***g@gmail.com |
| phần trước @ 30+ ký tự | 4 đầu + `***` + 1 cuối, phần trước @ đúng 8 ký tự |
| thanh.truong_01+test@gmail.com | than***t@gmail.com (ký tự đặc biệt tính như thường) |

TC-225: tạo tài khoản qua API với email `@example.com`, đăng nhập bằng OTP email (từ ô email và từ nút
"Đăng nhập bằng OTP" ở màn mật khẩu) — màn OTP hiện email theo bảng trên, domain giữ nguyên, nhập
`1111` đăng nhập thành công.

### TC-227 — Reload / Back

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ở màn OTP, reload trang | Popup đóng, không có request OTP mới, không còn SĐT trên trang |
| 2 | Mở lại Đăng nhập | Màn nhập SĐT, ô trống |
| 3 | Vào lại màn OTP, bấm Back trình duyệt; đóng popup (X) rồi mở lại | Không hiện SĐT đầy đủ; màn nhập SĐT trống |

### TC-228 — Không lộ qua DOM

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Ở màn OTP SĐT, đọc nội dung trang, mọi `aria-label` và `title` | Không chứa SĐT đầy đủ |
| 2 | Lặp lại ở màn OTP email | Không chứa email đầy đủ |

### TC-229 — Leadform (thủ công)

Mở shortlink Leadform → màn nhập OTP qua SMS giữ nguyên UI cũ, không có dòng SĐT ẩn, không có sửa SĐT.

### TC-230 — Màn ngoài OTP

| Bước | Thao tác | Kết quả mong đợi |
|---|---|---|
| 1 | Sau khi đăng ký thành công bằng SĐT, mở Hồ sơ cá nhân → Thông tin cá nhân và Quản lý tài khoản | SĐT hiện đầy đủ |
| 2 | Mở form Ứng tuyển của một job | SĐT điền sẵn là số đầy đủ |
| 3 | Kiểm tra payload API xác thực / ứng tuyển | SĐT gửi đi là số đầy đủ |
