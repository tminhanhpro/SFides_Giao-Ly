'use strict';
/* 8.1 — Co giãn theo cửa sổ: cửa sổ Electron nhỏ nhất 900 × 480, khung app có min-width 900 px, vùng nội dung cuộn trong .sf-main (không cuộn cả trang),
 * hộp thoại có thân cuộn + chân cố định, thanh đầu trang cắt tên dài bằng …; bộ kiểm trình duyệt tools/check-co-gian.js có mặt. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const main = rd('src/main/main.js'), kh = rd('src/renderer/css/khung.css'), cp = rd('src/renderer/css/components.css');
assert(/minWidth: 900, minHeight: 480/.test(main), 'cửa sổ Electron: minWidth 900, minHeight 480 (8.2: hạ từ 600 để vừa laptop 1366×768 phóng 150%)');
assert(/\.sf-shell\{[^}]*height:100vh; min-width:900px/.test(kh.replace(/\n\s*/g, ' ')), 'khung .sf-shell: cao 100vh, min-width 900px');
assert(/\.sf-main\{[^}]*min-width:0; min-height:0; overflow:auto/.test(kh), 'vùng nội dung .sf-main cuộn riêng, min-width 0');
assert(/\.sf-top__title\{[^}]*white-space:nowrap; overflow:hidden; text-overflow:ellipsis/.test(kh), 'tên giáo xứ ở đầu trang bị cắt bằng …');
assert(/\.sf-modal__body\{[^}]*overflow/.test(cp) && /\.sf-modal__footer\{/.test(cp), 'hộp thoại: thân cuộn, chân riêng');
assert(fs.existsSync(path.join(__dirname, '../tools/check-co-gian.js')), 'có tools/check-co-gian.js');
console.log('OK co-gian');
