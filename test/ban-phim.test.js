'use strict';
/* 8.3 — Bàn phím: khung có liên kết "Chuyển tới nội dung chính" (có bản English), phím Alt+1…9 mở mục menu (aria-keyshortcuts), viền focus chung bằng :where() (không đè viền của thành phần),
 * bộ kiểm trình duyệt tools/check-ban-phim.js có mặt. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const js = rd('src/renderer/js/khung.js'), css = rd('src/renderer/css/khung.css'), dict = rd('src/renderer/js/i18n-tu-dien.js');
assert(/sf-skip/.test(js) && /Chuyển tới nội dung chính/.test(js), 'khung.js tạo liên kết bỏ qua');
assert(/Alt\+/.test(js) && /aria-keyshortcuts/.test(js) && /Digit/.test(js), 'khung.js có phím tắt Alt+số + aria-keyshortcuts');
assert(/'Chuyển tới nội dung chính':'Skip to main content'/.test(dict), 'từ điển có bản English của liên kết bỏ qua');
assert(/\.sf-skip\{/.test(css) && /\.sf-skip:focus\{/.test(css), 'CSS liên kết bỏ qua: ẩn, hiện khi focus');
assert(/:where\(button, a\[href\], input, select, textarea, summary/.test(css), 'viền focus chung dùng :where (độ ưu tiên 0)');
assert(fs.existsSync(path.join(__dirname, '../tools/check-ban-phim.js')), 'có tools/check-ban-phim.js');
console.log('OK ban-phim');
