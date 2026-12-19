'use strict';
/* 5.1 — thanh chọn lớp thả xuống: mã giữ nút [data-gl-tab] cũ (ẩn) và ô chọn mới gọi .click() lên chúng. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const src = fs.readFileSync(path.join(__dirname, '..', 'src/renderer/js/giaoly/03-lop.js'), 'utf8');
assert(/id="glClassSelect"/.test(src) && /class="sf-select"/.test(src), 'có ô chọn lớp dùng thành phần sf-select');
assert(/id="glTabsLegacy" class="hidden" hidden data-no-i18n/.test(src), 'nút cũ nằm trong vùng ẩn');
assert(/data-gl-tab="'\+esc\(r\.id\)\+'"/.test(src), 'nút [data-gl-tab] cũ vẫn được vẽ');
assert(/sel\.onchange[\s\S]{0,200}btn\.click\(\)/.test(src), 'ô chọn gọi .click() lên nút cũ');
assert(/<option value="'\+esc\(r\.id\)\+'"[^;]*data-no-i18n/.test(src), 'tên lớp (dữ liệu) không bị dịch');
assert(!/overflow-x-auto pb-1">'\+tabs/.test(src), 'thanh nút cuộn ngang cũ đã bỏ');
console.log('OK chon-lop');
