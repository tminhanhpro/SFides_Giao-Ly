'use strict';
/* 8.8.5 — Lớp Giáo Lý: bỏ menu "Thao tác"; 4 nút Tạo/Phân công/Sửa/Xóa lớp hiện thẳng, nằm ngang bên phải ô chọn lớp (từ 768px).
 * Giữ nguyên id + bộ xử lý các nút; ô chọn lớp thu còn 1/2; chữ tiêu đề + nhãn "Lớp Giáo Lý" to hơn. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const lop = rd('src/renderer/js/giaoly/03-lop.js'), css = rd('src/renderer/css/components.css');
['glBtnCreateClass', 'glBtnAssignGLV', 'glBtnDeleteClass'].forEach(i => assert(lop.includes('id="' + i + '"'), 'nút ' + i + ' vẫn được vẽ'));
assert(rd('src/renderer/js/giaoly/06-sua-lop.js').includes("b.id = 'glBtnEditClass'"), 'nút Sửa Lớp vẫn được chèn');
['onclick = openCreateClass', 'onclick = openDeleteClass', 'onclick = openAssignGLV'].forEach(h => assert(lop.includes(h), 'bộ xử lý còn: ' + h));
/* bỏ menu */
assert(!/glActionsMenu|sf-actmenu|bindActionsMenu|ACT_ITEMS/.test(lop), 'không còn menu "Thao tác" trong mã');
assert(!/sf-actmenu/.test(css), 'không còn CSS .sf-actmenu');
/* nút nằm trong hàng chọn lớp, ngay sau ô chọn */
const hang = lop.slice(lop.indexOf("bar.innerHTML = headHtml(false)"), lop.indexOf('glTabsLegacy'));
assert(hang.indexOf('id="glClassSelect"') > 0 && hang.indexOf('actionsHtml') > hang.indexOf('id="glClassSelect"'), 'nút nằm cùng hàng, bên phải ô chọn lớp');
assert(/id="glLegacyActions" class="sf-gl-actions"/.test(lop) && !/id="glLegacyActions" class="hidden"/.test(lop), 'vùng nút không còn bị ẩn');
assert(/headHtml\(true\)/.test(lop), 'chưa có lớp / lỗi tải: nút vẫn hiện để tạo lớp đầu tiên');
assert(/gxOpenGiaoLyActionSheet/.test(lop) && /glBtnActionsFab/.test(lop), 'nút "+" (action sheet) cho màn hẹp vẫn còn');
/* CSS */
assert(/\.sf-gl-pick\{[^}]*max-width:210px/.test(css), 'ô chọn lớp thu còn 1/2 (210px, trước là 420px)');
assert(/@media \(min-width:768px\)\{\s*\.sf-gl-actions\{ display:flex/.test(css) && /\.sf-gl-actions\{ display:none; \}/.test(css), 'nút chỉ hiện từ 768px');
const th = ['Create', 'Assign', 'Edit', 'Delete'].map(n => +(css.match(new RegExp('#glBtn' + n + (n === 'Assign' ? 'GLV' : 'Class') + '\\{ order:(\\d)'))||[])[1]);
assert.deepStrictEqual(th, [1, 2, 3, 4], 'thứ tự: Tạo, Phân công, Sửa, Xóa');
assert(/\.sf-gl-title\{ font-size:var\(--fs-lg\)/.test(css) && /\.sf-gl-label\{ font-size:var\(--fs-md\)/.test(css), 'tiêu đề + nhãn chữ to hơn');
assert(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('8.8.5 Hàng'), css.indexOf('5.5 Thanh lọc'))), 'CSS dùng token, không màu cứng');
console.log('OK thao-tac');
