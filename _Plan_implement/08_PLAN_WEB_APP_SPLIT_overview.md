# PLAN-08 — Tách Web / App: cấu trúc thư mục script và màn Chạy test

> A1 BA Discovery (Principal BA + TL phản biện) · ngày 2026-11-20 · trạng thái: **REQUIREMENT READY** (PO chốt Q1–Q3 ngày 2026-11-20, xem §8)
> Thiết kế giao diện: [docs/design/ui-prompts/run-hub.md](../docs/design/ui-prompts/run-hub.md) · Mockup: [docs/design/mockups/run-hub.html](../docs/design/mockups/run-hub.html)

## 1. Phân loại

- **Change Level: L3.** Lý do: đổi luồng điều hướng chính của dashboard (gộp hai nơi chạy test) và dời thư mục mà runner, generator, checker cùng phụ thuộc. Không đụng dữ liệu sản phẩm, quyền hay secrets nên không lên L4.
- **Research: R1 inline.** Đã quét nội bộ bằng 2 lượt khảo sát code (khoảng 45 chỗ hardcode đường dẫn, 9 điểm rối trên UI) và chụp màn hình dashboard đang chạy. Không cần nguồn ngoài.

## 2. Vấn đề (Problem framing)

| # | Hiện trạng (bằng chứng) | Hệ quả |
|---|---|---|
| P1 | Tab **"Chạy test"** chỉ chạy Web (Playwright). Chạy App nằm ở **Tiện ích > Mobile App (Android / iOS)** (`index.html:51-82`). | Người dùng không thấy App là một nửa ngang hàng. Hai nơi chạy, mỗi nơi có Run/Stop/log riêng. |
| P2 | Chữ **"Mobile"** mang hai nghĩa: ở Báo cáo, Test Suites, BDD, Recorder là *mobile web*; ở "Mobile App" và Settings "Mobile / iOS" là *app native*. | Dễ chọn nhầm suite, đọc nhầm báo cáo. |
| P3 | Test Suites đếm suite native vào ô "Desktop" (`app.js:3888-3895`) và không có ô thống kê App. | Số liệu sai. |
| P4 | Bấm "Chạy" ở suite Web chỉ nạp vào màn Chạy test, chưa chạy; ở suite Native thì mở Mobile App và **tự chạy luôn** (`mobileSuiteHandoff.js`). | Cùng một nút nhưng hành vi khác nhau. Lỡ tay là chạy thật trên điện thoại. |
| P5 | Script App nằm ở `tests/native/android`, Screen ở `pages/native/screens`, không có tài liệu quy ước nào. Tài liệu REQ/TC (`requirements/`, `test-cases/`) hiện chỉ có Web. | Người mới không biết đặt script iOS/Android ở đâu. TC App không truy vết được. |
| P6 | Thư mục gốc `scripts/` **đã là tooling Node** (khoảng 30 lệnh `npm run` gọi `node scripts/...`). | Không đặt script automation vào `scripts/App` được (trùng nghĩa, dễ phá tooling). |

- **Mục tiêu:** (1) Một chỗ duy nhất để chạy test, chọn rõ **Web** hay **App**. (2) Mỗi platform có đúng một tên gọi. (3) Script App đặt theo quy ước `app/{android,ios,shared}`. Tài liệu REQ/TC dùng chung cho mọi platform.
- **Persona:** QA Automation (viết, chạy script), QA thủ công (chạy suite, đọc báo cáo), BA/PO (đọc báo cáo, truy vết REQ → TC).

## 3. Phạm vi

**In-scope**
1. Dời script App: `tests/native/` → `tests/app/` (`shared/`, `android/`, `ios/`). Dời Screen App: `pages/native/` → `pages/app/`.
2. Tab "Chạy test" thành **Run Hub** có công tắc **Web | App**. Màn Mobile App chuyển vào nửa App, gồm cả Inspector.
3. Chuẩn hoá tên platform trên toàn dashboard (BR-06).
4. Hợp nhất hành vi nút "Chạy" của suite (BR-07).
5. Tài liệu TC có thêm cột **Platform**. Cập nhật tài liệu quy ước (README, AI_PROMPTS, test-conventions).

**Out-of-scope (đợt này)**
- Dời script Web `tests/e2e/*` → `tests/web/*`. Lý do: khoảng 45 chỗ hardcode, 97 file spec import tương đối, và `core/config/defineConfig.js` bị Hub sync ghi đè. Để backlog, PLAN riêng (xem OPT-2).
- Dọn nợ kỹ thuật thấy khi khảo sát: handler chết `runnerSlice.js:47-49`, theme toggle trùng trong `sharedShell.js:23-33`, giá trị `mobile-app` còn sót ở `runnerService.js:83`. Ghi backlog.
- Lịch chạy (scheduler): dashboard hiện không có.

**Đánh giá AI:** `[ REJECT_AI ]`. Đây là việc sắp xếp điều hướng và thư mục; code thuần làm tốt hơn.

## 3b. Phương án

### Cấu trúc thư mục script

| | Phương án | Lợi | Hại | Công sức |
|---|---|---|---|---|
| **OPT-1 (khuyến nghị)** | Giữ `tests/` làm "thư mục script". App: `tests/app/{shared,android,ios}`, `pages/app/screens`. Web giữ `tests/e2e/{desktop,mobile-web}`. | Ít đổi (khoảng 12 chỗ, chỉ phần native). `tests/` và `pages/` đã được Hub sync bảo vệ (`update-framework.js:88-93`). | Web và App chưa đối xứng tên (`e2e` vs `app`). | Thấp |
| OPT-2 | OPT-1 rồi đợt sau đổi Web thành `tests/web/{desktop,mobile-web}` | Đối xứng `tests/web` vs `tests/app`. | Đụng khoảng 45 chỗ, 97 file import và `core/` bị Hub ghi đè, nên phải sửa ở Hub trước. | Cao |
| OPT-3 (loại) | `scripts/App/{iOS,Android}` đúng như mô tả ban đầu | Đúng chữ yêu cầu. | Trùng `scripts/` tooling Node. Hub sync không bảo vệ. Mọi checker và generator phải thêm đường dẫn mới. | Cao, rủi ro vỡ tooling |

### Chỗ chạy test

| | Phương án | Lợi | Hại |
|---|---|---|---|
| **OPT-A (khuyến nghị)** | Một tab "Chạy test", công tắc **Web \| App** ở đầu trang. URL `#/run/web`, `#/run/app`. | Một điểm vào. Thanh tab không dài thêm (đang 6 tab + menu). Dùng lại segmented `.mobile-seg` có sẵn (Jakob's Law). | Phải tách template Runner đang nằm inline trong `index.html`. |
| OPT-B | Hai tab riêng "Chạy Web", "Chạy App" | Rõ ngay ở thanh tab. | Thanh tab chật hơn. Báo cáo, Suites vẫn phải tách Web/App theo cách khác, không nhất quán. |
| OPT-C (tối thiểu) | Chỉ đưa "Mobile App" ra thanh tab, đổi tên "Chạy App"; tab cũ đổi "Chạy Web" | Rẻ nhất. | Vẫn hai nơi, không giải quyết P4. |

## 4. Actors & quyền

Dashboard chạy cục bộ, một người dùng, không phân quyền. Ràng buộc duy nhất: **khoá chạy dùng chung**. Đang chạy Web thì không chạy được App hay mở Inspector, và ngược lại (`runnerRoutes.js:86-88`, `mobileRoutes.js:91`).

## 5. User flow

**Happy path — chạy App**
1. Mở tab **Chạy test**. Mở lại đúng nửa đã dùng lần trước (mặc định Web).
2. Bấm **App**. URL thành `#/run/app`, hiện 3 khung Thiết bị → Cấu hình → Thực thi.
3. Chọn thiết bị, hồ sơ app, script, rồi bấm **Chạy test**. Log trực tiếp hiện ra, công tắc App có chấm "đang chạy".
4. Kết thúc: kết quả và evidence hiện tại chỗ, kèm link "Xem trong Báo cáo > App".

**Happy path — chạy suite từ Test Suites**
1. Bấm "Chạy" ở một suite. Hệ thống mở **Chạy test** đúng nửa (Web/App) và điền sẵn suite, không tự chạy (BR-07).
2. Người dùng kiểm tra rồi bấm **Chạy test**.

**Nhánh phụ**
- Đang chạy Web mà bấm sang App: được xem, nút Chạy test của App bị khoá, ghi chú "Đang có lượt chạy Web — đợi xong hoặc dừng".
- Link cũ `#/mobile-view`, `#/mobile`, `#/native`, `#/apk` → chuyển sang `#/run/app`.
- Không có script App nào: trạng thái rỗng, hướng dẫn tạo file trong `tests/app/android/` hoặc dùng Inspector.

## 6. Business rules

| ID | Quy tắc |
|---|---|
| BR-01 | Run Hub có đúng 2 nhóm. **Web** = Playwright (Web Desktop, Mobile Web). **App** = WebdriverIO + Appium (App Android, App iOS). |
| BR-02 | Mỗi lúc chỉ một lượt chạy trên cả Web và App (giữ khoá hiện có). Nửa còn lại vẫn xem được, chỉ khoá nút chạy. |
| BR-03 | Đổi qua lại Web/App không huỷ lượt đang chạy. Công tắc hiện chấm trạng thái cho nửa đang chạy. |
| BR-04 | Nửa đang chọn ghi vào URL. Lần mở sau theo URL; không có URL thì theo lựa chọn gần nhất (localStorage), không có nữa thì Web. |
| BR-05 | Hash cũ của Mobile App chuyển hướng sang `#/run/app`, giữ tham số mode (`inspector`). |
| BR-06 | Tên platform cố định trên mọi màn: **Web Desktop · Mobile Web · App Android · App iOS**. Nhóm: **Web**, **App**. Không dùng chữ "Mobile" hay "Native" đứng một mình. |
| BR-07 | Nút "Chạy" của suite (Web hay App) mở Run Hub đúng nửa và điền sẵn suite, **không tự chạy**. Người dùng bấm "Chạy test" để bắt đầu (PO chốt Q3). |
| BR-08 | Script App được dò từ `tests/app/shared` + `tests/app/<platform>`. Screen App nằm ở `pages/app/screens`. |
| BR-09 | `requirements/` và `test-cases/` dùng chung mọi platform. Mỗi TC ghi **Platform** (một hoặc nhiều giá trị BR-06) và đường dẫn script tương ứng. |
| BR-10 | Báo cáo tách 2 nhóm Web / App bằng cùng công tắc với Run Hub. Trong Web có lọc Web Desktop / Mobile Web; trong App có lọc Android / iOS. |

## 7. Edge cases

| ID | Tình huống | Mong đợi |
|---|---|---|
| EDGE-01 | Bấm A→B→A nhanh khi đang chạy | Không mất log, không đăng ký listener SSE trùng (OWN-04: 20 vòng qua lại). |
| EDGE-02 | Inspector đang giữ thiết bị, bấm Chạy Web | Bị chặn như hiện nay; thông báo nói rõ "Inspector đang dùng thiết bị". |
| EDGE-03 | Suite App trỏ tới script đã dời từ `tests/native/...` | Đường dẫn cũ được tự đổi sang `tests/app/...` khi đọc config; không còn thì cảnh báo trong suite. |
| EDGE-04 | Bookmark `#/mobile-view?mode=inspector` | Mở App > Inspector. |
| EDGE-05 | 390px | Công tắc Web/App dính đầu trang, 3 khung xếp dọc, không tràn ngang. |
| EDGE-06 | Chưa cài WebdriverIO | Nửa App hiện lỗi "Chưa cài WebdriverIO (@wdio/cli)…" (đã có, giữ nguyên), nửa Web không ảnh hưởng. |

## 8. Giả định & câu hỏi mở

**Giả định**
- ASM-1: "spec chung là app" trong yêu cầu nghĩa là **tài liệu REQ/TC** dùng chung. Trong repo này chữ *spec* đang chỉ file script `.spec.js`, nên tài liệu sẽ gọi là **"Tài liệu REQ/TC"** để tránh nhầm.
- ASM-2: iOS chạy được qua Mac host như màn Mobile App hiện có; đợt này chỉ đặt chỗ `tests/app/ios/`.

**Câu hỏi mở — PO đã trả lời 2026-11-20 (0 câu chặn)**
- **Q1.** Thư mục script App → **OPT-1:** `tests/app/{shared,android,ios}`, `pages/app/screens`. Web giữ `tests/e2e`.
- **Q2.** Chỗ chạy test → **OPT-A:** một tab "Chạy test", công tắc Web | App.
- **Q3.** Nút "Chạy" của suite → **chỉ điền sẵn**, cả Web và App, không tự chạy (BR-07).

## 9. Kế hoạch triển khai (WBS sơ bộ)

| Phase | Nội dung | File chính | Ước lượng |
|---|---|---|---|
| P1 Thư mục App | `git mv tests/native → tests/app`, `pages/native → pages/app`. Sửa `mobileSpecService.js:10-13`, `nativePageObjectGenerator.js:12-13`, `wdio.android.conf.js` (truyền thư mục spec từ config dự án, **không** sửa trong `core/` vì Hub ghi đè), `mobileView.js:44`, `inspectorScreen.js:71`, `nativeSuiteRender.js:22,29`. Thêm `tests/app` vào `codeLimitsScan.js:62` và `check-framework-structure.js:11`. Cập nhật README, AI_PROMPTS, test-conventions. | khoảng 12 file | S |
| P2 Run Hub | Tách template Runner ra `templates/runner.html`. Thêm công tắc Web/App, route `#/run/web`, `#/run/app`, redirect hash cũ, gỡ "Mobile App" khỏi Tiện ích. | index.html, tabRouter.js, templateLoader.js, main.js, mobileView.js, runner.css | M |
| P3 Tên platform | Áp BR-06 cho Báo cáo, Test Suites (thêm ô "Suite App", sửa đếm), BDD, Recorder, Settings. Đổi phụ đề "Playwright Platform" thành "Web & App Automation". | resources.html, suites.html, app.js (đếm suite), settings.html | M |
| P4 Nút Chạy suite | Hợp nhất theo Q3. | mobileSuiteHandoff.js, app.js:4854-4880 | S |
| P5 Tài liệu REQ/TC | Thêm cột Platform. `qa-trace` đọc thêm `*.native.js` (`qaTraceSpecs.js:10`). | test-cases/*, scripts/lib/qaTrace* | S |

**UAT**
- UAT-01: Từ Test Suites chạy một suite App và một suite Web. Cả hai mở đúng nửa của Run Hub, hành vi giống nhau.
- UAT-02: Người mới tìm được chỗ đặt script iOS chỉ nhờ README.
- UAT-03: Không còn chữ "Mobile" đứng một mình trên mọi màn (quét DOM).

## 10. Kết luận Gate 1

```text
KẾT QUẢ GATE 1:
[ REQUIREMENT READY ]  --> Sang Giai đoạn 2 (UI/UX): docs/design/ui-prompts/run-hub.md
  - Plan Path     : _Plan_implement/08_PLAN_WEB_APP_SPLIT_overview.md
  - Quyết định PO : Q1 OPT-1 · Q2 OPT-A · Q3 chỉ điền sẵn (2026-11-20)
- Change Level  : L3
- Research      : R1 inline (khảo sát code + ảnh chụp dashboard 2026-11-20)
- Research Gate : PASS
- BA soạn       : Claude (A1)
```
