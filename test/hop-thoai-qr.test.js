/* 6.3 — hộp quét QR điểm danh dùng .sf-modal + SfidesModal; giữ id cũ và logic quét; sfPrompt không bị hộp dưới chặn phím. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const R = f => fs.readFileSync(path.join(__dirname, '../src/renderer/' + f), 'utf8');
const js = R('js/giaoly/02-qr-diem-danh.js'), body = js.slice(js.indexOf('window.gxGlOpenQrScanModal'));
for (const c of ['sf-modal__box sf-modal--sm', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-qr__view', 'sf-qr__status', 'sf-qr__log', 'sf-qr__item--ok', 'sf-qr__item--err', 'SfidesModal.open', 'role="log"'])
  assert(body.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-black|bg-parish|border-parish|text-parish/.test(body), 'không còn class Tailwind cũ trong hộp');
for (const id of ['glQrScanModal', 'glQrCloseBtn', 'glQrVideo', 'glQrCanvas', 'glQrStatus', 'glQrLog', 'glQrManualBtn']) assert(body.includes('id="' + id + '"'), 'mất id ' + id);
for (const k of ['gl_verify_checkin_code', 'seenRecently', 'getUserMedia', 'jsQR', 'sfPrompt', 'onHit(st.id, st)']) assert(body.includes(k), 'mất logic ' + k);
assert(/onClose:function\(\)\{ stopCam\(\)/.test(body), 'camera phải tắt trong onClose (Esc, ✕, Đóng)');
assert(body.includes('<span data-no-i18n>'), 'tên học viên trong nhật ký bọc data-no-i18n');
assert(js.includes('window.gxGlPrintQrCards') && js.includes('gl_sign_checkin_code'), 'giữ hàm in thẻ QR');
assert(R('js/hop-thoai.js').includes("closest('#sfPrompt')"), 'hop-thoai bỏ qua phím từ sfPrompt');
assert(R('css/components.css').includes('.sf-qr__view'), 'thiếu CSS 6.3');
console.log('hop-thoai-qr: tất cả test đạt');
