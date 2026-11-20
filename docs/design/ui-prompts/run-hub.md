# Run Hub (tab "Chạy test") — UI Prompt (A2)

> Nguồn: [PLAN-08](../../../_Plan_implement/08_PLAN_WEB_APP_SPLIT_overview.md) (BR-01..BR-10) · Mockup: [run-hub.html](../mockups/run-hub.html) · Mức: L3, refactor màn có sẵn + gộp màn Mobile App

## 1. Nhận xét màn hiện tại (ảnh chụp 2026-11-20, 1440×900)

| UX | Điểm | Đề xuất |
|---|---|---|
| UX-01 | "Mobile App (Android / iOS)" nằm thứ 2 trong menu Tiện ích. Người dùng phải biết trước mới tìm thấy. | Đưa vào tab Chạy test, ngang hàng Web (BR-01). |
| UX-02 | Hai màn chạy có hero khác nhau: "Chạy test rõ ràng." và "Test app Android & iOS". Bên Web có 2 khung, bên App có 3 khung. | Dùng chung một hero; nửa App giữ 3 khung, nửa Web giữ bố cục cũ (không thiết kế lại lần này). |
| UX-03 | Bộ lọc Test Suites "Desktop · Mobile · Native" lẫn hai trục: nền tảng chạy và công cụ. | Đổi thành "Web Desktop · Mobile Web · App Android · App iOS" (BR-06). |
| UX-04 | Báo cáo dùng pill "Mobile" (mobile web) đặt cạnh segment "App native". | Dùng công tắc Web \| App giống Run Hub, lọc con bên trong (BR-10). |
| UX-05 | Phụ đề thương hiệu "Playwright Platform" nói sai phạm vi. | "Web & App Automation". |

8 câu hỏi Designer — trả lời ngắn:
1. *Đáp ứng ý BA?* Có. Một điểm vào, hai nửa rõ ràng.
2. *Nút thuận tay?* Công tắc nằm ngay dưới tiêu đề, bên trái (F-pattern). Nút chính "Chạy test" giữ chỗ cũ ở chân khung.
3. *Cần biết bao nhiêu?* Chỉ cần biết đang ở Web hay App. Chi tiết thiết bị nằm trong khung 01.
4. *Phương án tốt hơn?* Hai tab riêng (OPT-B) làm thanh tab dài thêm, nên loại.
5. *Lời hiểu ngay?* "Web" và "App", kèm dòng phụ "Playwright · Desktop & Mobile Web" và "WebdriverIO · Android & iOS".
6. *Biết hậu quả?* Khi nửa kia đang chạy, nút bị khoá và có câu giải thích.
7. *Phản hồi ngay?* Chấm trạng thái trên công tắc và log trực tiếp.
8. *Người mới / người quen?* Người quen được mở lại đúng nửa đã dùng (BR-04).

## 2. UI Prompt (cấu trúc 7a)

```
Run Hub — UI Prompt

Layout: Thanh tab trên cùng giữ nguyên (AI Agent · Chạy test · Kịch bản BDD · Quản lý Page · Báo cáo · Hướng dẫn · Tiện ích).
  Hero chung (.hero): eyebrow "CHẠY TEST", H1 "Chạy test rõ ràng.", phụ đề; bên phải 4 ô thống kê đổi theo nửa đang chọn.
  Ngay dưới hero là thanh platform: công tắc 2 nút Web | App (dùng .mobile-seg, rộng tối đa 420px),
  bên phải là nút phụ theo nửa (Web: "Mở Playwright UI"; App: chế độ "Chạy test | Inspector").
  Workspace: Web = bố cục Runner hiện tại; App = 3 khung (01 Thiết bị 290px · 02 Cấu hình lượt chạy · 03 Thực thi), đúng như màn Mobile App.
Visual Style: Token tokens.css (dark mặc định, light qua [data-theme="light"]); không thêm màu mới; accent cho nút đang chọn.
Primary Action Zone: Nút "Chạy test" ở chân khung Cấu hình (Web) / khung Thực thi (App) — không đổi vị trí so với hiện tại.
Components List: Top tabs · Hero + stat cards · Platform switch (2 nút, có icon globe / smartphone, dòng phụ, chấm trạng thái)
  · Mode switch (chỉ App) · Workspace hiện có · Banner khoá chạy · Toast.
Interaction Flows:
  1. Bấm App → URL #/run/app, workspace App hiện, stat cards đổi sang App (Thiết bị sẵn sàng, Script App, Lượt chạy gần nhất, Công cụ).
  2. Đang chạy Web, bấm App → banner vàng "Đang có lượt chạy Web. Đợi xong hoặc dừng để chạy App." Nút Chạy test bị khoá; công tắc Web có chấm xanh nhấp nháy.
  3. Mở link cũ #/mobile-view → chuyển #/run/app (mode giữ nguyên).
Micro-animations: Nền nút đang chọn trượt 150ms cubic-bezier(0.4,0,0.2,1); workspace fade 120ms; chấm đang chạy pulse 1.4s (tắt khi prefers-reduced-motion).
Empty State: App chưa có script → icon file-plus + "Chưa có script App" + "Tạo file *.native.js trong tests/app/android/ hoặc dùng Inspector để sinh Screen" + nút "Mở Inspector".
Data Binding & Action Triggers:
  - Inbound: GET state Web (/api/state) và App (/api/mobile/state) để vẽ chấm trạng thái của cả hai nửa; catalog App (/api/mobile/catalog?platform=).
  - Outbound: không đổi so với hiện tại.
  - Action: SWITCH_RUN_PLATFORM (client, cập nhật URL + localStorage) · RUN_WEB (hiện có) · RUN_APP (hiện có) · OPEN_INSPECTOR.
Microcopy:
  - Công tắc: "Web" / dòng phụ "Playwright · Desktop & Mobile Web"; "App" / dòng phụ "WebdriverIO · Android & iOS".
  - Banner khoá: "Đang có lượt chạy {Web|App}. Đợi xong hoặc dừng để chạy {App|Web}."
  - Inspector giữ máy: "Inspector đang dùng thiết bị. Đóng Inspector để chạy test."
  - Tooltip chấm: "Đang chạy".
Permissions & Visibility: Một người dùng; không có phân quyền. Mode Inspector chỉ hiện ở nửa App.
Data States: Loading = skeleton trong khung; lỗi API = thông báo + "Thử lại" trong khung lỗi; chưa cài WebdriverIO = thông báo hiện có ở khung 03.
Breakpoint Behavior:
  - 390px: công tắc chiếm hết chiều ngang, dính dưới thanh tab (sticky), mỗi nút cao ≥ 44px; khung xếp dọc 1 cột; stat cards 2×2.
  - 768px: workspace App 2 cột (01+02 trên, 03 dưới); công tắc rộng 420px.
  - 1440px: như mô tả Layout.
Accessibility Notes: Công tắc là role="tablist" với 2 role="tab" (aria-selected, aria-controls); phím ←/→ chuyển; focus-visible outline 2px accent; chấm trạng thái có aria-label.
```

## 3. Áp dụng cho màn khác (BR-06, BR-10)

| Màn | Trước | Sau |
|---|---|---|
| Báo cáo | Segment Playwright HTML / Evidence / App native; pill Tất cả · Desktop · Mobile | Công tắc **Web \| App** giống Run Hub. Web: Report HTML / Evidence + lọc Web Desktop · Mobile Web. App: Lượt chạy + lọc Android · iOS. |
| Test Suites | Lọc Tất cả · Suite Cha · Desktop · Mobile · Native; ô thống kê Desktop/Mobile | Lọc Tất cả · Suite Cha · Web Desktop · Mobile Web · App. Thêm ô "Suite App", sửa đếm. Radio platform: Web Desktop · Mobile Web · App Android · App iOS. |
| BDD / Recorder / Page Manager | "Mobile" | "Mobile Web" |
| Cấu hình hệ thống | Tab "Mobile / iOS" | "App (Android / iOS)" |

## 4. Token & component dùng lại

`styles/tokens.css` (--bg, --surface, --surface-2, --line, --text, --muted, --accent, --accent-subtle, --success, --warning, --warning-subtle) · `.hero`, `.hero-stat-card`, `.panel`, `.suites-workspace`, `.mobile-seg`, `.pm-section-tag`. Không thêm token mới.

## 5. Design-to-Dev sanity check

- Component có sẵn: `.mobile-seg` (công tắc), `.suites-workspace` (3 khung), hero/stat card. **FEASIBLE**.
- Rủi ro: Runner hiện nằm inline trong `index.html` và logic ở `app.js` legacy. Phải tách template trước, không viết lại logic chạy.
- SSE dùng chung `/api/events`. Khi đổi nửa không được gắn listener mới (EDGE-01).

```text
KẾT QUẢ DESIGN-TO-DEV SANITY CHECK: [ FEASIBLE ] — PO đã chốt Q1–Q3 của PLAN-08 (2026-11-20)
```
