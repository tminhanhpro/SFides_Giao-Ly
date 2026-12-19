/* 6.4 — hộp sinh đề thi tự động dùng .sf-modal + SfidesModal; giữ id cũ và logic sinh đề; chia nhóm, báo lỗi dưới ô, chân hộp cố định, chống bấm hai lần. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const js = R('js/giaoly/11-sinh-de-mat-khau.js'), start = js.indexOf('/* ---- Hộp thoại (6.4)'), end = js.indexOf('/* B7 (V39.14): Khối = cột nganh');
assert(start > 0 && end > start, 'không tìm thấy khối hộp thoại 6.4');
const modal = js.slice(start, end);
for (const c of ['sf-modal__box sf-modal--xl', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-form-section', 'sf-form-grid', 'sf-field--wide', 'sf-label', 'sf-input', 'sf-select', 'sf-field__error', 'sf-eg__side', 'sf-eg__warn', 'sf-eg__result', 'sf-tabs', "setAttribute('role','dialog')", "setAttribute('aria-modal','true')"])
  assert(modal.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-black|bg-parish|border-parish|text-parish|bg-foreground/.test(modal), 'không còn class Tailwind cũ trong hộp');
for (const id of ['examGeneratorModal', 'egClose', 'egTitle', 'egNganh', 'egKhoi', 'egBai', 'egNTN', 'egDTN', 'egNTL', 'egDTL', 'egPde', 'egPtb', 'egPkho', 'egPctErr', 'egTime', 'egN', 'egStat', 'egStat2', 'egWarn', 'egRun', 'egPdfDe', 'egPdfDa', 'egTabs', 'egPreview'])
  assert(modal.includes('id="' + id + '"') || modal.includes("NUM('" + id + "'") || modal.includes("F('" + id + "'") || modal.includes("box.id='" + id + "'"), 'mất id ' + id);
assert(js.includes('SfidesModal.open(m') && js.includes("focus:'#egTitle'"), 'mở bằng SfidesModal, focus vào tên bài thi');
assert(js.includes('data-eg-tab') && js.includes('data-no-i18n class="sf-eg__paper"'), 'giữ data-eg-tab; tờ xem trước data-no-i18n');
assert(js.includes('if(_running) return;'), 'chống bấm Sinh Đề hai lần');
assert(/aria-invalid/.test(js) && js.includes('egCntErr'), 'báo lỗi dưới ô');
for (const k of ['function buildOne', 'function matrixFor', 'function shortage', 'function shuffle', 'pickN(', 'html2pdf', 'giao_ly_de_thi', 'window.gxOpenExamGenerator', "'DapAn_'", 'gxBtnExamGen']) assert(js.includes(k), 'mất logic ' + k);
const css = R('css/components.css');
assert(css.includes('6.4 Hộp sinh đề thi') && css.includes('.sf-eg__paper') && css.includes('.sf-eg__actions'), 'thiếu CSS 6.4');
const dict = R('js/i18n-tu-dien.js');
for (const k of ['Thông tin đề', 'Số câu và điểm', 'Độ khó và thời gian', 'Xem trước đề']) assert(dict.includes("'" + k + "'"), 'thiếu bản Anh: ' + k);
console.log('hop-thoai-dethi: tất cả test đạt');
