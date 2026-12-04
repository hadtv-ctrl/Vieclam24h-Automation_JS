---
id: REQ-018
title: Label "Tích cực phản hồi hồ sơ" trên job card và Job detail theo A/B test (JS-9013, JS-9014, JS-9015)
status: Confirmed
version: 1.0
risk: medium
owner: PO / QA
test_cases: test-cases/REQ-018-nhan-tuyen-dung-tich-cuc-phan-hoi.md
---

# REQ-018 — Label "Tích cực phản hồi hồ sơ" theo A/B test (RE Responsiveness v1.0)

| Thuộc tính | Giá trị |
|---|---|
| Mã | REQ-018 |
| Phiên bản | 1.0 (04/12/2026) |
| Vai trò | Khách vãng lai và ứng viên đã đăng nhập, chia nhóm control / treatment |
| Nền tảng | Desktop + Mobile Web (Mobile App ngoài phạm vi) |
| Nguồn tài liệu | Epic JS-9012; Jira JS-9013 (US 1.1 A/B), JS-9014 (US 2.1 job card), JS-9015 (US 3.1 Job detail) — cả 3 Released; checklist QA trên ticket (20 + 18 + 20 mục, Completed 03/12/2026 trên QC); PRD Confluence 1708228613 |
| Liên quan | REQ-008 (gợi ý cá nhân hoá — cùng trang tìm kiếm), REQ-015 (job card trang tìm kiếm) |
| Trạng thái tổng thể | Confirmed theo ticket + checklist QA; automation TC-231 → TC-233 |

## 1. Tổng quan

Tin tuyển dụng có nhà tuyển dụng phản hồi hồ sơ nhanh (`recruiter_responsive_eligible = yes`, do BE/Data
tính) được gắn label để ứng viên ưu tiên ứng tuyển. Tính năng chạy dưới experiment
`responsivelabel_web_jobcard_20261203`, chia 50/50 hai nhóm `responsivelabel_jobcard_control` (không label)
và `responsivelabel_jobcard_treatment` (có label). Nhóm được gán ổn định theo định danh thiết bị.

## 2. Acceptance criteria

### AC-109 — Nhóm treatment: label trên job card của tin eligible
- **Given** người dùng thuộc nhóm treatment ở section Kết quả tìm kiếm (open_from 0201, 0301, 0401, 0501, 1401, 1801)
- **When** danh sách có tin eligible = yes
- **Then** job card của tin đó có label icon ⚡ + "Tích cực phản hồi hồ sơ" (chip nền tím nhạt, chữ tím)
- **And** tin eligible = no, tin tuyển nhanh không có label; label cùng tồn tại với badge HOT / GẤP / lưu tin.
- **Trạng thái:** Confirmed (JS-9014 tiêu chí 1, tiêu chí 2, tiêu chí 5, tiêu chí 6; checklist Flow 01–06).

### AC-110 — Vị trí label và tương tác
- **Given** job card có label
- **Then** Desktop: label cùng dòng, ngay sau tên công ty (tên dài bị cắt "…"); Mobile Web: dòng riêng ngay dưới tên công ty
- **And** label không phải vùng bấm riêng — bấm label tương đương bấm job card.
- **Trạng thái:** Confirmed (JS-9014 UI/UX, tiêu chí 7). Quan sát QC 04/12/2026: Desktop label cách tên công ty ~29px cùng hàng; Mobile Web label ngay dưới tên công ty, thẳng lề trái.

### AC-111 — Nhóm control không thấy label ở bất kỳ vị trí nào
- **Given** người dùng thuộc nhóm control
- **When** xem job card hoặc Job detail của tin eligible = yes
- **Then** không có label trên job card và không có dải label trên Job detail.
- **Trạng thái:** Confirmed (JS-9013 tiêu chí 1; JS-9015 Flow 06).

### AC-112 — Dải label trên header Job detail
- **Given** người dùng nhóm treatment mở Job detail của tin eligible = yes, từ bất kỳ đường vào nào (job card, link trực tiếp, SEO…)
- **Then** dải "⚡ Nhà tuyển dụng đang tích cực phản hồi hồ sơ" (nền gradient tím nhạt, avatar minh hoạ) nằm ở đáy card header, ngay dưới dòng "Hạn nộp hồ sơ"
- **And** dải chỉ hiển thị, không phải link/nút
- **And** tin eligible = no, tin tuyển nhanh, tin hết hạn/đã đóng không có dải; header giữ layout cũ.
- **Trạng thái:** Confirmed (JS-9015 tiêu chí 1–6; checklist Flow 01–05, 07).

## 3. Ngoài phạm vi automation (đã PASS thủ công trong checklist)

- Tracking: property `recruiter_responsive_eligible`, `recruiter_responsive_shown`, `testing_name`, `group_name` trên Job Impression, Job Details Viewed, Application Started / Submitted; event The_South_Star.
- Preview khi hover job card (Desktop), tắt experiment / chuyển 100% về một nhóm trên Admin (tiêu chí 3 JS-9013), SEO / SSR.

## 4. Ghi chú kỹ thuật cho automation

- A/B engine chia nhóm theo cookie định danh thiết bị `sv_ckaid_v1` và giữ ổn định cho cùng giá trị; HTML trả về mang `group_name` của phiên. Spec gán nhóm bằng giá trị cookie cố định trong `data/recruiterResponsiveData.json` và kiểm `group_name` trước khi assert — **Confirmed** 04/12/2026 trên QC.
- Tin eligible / không eligible được chọn động từ kết quả tìm kiếm của nhóm treatment, không hard-code job id.

## 5. Open questions

1. Guest có được chia nhóm không (JS-9013 Q1)? — Quan sát QC: có, guest được gán nhóm theo thiết bị. Needs confirmation từ PO cho production.
