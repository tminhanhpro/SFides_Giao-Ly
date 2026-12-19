'use strict';
/* 7.7b1 — Đồng bộ › Nhập gói: khối .sync__imp, nút chung, ô chọn tệp ẩn, trạng thái đang đọc .sf-state--loading; giữ [data-imp], [data-file], [data-more], review/extend, câu chữ cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/sync-import-ui.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const mount = s.slice(s.indexOf('function mount('), s.indexOf('/* Dùng chung cho đồng bộ thư mục'));
assert(/class="sync__imp"/.test(mount) && /class="sync__hint"/.test(mount), 'khối .sync__imp + lời nhắc .sync__hint');
assert(/data-imp class="sf-btn sf-btn--secondary"/.test(mount) && /data-file accept="\.sfides" hidden/.test(mount), 'nút chung + ô chọn tệp ẩn (.sfides)');
assert(!/parish-border|text-\[13px\]|class="hidden"/.test(mount), 'không còn lớp Tailwind cũ ở phần Nhập gói');
assert(/inp\.value = ''/.test(mount), 'xóa value để chọn lại đúng tệp cũ vẫn nhận');
const pk = s.slice(s.indexOf('function loading('), s.indexOf('function mount('));
assert(/sf-state sf-state--loading sf-state--compact/.test(pk) && /role="status"/.test(pk) && /sf-spinner/.test(pk) && /loading\('Đang đọc gói…'\)/.test(pk), 'đang đọc gói: .sf-state--loading, role status, vòng quay');
assert(/Đây là gói do chính máy này xuất ra\./.test(pk) && /toast\(e\.message,'error'\)/.test(pk) && /mount\(host, box\)/.test(pk), 'giữ lỗi gói của chính máy này, toast lỗi, dựng lại phần nhập');
for (const k of ['SfidesSyncUI.review', 'SfidesSyncUI.extend', 'folderSection']) assert(s.includes(k), 'giữ ' + k);
assert(/7\.7b1/.test(css) && /\.sync__imp/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.7b1 Đồng bộ'))), 'CSS 7.7b1 chỉ dùng token');
for (const [k, v] of Object.entries({ 'Nhập gói…': 'Import package…', 'Đang đọc gói…': 'Reading the package…', 'Đây là gói do chính máy này xuất ra.': 'This package was exported by this device.' })) assert(I.translate(k) === v, k);
console.log('OK dong-bo-nhap');
