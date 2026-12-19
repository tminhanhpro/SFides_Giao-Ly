/* 6.2 — hộp thoại Nhập Excel dùng .sf-modal + SfidesModal, huy hiệu, bảng xem trước đầu cố định; giữ móc cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const js = fs.readFileSync(path.join(__dirname, '../src/renderer/js/hocvien-excel.js'), 'utf8');
const body = js.slice(js.indexOf('function open()'), js.indexOf('function mount()'));
for (const c of ['sf-modal__box sf-modal--lg', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-btn--primary', 'sf-btn--secondary', 'sf-table--sticky', 'sf-table--striped', 'sf-badge--success', 'sf-badge--warning', 'sf-check__input', 'sf-field__error', 'SfidesModal.open'])
  assert(body.includes(c), 'thiếu ' + c);
assert(!/fixed inset-0|bg-parish|border-parish/.test(body), 'không còn class Tailwind cũ trong hộp');
for (const h of ['data-t', 'data-x', 'data-ok', 'data-out', 'data-dup', 'type="file"', 'accept=".xlsx,.xls,.csv"']) assert(body.includes(h), 'thiếu móc cũ ' + h);
assert(js.includes('data-xlsx'), 'giữ nút data-xlsx');
assert(body.includes('<span data-no-i18n>'), 'tên học viên trong bảng bọc data-no-i18n');
assert(fs.readFileSync(path.join(__dirname, '../src/renderer/js/i18n-tu-dien.js'), 'utf8').includes("'Chưa chọn file.'"), 'từ điển thiếu câu mới');
console.log('hop-thoai-xlsx: tất cả test đạt');
