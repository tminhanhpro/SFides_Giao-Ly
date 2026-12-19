'use strict';
/* 7.8a — Kiểm tra máy: khung hộp #sfDevTest dùng SfidesModal (--lg), thẻ bài .sf-card + huy hiệu .sf-badge theo kết quả, chân hộp cố định; đóng thì tắt camera; giữ id, data-*, hàm. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/may-test.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const op = s.slice(s.indexOf('function close()'), s.indexOf('window.SfidesDeviceTest ='));
assert(/root\.id = 'sfDevTest'/.test(op) && /sf-modal__box sf-modal--lg/.test(op) && /'role','dialog'/.test(op) && /aria-modal/.test(op) && /aria-labelledby/.test(op), 'hộp #sfDevTest: .sf-modal__box --lg, role dialog, aria-modal, aria-labelledby');
assert(/SfidesModal\.open\(root, \{ focus:'\.sf-modal__body'/.test(op) && /sf-modal__header/.test(op) && /sf-modal__body/.test(op) && /sf-modal__footer/.test(op), 'mở bằng SfidesModal; đầu · thân · chân');
assert(/function close\(\)\{ stopCam\(\)/.test(op) && /stopCam\(\); root = null/.test(op), 'đóng bằng cách nào cũng tắt camera');
assert(!/fixed inset-0|z-\[9600\]|shadow-2xl|bg-parish-surface p-5/.test(op), 'không còn lớp phủ Tailwind cũ');
const sec = s.slice(s.indexOf('function sec('), s.indexOf('/* ---------- 1. camera'));
assert(/sf-card sf-card--flat dev__card/.test(sec) && /sf-card__header/.test(sec) && /sf-card__footer dev__mark/.test(sec) && /role="status" aria-live="polite"/.test(sec), 'thẻ bài .sf-card, ghi chú role=status');
assert(/sf-btn sf-btn--secondary sf-btn--sm/.test(sec) && /data-mark="'\+t\.id\+':ok"/.test(sec) && /:fail"/.test(sec) && /:skip"/.test(sec), 'nút Đạt / Lỗi / Bỏ qua dùng nút chung, giữ data-mark');
assert(/ok:'success', fail:'danger', skip:'warning'/.test(s) && /'sf-badge sf-badge--'/.test(s) && /dev__card--'/.test(s), 'huy hiệu: Đạt success · Lỗi danger · Bỏ qua warning · Chưa thử neutral');
for (const k of ['data-sec', 'data-badge', 'data-body', 'data-note', 'data-close', 'data-copy', 'data-reset', 'open:open, close:close, report:report']) assert(s.includes(k), 'giữ ' + k);
assert(/7\.8a/.test(css) && /\.dev__card--fail/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.8a Kiểm tra máy'))), 'CSS 7.8a chỉ dùng token');
for (const [k, v] of Object.entries({ 'Kiểm tra máy': 'Device Check', 'Chưa thử': 'Not tried', 'Sao chép báo cáo': 'Copy report', 'Xóa kết quả': 'Clear results' })) assert(I.translate(k) === v, k + ' → ' + I.translate(k));
console.log('OK may-test-khung');
