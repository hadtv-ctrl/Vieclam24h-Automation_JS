const { RecruiterResponsiveLabelPage } = require('../desktop/RecruiterResponsiveLabelPage');

/**
 * REQ-018 trên Mobile Web: label "Tích cực phản hồi hồ sơ" nằm ở dòng riêng, ngay dưới tên công ty;
 * dải label Job detail giữ vị trí dưới dòng "Hạn nộp hồ sơ" như Desktop.
 */
class MobileRecruiterResponsiveLabelPage extends RecruiterResponsiveLabelPage {
  constructor(page, featureName = 'recruiter_responsive_label_mobile') {
    super(page, featureName);
    this.cardLayout = 'below-company';
  }
}

module.exports = { MobileRecruiterResponsiveLabelPage };
