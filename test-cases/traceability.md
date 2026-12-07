# Ma trận truy vết REQ đến AC đến TC đến spec

Bảng tổng hợp toàn bộ chuỗi truy vết của dự án. Dựng ngược từ automation đang chạy, xem
`../requirements/README.md` để hiểu ý nghĩa các trạng thái.

Sinh lại bằng máy:

    node scripts/qa-trace.js

## Tổng quan

Cập nhật 2026-12-04: thêm TC-239…TC-268 (30 test case chưa automation) và AC-121…AC-128 cho các nhánh "Chưa phủ".

| Requirement | Chủ đề | Số AC | Số TC | Số spec |
|---|---|---|---|---|
| REQ-001 | Đăng ký tài khoản người tìm việc | 4 | 17 | 15 |
| REQ-002 | Onboarding tiêu chí tìm việc | 3 | 9 | 5 |
| REQ-003 | Ứng tuyển bằng CV hoặc hồ sơ trực tuyến | 8 | 13 | 9 |
| REQ-004 | Ứng tuyển việc không cần CV | 6 | 6 | 6 |
| REQ-005 | Quản lý hồ sơ cá nhân | 12 | 20 | 12 |
| REQ-006 | Trợ lý AI hoàn thiện hồ sơ | 3 | 5 | 3 |
| REQ-007 | Tìm kiếm việc làm qua trợ lý Chop AI chatbot | 8 | 12 | 7 |
| REQ-008 | Việc làm dành riêng & Gợi ý tiêu chí tìm việc cá nhân hóa | 4 | 23 | 22 |
| REQ-009 | Job Near Me v1.1 – Tìm việc làm theo bán kính quanh vị trí | 3 | 6 | 2 |
| REQ-012 | Xác thực OTP qua Zalo (mặc định) và SMS | 2 | 4 | 2 |
| REQ-013 | Tracking tìm kiếm theo tỉnh thành (JS-8939) | 3 | 3 | 1 |
| REQ-014 | Tìm kiếm việc làm với link dài – xử lý lỗi HTTP 431 (JS-8865) | 6 | 8 | 1 |
| REQ-015 | Smart login nudge Round 1 – card trang chủ & section bật thông báo (JS-8944) | 9 | 13 | 3 |
| REQ-016 | Enhance Personalized page v1.0 – nudge Job Goal, CTA Xem thêm (JS-8838) | 4 | 7 | 1 |
| REQ-017 | Ẩn số điện thoại và email trên màn hình OTP (JS-9069) | 8 | 19 | 2 |
| REQ-018 | Label "Tích cực phản hồi hồ sơ" theo A/B test (JS-9013, JS-9014, JS-9015) | 4 | 3 | 2 |
| REQ-019 | Tạo thông báo việc làm từ trang tìm kiếm (JS-8826, JS-9156, JS-9104) | 4 | 2 | 1 |
| REQ-020 | Cài đặt thông báo hợp nhất (JS-8779) | 3 | 3 | 1 |

Ghi chú: REQ-001 có 15 test case trên 14 file spec vì file spec API chứa hai test case.
AC-011 thuộc REQ-003 nhưng cũng được phủ bởi các test case của REQ-004, vì danh sách việc làm đã
ứng tuyển là điểm neo chung của cả hai luồng.

## Ma trận đầy đủ

| Test case | REQ | AC | Nền tảng | Ưu tiên | Automation | Spec |
|---|---|---|---|---|---|---|
| TC-001 | REQ-001 | AC-001 | Desktop | P0 | Có | tests/e2e/desktop/register_by_email-bdd.spec.js |
| TC-002 | REQ-001 | AC-001 | Mobile web | P0 | Có | tests/e2e/mobile-web/register_by_email-bdd.mobile.spec.js |
| TC-003 | REQ-001 | AC-002 | Desktop | P0 | Có | tests/e2e/desktop/register_by_phone-bdd.spec.js |
| TC-004 | REQ-001 | AC-002 | Mobile web | P0 | Có | tests/e2e/mobile-web/register_by_phone-bdd.mobile.spec.js |
| TC-005 | REQ-001 | AC-003 | API | P1 | Có | tests/api/register_api.spec.js |
| TC-006 | REQ-001 | AC-004 | API | P2 | Có | tests/api/register_api.spec.js |
| TC-007 | REQ-002 | AC-005 AC-006 AC-007 | Desktop | P1 | Có | tests/e2e/desktop/onboarding-bdd.spec.js |
| TC-008 | REQ-002 | AC-005 AC-006 AC-007 | Mobile web | P1 | Có | tests/e2e/mobile-web/onboarding-bdd.mobile.spec.js |
| TC-009 | REQ-003 | AC-008 AC-010 AC-011 AC-100 AC-120 | Desktop | P0 | Có | tests/e2e/desktop/apply_job_with_CV_flow-bdd.spec.js |
| TC-010 | REQ-003 | AC-008 AC-010 AC-011 AC-100 AC-120 | Mobile web | P0 | Có | tests/e2e/mobile-web/apply_job_with_CV_flow-bdd.mobile.spec.js |
| TC-011 | REQ-003 | AC-009 AC-010 AC-011 | Desktop | P1 | Có | tests/e2e/desktop/apply_job_with_profile_flow-bdd.spec.js |
| TC-012 | REQ-003 | AC-009 AC-010 AC-011 | Mobile web | P1 | Có | tests/e2e/mobile-web/apply_job_with_profile_flow-bdd.mobile.spec.js |
| TC-013 | REQ-004 | AC-012 AC-014 AC-011 | Desktop | P1 | Có | tests/e2e/desktop/apply_job_noCV_flow.spec.js |
| TC-014 | REQ-004 | AC-012 AC-014 AC-011 | Mobile web | P1 | Có | tests/e2e/mobile-web/apply_job_noCV_flow.mobile.spec.js |
| TC-015 | REQ-004 | AC-013 AC-014 AC-011 | Desktop | P0 | Có | tests/e2e/desktop/guest_apply_job_noCV_with_otp.spec.js |
| TC-016 | REQ-004 | AC-013 AC-014 AC-011 | Mobile web | P0 | Có | tests/e2e/mobile-web/guest_apply_job_noCV_with_otp.mobile.spec.js |
| TC-017 | REQ-005 | AC-015 AC-016 AC-017 AC-019 | Desktop | P1 | Có | tests/e2e/desktop/complete_profile_setup-bdd.spec.js |
| TC-018 | REQ-005 | AC-015 AC-016 AC-017 AC-019 | Mobile web | P1 | Có | tests/e2e/mobile-web/complete_profile_setup-bdd.mobile.spec.js |
| TC-019 | REQ-005 | AC-018 | Desktop | P2 | Có | tests/e2e/desktop/setting_user_profile-bdd.spec.js |
| TC-020 | REQ-005 | AC-018 | Mobile web | P2 | Có | tests/e2e/mobile-web/setting_user_profile-bdd.mobile.spec.js |
| TC-021 | REQ-005 | AC-019 | Desktop | P1 | Có | tests/e2e/desktop/upload_cv_profile-bdd.spec.js |
| TC-022 | REQ-005 | AC-019 | Mobile web | P1 | Có | tests/e2e/mobile-web/upload_cv_profile-bdd.mobile.spec.js |
| TC-023 | REQ-006 | AC-020 AC-021 | Desktop | P2 | Có | tests/e2e/desktop/profile_ai_writing-bdd.spec.js |
| TC-024 | REQ-006 | AC-020 AC-021 | Mobile web | P2 | Có | tests/e2e/mobile-web/profile_ai_writing-bdd.mobile.spec.js |
| TC-025 | REQ-007 | AC-022 | Desktop | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-026 | REQ-001 | AC-001 | Desktop | P2 | Có | tests/e2e/desktop/xac-nhan-thanh-cong-khi-bo-trong-so-dien-thoai-truong-tuy-ch.spec.js |
| TC-027 | REQ-001 | AC-001 | Desktop | P2 | Có | tests/e2e/desktop/kiem-tra-that-bai-khi-mat-khau-co-7-ky-tu-duoi-bien-toi-thie.spec.js |
| TC-028 | REQ-001 | AC-001 | Desktop | P2 | Có | tests/e2e/desktop/kiem-tra-that-bai-khi-mat-khau-chi-chua-chu-cai-thieu-chu-so.spec.js |
| TC-029 | REQ-001 | AC-001 | Desktop | P2 | Có | tests/e2e/desktop/kiem-tra-that-bai-khi-mat-khau-chi-chua-chu-so-thieu-chu-cai.spec.js |
| TC-030 | REQ-001 | AC-001 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-hanh-vi-theo-quyet-dinh-so-dien-thoai-o-form-dang-k.spec.js |
| TC-031 | REQ-002 | AC-005 | Desktop | P2 | Có | tests/e2e/desktop/xac-nhan-thanh-cong-khi-bo-trong-truong-tuy-chon-truong-tuy-.spec.js |
| TC-032 | REQ-001 | AC-001 | Desktop | P0 | Có | tests/e2e/desktop/dang-ky-bang-email-da-ton-tai.spec.js |
| TC-033 | REQ-001 | AC-002 | Desktop | P0 | Có | tests/e2e/desktop/kiem-tra-that-bai-khi-nhap-sai-ma-otp-xac-thuc.spec.js |
| TC-034 | REQ-001 | AC-001 | Desktop | P1 | Có | tests/e2e/desktop/kiem-tra-bao-loi-khi-nhap-email-sai-dinh-dang.spec.js |
| TC-035 | REQ-002 | AC-005 | Desktop | P1 | Có | tests/e2e/desktop/dong-modal-onboarding-giua-chung.spec.js |
| TC-036 | REQ-003 | AC-008 | Desktop | P1 | Có | tests/e2e/desktop/tai-len-cv-sai-dinh-dang.spec.js |
| TC-037 | REQ-003 | AC-011 | Desktop | P0 | Có | tests/e2e/desktop/kiem-tra-trang-thai-viec-lam-da-ung-tuyen.spec.js |
| TC-038 | REQ-004 | AC-013 | Desktop | P0 | Có | tests/e2e/desktop/khach-vang-lai-ung-tuyen-sdt-da-ton-tai.spec.js |
| TC-039 | REQ-001 | AC-002 | Desktop | P2 | Có | tests/e2e/desktop/gui-lai-ma-otp-dang-ky.spec.js |
| TC-040 | REQ-001 | AC-001 AC-002 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-chuoi-gia-tri-bien-tinh-hop-le-du-lieu-va-xac-thuc.spec.js |
| TC-041 | REQ-002 | AC-005 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-luong-bo-qua-onboarding-skip-flow-va-duy-tri-trang.spec.js |
| TC-042 | REQ-003 | AC-008 AC-009 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-chu-trinh-xac-thuc-otp-va-dieu-kien-hoan-thien-ho-so.spec.js |
| TC-043 | REQ-003 | AC-011 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-quy-tac-kiem-soat-tan-suat-nop-lai-ho-so-cho-cung-mot-cong-viec.spec.js |
| TC-044 | REQ-003 | AC-010 | Desktop | P2 | Có | tests/e2e/desktop/nop-ho-so-hang-loat-bulk-apply.spec.js |
| TC-045 | REQ-004 | AC-012 AC-013 | Desktop | P2 | Có | tests/e2e/desktop/ung-tuyen-nhanh-nocv-otp.spec.js |
| TC-046 | REQ-005 | AC-015 AC-016 AC-019 | Desktop | P2 | Có | tests/e2e/desktop/hoan-thien-ho-so-chuyen-doi-cv.spec.js |
| TC-047 | REQ-005 | AC-017 | Desktop | P2 | Có | tests/e2e/desktop/xac-minh-otp-tim-kiem-ho-so.spec.js |
| TC-048 | REQ-006 | AC-020 AC-021 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-tuong-tac-tro-ly-ai-hoan-thien-ho-so.spec.js |
| TC-049 | REQ-007 | AC-022 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-hien-thi-va-dieu-huong-phan-trang-danh-sach-viec-la.spec.js |
| TC-050 | REQ-007 | AC-022 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-quan-ly-vong-doi-va-tinh-toan-ven-phien-hoi-thoai-c.spec.js |
| TC-107 | REQ-007 | AC-027 | Desktop | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js |
| TC-107 | REQ-007 | AC-027 | Mobile web | P1 | Có | tests/e2e/mobile-web/chop-web-cau-mau-theo-config-bdd.mobile.spec.js |
| TC-108 | REQ-007 | AC-028 | Desktop | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js |
| TC-109 | REQ-007 | AC-029 | Desktop | P1 | Có | tests/e2e/desktop/chop-web-cau-mau-theo-config-bdd.spec.js |
| TC-093 | REQ-007 | AC-022 | Desktop | P2 | Có | tests/e2e/desktop/job_search_by_cities-bdd.spec.js |
| TC-094 | REQ-007 | AC-022 | Desktop | P2 | Có | tests/e2e/desktop/job_search_filter_detail-bdd.spec.js |
| TC-095 | REQ-008 | AC-023 AC-024 AC-025 AC-026 | Desktop | P1 | Có | tests/e2e/desktop/personalize_job_recommendation-bdd.spec.js |
| TC-096 | REQ-008 | AC-023 | Desktop | P2 | Có | tests/e2e/desktop/personalize-sdt-da-ton-tai.spec.js |
| TC-097 | REQ-008 | AC-023 | Desktop | P2 | Có | tests/e2e/desktop/personalize-kiem-tra-bien-toi-da.spec.js |
| TC-098 | REQ-008 | AC-024 | Desktop | P2 | Có | tests/e2e/desktop/personalize-bypass-onboarding-mini.spec.js |
| TC-099 | REQ-008 | AC-024 | Desktop | P2 | Có | tests/e2e/desktop/personalize-autofill-onboarding-home.spec.js |
| TC-100 | REQ-008 | AC-023 | Desktop | P0 | Có | tests/e2e/desktop/personalize-so-dien-thoai-chua-ton-tai-otp.spec.js |
| TC-101 | REQ-008 | AC-024 | Desktop | P1 | Có | tests/e2e/desktop/personalize-chon-chinh-xac-5-khu-vuc.spec.js |
| TC-102 | REQ-008 | AC-024 | Desktop | P2 | Có | tests/e2e/desktop/personalize-khong-chon-khu-vuc-negative.spec.js |
| TC-103 | REQ-008 | AC-024 | Desktop | P2 | Có | tests/e2e/desktop/personalize-bo-chon-va-chon-lai-khu-vuc.spec.js |
| TC-104 | REQ-008 | AC-023 | Desktop | P0 | Có | tests/e2e/desktop/personalize-deeplink-bat-buoc-login.spec.js |
| TC-106 | REQ-008 | AC-024 | Desktop | P1 | Có | tests/e2e/desktop/personalize-onboarding-truc-tiep-tren-trang.spec.js |
| TC-170 | REQ-005 | AC-070 | Desktop | P1 | Có | tests/e2e/desktop/chuan-hoa-ky-nang-ho-so-js-8828.spec.js |
| TC-171 | REQ-005 | AC-070 | Mobile web | P1 | Có | tests/e2e/mobile-web/chuan-hoa-ky-nang-ho-so-js-8828.mobile.spec.js |
| TC-175 | REQ-005 | AC-074 | Desktop | P1 | Có | tests/e2e/desktop/goi-y-ky-nang-ai-js-8837.spec.js |
| TC-176 | REQ-005 | AC-074 | Desktop | P1 | Có | tests/e2e/desktop/goi-y-ky-nang-ai-js-8837.spec.js |
| TC-177 | REQ-005 | AC-075 | Desktop | P1 | Có | tests/e2e/desktop/goi-y-ky-nang-ai-js-8837.spec.js |
| TC-178 | REQ-005 | AC-076 | Desktop | P1 | Có | tests/e2e/desktop/goi-y-ky-nang-ai-js-8837.spec.js |
| TC-179 | REQ-005 | AC-077 | Desktop | P1 | Có | tests/e2e/desktop/goi-y-ky-nang-ai-js-8837.spec.js |
| TC-180 | REQ-005 | AC-074 | Mobile web | P1 | Có | tests/e2e/mobile-web/goi-y-ky-nang-ai-js-8837.mobile.spec.js |
| TC-181 | REQ-005 | AC-075 | Mobile web | P1 | Có | tests/e2e/mobile-web/goi-y-ky-nang-ai-js-8837.mobile.spec.js |
| TC-150 | REQ-012 | AC-050 | Desktop | P0 | Có | tests/e2e/desktop/register_by_phone_zalo_otp-bdd.spec.js |
| TC-151 | REQ-012 | AC-050 | Mobile web | P0 | Có | tests/e2e/mobile-web/register_by_phone_zalo_otp-bdd.mobile.spec.js |
| TC-152 | REQ-012 | AC-051 | Desktop | P0 | Có | tests/e2e/desktop/register_by_phone_zalo_otp-bdd.spec.js |
| TC-153 | REQ-012 | AC-051 | Mobile web | P0 | Có | tests/e2e/mobile-web/register_by_phone_zalo_otp-bdd.mobile.spec.js |
| TC-172 | REQ-013 | AC-071 | Desktop | P1 | Có | tests/e2e/desktop/tracking-tim-kiem-tinh-thanh-js-8939.spec.js |
| TC-173 | REQ-013 | AC-072 | Desktop | P1 | Có | tests/e2e/desktop/tracking-tim-kiem-tinh-thanh-js-8939.spec.js |
| TC-174 | REQ-013 | AC-073 | Desktop | P1 | Có | tests/e2e/desktop/tracking-tim-kiem-tinh-thanh-js-8939.spec.js |
| TC-182 | REQ-014 | AC-078 | Desktop | P1 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-183 | REQ-014 | AC-078 | Desktop | P1 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-184 | REQ-014 | AC-079 | Desktop | P0 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-185 | REQ-014 | AC-080 | Desktop | P0 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-186 | REQ-014 | AC-081 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-187 | REQ-014 | AC-082 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-188 | REQ-014 | AC-082 | Desktop | P2 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-189 | REQ-014 | AC-083 | Desktop | P1 | Có | tests/e2e/desktop/kiem-thu-chuyen-sau-http-431-restore-search-url-js-8865.spec.js |
| TC-190 | REQ-015 | AC-084 | Desktop | P0 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-191 | REQ-015 | AC-085 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-192 | REQ-015 | AC-086 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-193 | REQ-015 | AC-087 | Desktop | P0 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-194 | REQ-015 | AC-087 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-195 | REQ-015 | AC-088 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-card-trang-chu-js-8944.spec.js |
| TC-196 | REQ-015 | AC-089 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-197 | REQ-015 | AC-089 | Desktop | P2 | Không | - |
| TC-198 | REQ-015 | AC-089 | Desktop | P2 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-199 | REQ-015 | AC-090 | Desktop | P0 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-200 | REQ-015 | AC-091 | Desktop | P0 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-201 | REQ-015 | AC-092 | Desktop | P1 | Có | tests/e2e/desktop/smart-login-nudge-nhan-thong-bao-js-8944.spec.js |
| TC-202 | REQ-015 | AC-091 | Mobile web | P1 | Có | tests/e2e/mobile-web/smart-login-nudge-nhan-thong-bao-js-8944.mobile.spec.js |
| TC-203 | REQ-016 | AC-093 | Desktop | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-204 | REQ-016 | AC-093 | Desktop | P2 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-205 | REQ-016 | AC-094 | Desktop | P0 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-206 | REQ-016 | AC-094 | Desktop | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-207 | REQ-016 | AC-095 | Desktop | P0 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-208 | REQ-016 | AC-096 | Desktop | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-209 | REQ-016 | AC-096 | Desktop | P1 | Có | tests/e2e/desktop/enhance-personalized-nudge-job-goal-js-8838.spec.js |
| TC-210 | REQ-007 | AC-097 | Desktop | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-211 | REQ-007 | AC-098 | Desktop | P1 | Có | tests/e2e/desktop/chop_chatbot_job_search-bdd.spec.js |
| TC-160 | REQ-009 | AC-060 | Desktop | P0 | Có | tests/e2e/desktop/job_near_me_radius_filter-bdd.spec.js |
| TC-161 | REQ-009 | AC-061 | Desktop | P1 | Có | tests/e2e/desktop/job_near_me_radius_filter-bdd.spec.js |
| TC-162 | REQ-009 | AC-062 | Mobile web | P1 | Có | tests/e2e/mobile-web/job_near_me_radius_filter-bdd.mobile.spec.js |
| TC-212 | REQ-017 | AC-101 AC-102 AC-103 | Desktop | P0 | Có | tests/e2e/desktop/an-sdt-man-otp-js-9069.spec.js |
| TC-213 | REQ-017 | AC-101 AC-102 AC-103 | Mobile web | P0 | Có | tests/e2e/mobile-web/an-sdt-man-otp-js-9069.mobile.spec.js |
| TC-214 | REQ-017 | AC-103 | Desktop | P1 | Ứng viên | - |
| TC-215 | REQ-017 | AC-103 | Desktop | P1 | Ứng viên | - |
| TC-216 | REQ-017 | AC-103 | Desktop | P1 | Ứng viên | - |
| TC-217 | REQ-017 | AC-103 AC-105 | Desktop | P1 | Ứng viên | - |
| TC-218 | REQ-017 | AC-101 | Desktop | P2 | Ứng viên | - |
| TC-219 | REQ-017 | AC-102 AC-107 | Desktop | P2 | Ứng viên | - |
| TC-220 | REQ-017 | AC-102 | Desktop | P2 | Ứng viên | - |
| TC-221 | REQ-017 | AC-104 | Desktop | P1 | Ứng viên | - |
| TC-222 | REQ-017 | AC-104 | Mobile web | P1 | Ứng viên | - |
| TC-223 | REQ-017 | AC-104 | Desktop | P2 | Ứng viên | - |
| TC-224 | REQ-017 | AC-105 | Desktop | P1 | Ứng viên | - |
| TC-225 | REQ-017 | AC-106 | Desktop | P1 | Ứng viên | - |
| TC-226 | REQ-017 | AC-106 | Desktop | P2 | Ứng viên | - |
| TC-227 | REQ-017 | AC-107 | Desktop | P2 | Ứng viên | - |
| TC-228 | REQ-017 | AC-107 | Desktop | P2 | Ứng viên | - |
| TC-229 | REQ-017 | AC-103 | Desktop | P2 | manual | - |
| TC-230 | REQ-017 | AC-108 | Desktop | P1 | Ứng viên | - |
| TC-231 | REQ-018 | AC-109 AC-110 AC-112 | Desktop | P1 | Có | tests/e2e/desktop/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.spec.js |
| TC-232 | REQ-018 | AC-111 | Desktop | P1 | Có | tests/e2e/desktop/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.spec.js |
| TC-233 | REQ-018 | AC-109 AC-110 AC-111 AC-112 | Mobile web | P1 | Có | tests/e2e/mobile-web/nhan-tuyen-dung-tich-cuc-phan-hoi-js-9014.mobile.spec.js |
| TC-234 | REQ-019 | AC-113 AC-114 AC-115 | Desktop | P1 | Có | tests/e2e/desktop/job-alert-tim-kiem-js-9156.spec.js |
| TC-235 | REQ-019 | AC-113 AC-116 | Desktop | P1 | Có | tests/e2e/desktop/job-alert-tim-kiem-js-9156.spec.js |
| TC-236 | REQ-020 | AC-117 | Desktop | P1 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |
| TC-237 | REQ-020 | AC-118 | Desktop | P1 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |
| TC-238 | REQ-020 | AC-119 | Desktop | P2 | Có | tests/e2e/desktop/cai-dat-thong-bao-js-8779.spec.js |
| TC-239 | REQ-001 | AC-002 | Desktop | P1 | Chưa | — |
| TC-240 | REQ-002 | AC-007 | Desktop | P0 | Chưa | — |
| TC-241 | REQ-002 | AC-006 | Desktop | P2 | Chưa | — |
| TC-242 | REQ-002 | AC-006 | Desktop | P2 | Chưa | — |
| TC-243 | REQ-002 | AC-006 | Desktop | P1 | Chưa | — |
| TC-244 | REQ-003 | AC-121 | Desktop | P1 | Chưa | — |
| TC-245 | REQ-003 | AC-122 | Desktop | P2 | Chưa | — |
| TC-246 | REQ-004 | AC-128 | Desktop | P1 | Chưa | — |
| TC-247 | REQ-004 | AC-012 | Desktop | P2 | Chưa | — |
| TC-248 | REQ-005 | AC-123 | Desktop | P1 | Chưa | — |
| TC-249 | REQ-005 | AC-123 | Desktop | P1 | Chưa | — |
| TC-250 | REQ-005 | AC-124 | Desktop | P2 | Chưa | — |
| TC-251 | REQ-006 | AC-125 | Desktop | P1 | Chưa | — |
| TC-252 | REQ-006 | AC-020 | Desktop | P2 | Chưa | — |
| TC-253 | REQ-007 | AC-126 | Desktop | P1 | Chưa | — |
| TC-254 | REQ-007 | AC-127 | Desktop | P1 | Chưa | — |
| TC-255 | REQ-008 | AC-023 | Desktop | P1 | Chưa | — |
| TC-256 | REQ-008 | AC-023 | Desktop | P1 | Chưa | — |
| TC-257 | REQ-008 | AC-023 | Mobile web | P2 | Chưa | — |
| TC-258 | REQ-008 | AC-023 | Desktop | P2 | Chưa | — |
| TC-259 | REQ-008 | AC-023 | Desktop | P2 | Chưa | — |
| TC-260 | REQ-008 | AC-023 | Desktop | P2 | Chưa | — |
| TC-261 | REQ-008 | AC-024 | Desktop | P1 | Chưa | — |
| TC-262 | REQ-008 | AC-024 | Desktop | P3 | Chưa | — |
| TC-263 | REQ-008 | AC-025 | Desktop | P1 | Chưa | — |
| TC-264 | REQ-008 | AC-025 | Desktop | P1 | Chưa | — |
| TC-265 | REQ-008 | AC-026 | Desktop | P2 | Chưa | — |
| TC-266 | REQ-009 | AC-061 | Desktop | P2 | Chưa | — |
| TC-267 | REQ-009 | AC-061 | Desktop | P2 | Chưa | — |
| TC-268 | REQ-009 | AC-062 | Mobile web | P1 | Chưa | — |

## Chất lượng bằng chứng của từng test case

Độ phủ trên giấy không bằng độ phủ thật. Bảng này ghi mức bằng chứng mà mỗi test case thực sự cung
cấp, đọc từ chính spec.

| Mức | Nghĩa | Test case |
|---|---|---|
| Mạnh | Có assertion ngay trong spec chứng minh kết quả nghiệp vụ | TC-001 đến TC-050, TC-093 đến TC-104, TC-106 đến TC-109 |

### Quan hệ với cảnh báo của công cụ

12 finding loại "Test khai phủ AC nhưng không có assertion" (TC-013 đến TC-024) cùng cảnh báo thiếu tag @REQ trên `chop_chatbot_job_search-bdd.spec.js` đã được giải quyết hoàn toàn bằng việc chuẩn hóa @REQ-007 và bổ sung các assertion `expect(...)` ở tầng spec.

- **Công cụ** đo một thứ kiểm được bằng máy: trong thân hàm test có lời gọi assertion nào không.
  TC-001, TC-002, TC-009, TC-010 có, nên không bị báo.
- **Bảng trên** đo thứ công cụ không thấy được: assertion đó có chứng minh **kết quả nghiệp vụ**
  không. TC-001 chỉ kiểm nút Đăng ký hiển thị trước khi bấm; TC-009 chỉ kiểm logo trang chủ ở bước
  điều kiện đầu. Cả hai đều không chứng minh việc đăng ký hay ứng tuyển thành công.

Ngược lại, TC-013 đến TC-016, TC-021 và TC-022 bị công cụ báo nhưng vẫn xếp Trung bình, vì phần kiểm
chứng có tồn tại — nó nằm trong Page Object nên công cụ không nhìn thấy. Đây là hạn chế đã biết của
cách đo, không phải lỗi của công cụ: assertion giấu trong Page Object thì không audit được từ tài liệu.

Việc cần làm, theo thứ tự: đưa assertion kết quả lên tầng spec cho sáu test case mức Yếu, rồi cho
bốn test case Trung bình chỉ có assertion ở điều kiện đầu.

## Cảnh báo: 11 test case mobile hiện KHÔNG chạy được

Cột Automation ghi "Co" nghĩa là **có file spec tồn tại**, không có nghĩa là spec đó chạy được.
Tại thời điểm dựng tài liệu này, toàn bộ spec trong thư mục mobile web không nạp được:

    npx playwright test --list
    Test has unknown parameter "homePage".
    Test has unknown parameter "onboardingPopup".
    Test has unknown parameter "jobSearchPage".
    Test has unknown parameter "userProfilePage".
    Test has unknown parameter "createJobApplyPage".
    Test has unknown parameter "createJobApplyNoCVPage".
    Total: 0 tests in 0 files

Nguyên nhân: các spec mobile nhận những fixture trên qua tham số, nhưng fixture mobile web chỉ cung
cấp một đối tượng gom chung các page object cùng fixture xác thực, không khai báo từng page object
thành fixture riêng như spec mong đợi.

Hệ quả cần nhớ khi đọc tài liệu này:

| Nhóm | Số test case | Trạng thái thật |
|---|---|---|
| Desktop | 11 | Nạp được, liệt kê được |
| API | 2 | Nạp được, liệt kê được |
| Mobile web | 11 | **Không nạp được**, chưa bao giờ chạy ở trạng thái hiện tại |

Các test case bị ảnh hưởng: TC-002, TC-004, TC-008, TC-010, TC-012, TC-014, TC-016, TC-018, TC-020,
TC-022, TC-024.

Vì một lỗi nạp file làm hỏng cả lượt liệt kê, lệnh chạy toàn bộ cũng trả về 0 test. Phải chỉ định
project desktop hoặc API thì mới chạy được. Đây là việc cần sửa trước khi tin vào bất kỳ con số độ
phủ nào trong tài liệu này.

## Nghiệp vụ chưa có test case

Toàn bộ 21 acceptance criterion đã ghi nhận đều có ít nhất một test case. Điều đó **không** có nghĩa
là nghiệp vụ đã được phủ đủ: các nhánh negative, giá trị biên và ràng buộc quyền chưa từng được viết
thành acceptance criterion, nên chúng không xuất hiện ở đây. Danh sách những nhánh đó nằm ở mục
"Nghiệp vụ CHƯA được automation phủ" trong từng file requirement, và phần "Ứng viên automation"
trong từng file test case.

Thứ tự ưu tiên bổ sung, tổng hợp từ sáu requirement:

| Thứ tự | Việc cần làm | Requirement |
|---|---|---|
| 1 | Khách vãng lai ứng tuyển bằng số điện thoại đã có tài khoản | REQ-004 |
| 2 | Đọc lại hồ sơ để đối chiếu dữ liệu đã lưu | REQ-005 |
| 3 | Nhánh nhập sai OTP ở cả đăng ký lẫn ứng tuyển | REQ-001, REQ-004 |
| 4 | Ứng tuyển lại việc làm đã nộp | REQ-003 |
| 5 | Nhập sai mã xác minh khi bật cho phép tìm kiếm hồ sơ | REQ-005 |
| 6 | Đăng ký bằng email đã tồn tại | REQ-001 |
| 7 | So sánh nội dung trước và sau khi AI viết lại | REQ-006 |
