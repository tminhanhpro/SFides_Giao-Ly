/* 6.6a — hộp Cấp Giấy Chứng Nhận dùng .sf-modal + SfidesModal; giữ id cũ và logic in/PDF/nhật ký; ô tick, lỗi dưới danh sách, chân hộp cố định, chống bấm hai lần. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const all = R('js/giaoly/14-chung-nhan.js');
const i = all.indexOf('var MODAL = null'), j = all.indexOf('window.gxCertOpenMember = ');
assert(i > 0 && j > i, 'không tìm thấy vùng hộp cấp giấy');
const js = all.slice(i, j);
for (const c of ['sf-modal__box', 'sf-modal--md', 'sf-modal--xl', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-form-section', 'sf-check__input', 'sf-check-group', 'sf-label', 'sf-select', 'sf-input', 'sf-field__error', "alertHtml('warning'", 'sf-alert__icon', 'sf-cert__preview', 'sf-cert__page', 'sf-cert__list', 'sf-cert__dups', "setAttribute('role','dialog')", "setAttribute('aria-modal','true')", 'window.SfidesModal.open(box'])
  assert(js.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-black|bg-parish|border-parish|text-parish|text-\[1[0-9]px\]|max-w-lg|max-w-4xl|overflow-y-auto|bg-amber|bg-\[#/.test(js + all.slice(all.indexOf('function renderStep1'), all.indexOf('window.gxCertSavePdf'))), 'không còn class Tailwind cũ trong hộp cấp giấy');
for (const id of ['gxCertModal', 'gxCertBox', 'gxCertCloseBtn', 'gxCertStep1', 'gxCertStep2', 'gxCertDanhXung', 'gxCertSecondPerson', 'gxCertCancelBtn', 'gxCertPreviewBtn', 'gxCertBackBtn', 'gxCertPrintBtn', 'gxCertPdfBtn', 'gxCertTypeErr', 'gxCertPickErr'])
  assert(js.includes(id), 'mất id ' + id);
for (const a of ['data-cert-type', 'data-cert-pick', 'data-x', 'data-body', 'data-foot'])
  assert(js.includes(a), 'mất thuộc tính ' + a);
for (const k of ['function checkAlreadyIssued', 'function writeLogs(', 'function writeLogsWithRetry', 'window.gxCertSavePdf', 'window.gxCertPrint', 'window.gxCertOpenMember', 'window.gxCertOpenStudent', 'window.gxCertOpenBookRecord', 'window.gxCertOpenOutParishBaptism', 'function isCertStaff', "'certificate_logs'", 'function buildCertHtml', 'function ensureCertStyle'])
  assert(all.includes(k), 'mất logic ' + k);
assert(js.includes('if(btn && btn.disabled) return;') && js.includes('if(pvBtn && pvBtn.disabled) return;'), 'chống bấm hai lần (In / Lưu PDF / Xem trước)');
assert(js.includes('box._closed || CTX !== ctx') && js.includes('function closeIf'), 'hộp đã đóng thì không vẽ tiếp; đóng đúng hộp đã mở');
assert(js.includes('preventScroll') && js.includes("aria-busy"), 'giữ vị trí cuộn khi dời focus; báo bận khi đang chạy');
assert(js.includes("aria-invalid") && js.includes('aria-describedby'), 'báo lỗi dưới ô (aria-invalid / aria-describedby)');
assert(!js.slice(0, js.indexOf('window.gxCertSavePdf')).includes('.remove()'), 'đóng hộp qua SfidesModal, không remove() thủ công (host/mask của PDF thì được)');
assert((js.match(/data-no-i18n/g) || []).length >= 3, 'tên người vẫn bọc data-no-i18n');
const css = R('css/components.css');
assert(css.includes('6.6 Hộp Cấp Giấy Chứng Nhận') && css.includes('.sf-cert__preview') && css.includes('.sf-cert__list') && css.includes('.sf-cert__page'), 'thiếu CSS 6.6');
const I = require('../tools/lib/quet-chu.js').dich();
for (const [vi, en] of [['Chọn 1 hoặc nhiều — chọn nhiều sẽ gộp chung vào 1 giấy', 'Choose one or more — several are combined on one certificate'], ['Người nhận', 'Recipient'], ['ĐÃ TỪNG CẤP GIẤY trước đó cho:', 'Already issued before to:'], ['đã cấp ngày', 'issued on']])
  assert.strictEqual(I.translate(vi), en, vi);
console.log('hop-thoai-chungnhan: tất cả test đạt');
