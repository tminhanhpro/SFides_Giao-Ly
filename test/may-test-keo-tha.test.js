'use strict';
/* 7.8c2 — Kiểm tra máy: bài 4 Kéo-thả thẻ việc dùng bảng .dev__board / cột .dev__col / thẻ .dev__task, nút .sf-btn, thanh báo .sf-alert; viền cột gỡ đúng lúc; "Xóa kết quả" đưa thẻ về cột đầu; giữ id, data-*, hàm. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/may-test.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const drag = s.slice(s.indexOf('/* ---------- 4. kéo-thả'), s.indexOf('/* ---------- 5. Lưu PDF'));
assert(!/text-parish|bg-parish|border-parish|ring-|grid-cols|min-h-\[|cursor-grab|text-\[1[23]px\]|\bBTN\b|\bBLUE\b/.test(drag), 'bài 4 không còn lớp Tailwind cũ');
assert(/class="dev__board"/.test(drag) && /class="dev__col"/.test(drag) && /class="dev__col-title"/.test(drag) && /class="dev__task"/.test(drag) && /class="dev__lead"/.test(drag), 'bảng · cột · tiêu đề cột · thẻ thử · lời dẫn dùng lớp .dev__*');
assert(/data-open-board class="sf-btn sf-btn--secondary"/.test(drag) && /class="dev__acts"/.test(drag), 'nút Mở bảng công việc thật dùng .sf-btn');
assert(/noteMsg\('drag','success'/.test(drag) && /mark\('drag','ok','thả được sang cột Hoàn thành'\)/.test(drag), 'thả xong: thanh báo xanh; thả vào Hoàn thành thì chấm Đạt');
assert(/dev__col--over/.test(drag) && /col\.contains\(ev\.relatedTarget\)/.test(drag) && /'dragend'/.test(drag) && /clearOver\(\)/.test(drag) && /dev__task--drag/.test(drag), 'viền cột: kéo qua phần tử con không mất; thả / hủy kéo thì gỡ hết');
const reset = s.slice(s.indexOf("t.hasAttribute('data-reset')"), s.indexOf("var m = t.getAttribute('data-mark')"));
assert(/dragInit\(\)/.test(reset), 'Xóa kết quả: dựng lại bảng, thẻ về cột đầu');
for (const k of ['data-dcol', 'data-dcard="t1"', 'draggable="true"', 'data-open-board', 'chua_nhan', 'dang_lam', 'hoan_thanh', 'data-gl-section="sukien"', 'dragstart', 'dragover', 'dragleave', 'drop', 'dataTransfer']) assert(s.includes(k), 'giữ ' + k);
const tail = css.slice(css.indexOf('7.8c2 Kiểm tra máy'));
assert(/\.dev__col--over/.test(tail) && /\.dev__task--drag/.test(tail) && /max-width:560px/.test(tail) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(tail), 'CSS 7.8c2 chỉ dùng token, có bản hẹp');
for (const [k, v] of Object.entries({ 'Đã thả sang cột "Đang làm" (2 lần).': 'Dropped into column "In progress" (2 time(s)).', 'Thẻ thử — kéo tôi': 'Test card — drag me', 'Chưa nhận': 'Not accepted', 'Hoàn thành': 'Done', 'Mở bảng công việc thật (tab Sự Kiện)': 'Open the real task board (Events tab)' })) assert(I.translate(k) === v, k + ' → ' + I.translate(k));
console.log('OK may-test-keo-tha');
