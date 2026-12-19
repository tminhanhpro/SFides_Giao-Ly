'use strict';
/* 4.8.5 — tên học viên hiển thị trong bảng Học viên, Điểm danh, Bảng điểm, Lên lớp được bọc data-no-i18n (tên trùng đúng một từ trong từ điển, vd. "Sáng", không bị dịch). Quét thật: tools/check-tu-dien-ten-trung.js */
const assert = require('assert'), fs = require('fs'), path = require('path');
const d = path.join(__dirname, '..', 'src', 'renderer', 'js', 'giaoly');
const dem = (f, re) => (fs.readFileSync(path.join(d, f), 'utf8').match(re) || []).length;
const NN = /<span data-no-i18n>'\+esc\(/g;
assert.strictEqual(dem('05-hoc-vien.js', NN), 2, 'bảng học viên + danh sách thành viên hộ');
assert.strictEqual(dem('07-diem-danh.js', NN), 2, 'bảng điểm danh + thẻ học viên');
assert.strictEqual(dem('09-bang-diem.js', NN), 1, 'bảng điểm');
assert.strictEqual(dem('12-len-lop.js', NN), 3, 'lên lớp: bảng, danh sách ghi mới, danh sách đã có');
const I = require('../tools/lib/quet-chu.js').dich();
assert.strictEqual(I.translate('(Không tên)') !== '(Không tên)', true, 'nhãn "(Không tên)" vẫn được dịch');
console.log('OK i18n-ten-trung');
