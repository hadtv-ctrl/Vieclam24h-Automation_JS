const { test, expect } = require('../../../core/fixtures/mobileWebTest');
const { generateRandomVNPhone } = require('../../../core/utils/commonUtils');
const { mockZaloOtpBackend } = require('../../../core/utils/zaloOtpMock');
const { MobileHomePage } = require('../../../pages/mobile-web/MobileHomePage');
const { MobileLoginPopup } = require('../../../pages/mobile-web/MobileLoginPopup');
const { maskPhone } = require('../../../pages/desktop/login/otpPhonePattern');
const { OtpScreenPrivacy } = require('../../../pages/desktop/login/OtpScreenPrivacy');

/** Dòng kênh trên màn OTP hiện SĐT đã che, và không còn chỗ nào hiển thị SĐT đầy đủ. */
async function expectOtpScreenShowsMaskedPhone(otpPrivacy, channel, phone) {
  const masked = maskPhone(phone);
  expect(masked, 'Quy tắc che: 3 số đầu + 4 dấu * + 3 số cuối, đủ 10 ký tự').toMatch(/^\d{3}\*{4}\d{3}$/);
  await expect(otpPrivacy.maskedChannelLine(channel, phone), `Màn OTP phải hiện "${channel} số ${masked}"`).toBeVisible();
  await expect(otpPrivacy.pageBody, `Màn OTP không được hiển thị SĐT đầy đủ ${phone}`)
    .not.toContainText(phone, { useInnerText: true });
}

test.describe('Mobile Feature: Ẩn số điện thoại trên màn hình OTP (JS-9069) @guest @no-auth @register @mobile @e2e @REQ-017 @regression', () => {
  test('TC-213 - AC-101 AC-102 AC-103 Mobile Web: đăng ký bằng SĐT qua Zalo và qua SMS thì màn OTP hiện SĐT đã che', async ({ page }, testInfo) => {
    const homePage = new MobileHomePage(page);
    const loginPopup = new MobileLoginPopup(page);
    test.setTimeout(240000);
    testInfo.annotations.push({
      type: 'Precondition',
      description: 'Khách vãng lai mobile web; hai SĐT ngẫu nhiên chưa có tài khoản. Kênh Zalo mock BE theo contract, kênh SMS dùng BE thật với OTP 1111.',
    });
    const otpPrivacy = new OtpScreenPrivacy(page);
    const zaloPhone = generateRandomVNPhone();
    const smsPhone = generateRandomVNPhone();

    const openLoginPopup = async () => {
      await homePage.navigate();
      await homePage.expectHomepageVisible();
      await homePage.closeAdsIfVisible().catch(() => null);
      await loginPopup.clickLoginHeader();
      await loginPopup.waitForModalVisible();
    };

    await test.step('Given Tôi là khách vãng lai mobile đã mở popup "Đăng nhập hoặc Đăng ký"', async () => {
      await openLoginPopup();
      await loginPopup.capture('mobile_login_popup_opened');
    });

    const zaloEnabled = await loginPopup.isZaloOtpEnabled();
    testInfo.annotations.push({ type: 'Zalo OTP', description: zaloEnabled ? 'Đang bật — kiểm cả Zalo và SMS' : 'Đang tắt (kill switch) — chỉ kiểm SMS' });

    let zaloMock;
    if (zaloEnabled) {
      await test.step('When Tôi nhập SĐT mới và bấm "Nhận OTP qua Zalo"', async () => {
        zaloMock = await mockZaloOtpBackend(page);
        await loginPopup.fillPhone(zaloPhone);
        await loginPopup.clickReceiveOtpViaZalo();
      });

      await test.step(`Then Màn OTP hiện "Zalo số ${maskPhone(zaloPhone)}" và không có SĐT đầy đủ`, async () => {
        await expectOtpScreenShowsMaskedPhone(otpPrivacy, 'Zalo', zaloPhone);
        expect(zaloMock.calls.otpRequests[0], 'Request OTP vẫn gửi SĐT đầy đủ').toMatchObject({ phone: zaloPhone, channel: 'zalo' });
        await loginPopup.capture('mobile_zalo_otp_masked_phone');
      });

      await test.step('And Nhập đúng OTP thì sang form tạo tài khoản với SĐT đầy đủ điền sẵn', async () => {
        await loginPopup.fillOtpCode('1111');
        await loginPopup.expectRegisterPhonePrefilled(zaloPhone);
      });

      await test.step('Given Tôi mở lại popup để đăng ký bằng SĐT khác', async () => {
        await openLoginPopup();
      });
    }

    await test.step('When Tôi nhập SĐT mới và yêu cầu OTP qua SMS', async () => {
      await loginPopup.fillPhone(smsPhone);
      await loginPopup.requestSmsOtp({ maxAttempts: 3 });
    });

    await test.step(`Then Màn OTP hiện "SMS số ${maskPhone(smsPhone)}" và không có SĐT đầy đủ`, async () => {
      await expectOtpScreenShowsMaskedPhone(otpPrivacy, 'SMS', smsPhone);
      await loginPopup.capture('mobile_sms_otp_masked_phone');
    });

    await test.step('And Nhập đúng OTP thì sang form tạo tài khoản với SĐT đầy đủ điền sẵn', async () => {
      await loginPopup.fillOtpCode('1111');
      await loginPopup.expectRegisterPhonePrefilled(smsPhone);
      await loginPopup.capture('mobile_register_form_full_phone');
    });
  });
});
