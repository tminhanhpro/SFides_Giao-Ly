'use strict';
/* 7.8c1 — Kiểm tra máy: bài 3 In giấy A4 dùng nút .sf-btn và thanh báo .sf-alert; thiếu hàm in / lỗi mở bản xem trước / thiếu QR đều báo bằng thanh báo; giữ id, data-*, hàm. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/may-test.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const prn = s.slice(s.indexOf('/* ---------- 3. in giấy'), s.indexOf('/* ---------- 4. kéo-thả')), op = s.slice(s.indexOf('function open()'), s.indexOf('window.SfidesDeviceTest ='));
const body = op.slice(op.indexOf("data-body=\"print\""), op.indexOf("data-body=\"pdf\""));
assert(!/text-parish|bg-parish|text-\[13px\]|px-3 py-2|BLUE|BTN/.test(prn + body), 'bài 3 không còn lớp Tailwind cũ');
assert(/data-print="0" class="sf-btn sf-btn--primary">In thử A4 dọc/.test(body) && /data-print="1" class="sf-btn sf-btn--secondary">In thử A4 ngang/.test(body) && /class="dev__acts"/.test(body), 'nút In thử dọc (chính) · ngang (phụ) dùng .sf-btn trong .dev__acts');
assert(/noteMsg\('print','error','Thiếu hàm in \(openPrintView\)\.'\)/.test(prn) && /try\{\s*window\.openPrintView/.test(prn) && /Không mở được bản xem trước: /.test(prn), 'thiếu hàm in / lỗi mở bản xem trước: thanh báo đỏ');
assert(/alertHtml\('info'/.test(prn) && /alertHtml\('warning', esc\('Thiếu thư viện tạo QR\.'\)\)/.test(prn), 'đã mở: thanh info; thiếu QR: thanh warning');
for (const k of ['data-print', 'printBody', 'printTest', 'openPrintView', 'sfPrintQr', 'data-no-i18n', 'A4 landscape', 'SFIDES-IN-THU']) assert(s.includes(k), 'giữ ' + k);
const tail = css.slice(css.indexOf('7.8c1 Kiểm tra máy'));
assert(/\.dev__note \.sf-alert \+ \.sf-alert/.test(tail) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(tail), 'CSS 7.8c1 chỉ dùng token');
for (const [k, v] of Object.entries({ 'Thiếu hàm in (openPrintView).': 'The print function (openPrintView) is missing.', 'Không mở được bản xem trước: lỗi giả': 'Could not open the print preview: lỗi giả', 'Thiếu thư viện tạo QR.': 'The QR generating library is missing.', 'In thử A4 dọc': 'Print A4 portrait test' })) assert(I.translate(k) === v, k + ' → ' + I.translate(k));
console.log('OK may-test-in-giay');
