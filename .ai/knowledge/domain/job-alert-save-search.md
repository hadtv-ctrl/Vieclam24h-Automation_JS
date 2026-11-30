# Job Alert / Save Search (Centralized)

> [!NOTE]
> "Tìm kiếm đã lưu" / "Thông báo việc làm đã lưu" = Job Alert dùng chung Web, Mobile web, App.
> Nguồn: JS-8780 (data + migration, comment BE 20/10/2026), JS-8826 (feature), JS-8779/JS-8977 (màn Cài đặt thông báo).
> Đã xác nhận bằng test trên mr-815 ngày 27/11/2026 (Desktop 1920 + Mobile Web 414).

## Dữ liệu
- Bảng `seeker_job_alert` (service-seeker), thay cho `job_saved_search` (web cũ, có `current_url`, `allow_alert`) và `job_alert_search_logs` (mobile cũ). Hai bảng cũ có thêm `is_migrated` (0/1).
- API: `GET …/service-seeker/fe/api/v1/seeker-job-alert?page=&per_page=`, `POST …/seeker-job-alert/save`.
- Trường trả về: `id`, `seeker_id`, `search_context`, `frequency`, `is_email_enable`, `is_app_enable`, `created_at` (unix).
- `search_context` = tham số tìm kiếm (JSON): `q`, `occupation_ids`, `province_ids`, `district_ids`, `level`… **Không lưu URL.**
- `frequency`: 2 = 2 ngày/lần, 7 = hằng tuần.
- Không có trong trang Confluence "Communication settings service" (trang đó chỉ là bật/tắt loại thông báo theo kênh, DB `notif`).

## Quy tắc nghiệp vụ
- Tạo từ Search job / Apply job: Email ON, Push ON, tần suất 2 ngày/lần.
- Trùng khít alert đã có → không tạo mới, hiện toast. Trùng một phần vẫn được tạo.
- Tối đa 10 alert/seeker (mọi platform). Alert thứ 11 → alert cũ nhất bị xoá mềm (`status = 99`), không bao giờ chặn.
- Danh sách: mới nhất trước, 5 alert/trang. Chỉ được bật/tắt Email/Push, đổi tần suất, xoá. **Không sửa tiêu chí.**

## Migrate dữ liệu cũ
- Mỗi seeker lấy 10 alert mới nhất (theo `created_at`) từ 2 bảng cũ, bỏ trùng giữa web và mobile. Lệnh chạy lại được, chỉ xử lý `is_migrated = 0`.
- Từ mobile: `frequency = 2`, `is_email_enable = 0`, `is_app_enable = 1`.
- Từ web: 1/2/3 ngày → 2; 1 tuần/1 tháng → 7; `is_app_enable = 0`, `is_email_enable = allow_alert`.

## Click card → URL trang tìm kiếm
FE dựng URL từ `search_context`, ưu tiên trang SEO theo thứ tự **ngành → tỉnh → quận/huyện → cấp bậc**; tiêu chí còn lại đi thành query param. Không khớp rule nào → `/tim-kiem-viec-lam-nhanh`.

| Tiêu chí | Trang | Ví dụ |
|---|---|---|
| 1 ngành | Ngành | `/viec-lam-hanh-chinh-thu-ky-o1.html` |
| 1 ngành + 1 tỉnh | Ngành tỉnh | `/viec-lam-hanh-chinh-thu-ky-tai-ha-noi-o1p73.html` |
| 1 tỉnh | Tỉnh | `/viec-lam-ha-noi-p73.html` |
| 1 ngành + 1 tỉnh + 1 cấp bậc | Ngành tỉnh cấp bậc | `…-o1p73lv5.html` |
| 1 ngành + 1 cấp bậc | Cấp bậc ngành | `…-o1lv5.html` |
| 1 ngành + 1 tỉnh + nhiều cấp bậc | Ngành tỉnh | `…-o1p73.html?level[]=5&level[]=3` |
| 1 ngành + nhiều tỉnh | Ngành | `…-o1.html?provinces=73,122` |
| Ngành + tỉnh + từ khoá | Ngành tỉnh + `q` | `…-o1p73.html?q=ke toan` |
| 1 ngành + từ khoá | Ngành + `q` | `…-o1.html?q=ke toan` |
| Tỉnh + 1 quận | Quận/huyện | `/viec-lam-quan-cau-giay-ha-noi-d236.html?provinces=73` |
| Ngành + quận (UI gửi `district_ids`, không gửi `province_ids`) | Ngành | `…-o1.html?districts=236` |
| Tỉnh + cấp bậc | Tỉnh | `…-p73.html?level[]=5` |
| Nhiều ngành + 1 tỉnh | Tỉnh | `…-p73.html?occupation_ids[]=1&occupation_ids[]=2` |
| Nhiều ngành / nhiều tỉnh / chỉ từ khoá | Trang chung | `/tim-kiem-viec-lam-nhanh?…` |

- Format query param chưa đồng nhất (`provinces=73,122`, `districts=236`, `level[]=5`, `occupation_ids[]=…`): PO tạm chấp nhận (27/11/2026).
- Chọn 1 ngành trên dropdown của trang chung → web tự chuyển sang trang SEO ngành ngay.

## Lưu ý khi test
- Kiểm tra `search_context` trong response API, đừng tìm URL đã lưu.
- QC main (27/11/2026) vẫn chạy API cũ `seeker/fe/saved-search` (có `current_url`, cho Sửa tiêu chí) → test luồng mới trên MR được giao.
- Mở dropdown tỉnh lần đầu có popup "Tìm việc theo Địa giới hành chính mới" (nút "Tôi đã hiểu") che dropdown.
- Danh sách quận: bấm chevron `>` cạnh tỉnh trong dropdown, scope locator vào khung dropdown (chữ "Hà Nội"/"Cầu Giấy" còn xuất hiện ở job card và footer).
- Chưa test: toast khi trùng khít, alert thứ 11 đẩy alert cũ nhất.
