'use strict';
/* 7.7b2 — Đồng bộ › bản xem trước thay đổi: thẻ nhóm + huy hiệu, thẻ xung đột (bảng + radio chung), cảnh báo .sf-alert, nút chung dính đáy, khóa khi áp dụng; giữ data-go/data-cancel/name=cf/NAMES/review. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/sync-import-ui.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const r = s.slice(s.indexOf('function group('), s.indexOf('[7.7b1]'));
assert(/sf-card sf-card--flat sync__card/.test(r) && /sf-card__header/.test(r) && /sf-badge sf-badge--/.test(r), 'nhóm là thẻ .sf-card có huy hiệu số lượng');
assert(/'Thêm mới', P\.add, 'success'/.test(r) && /P\.update, 'info'/.test(r) && /P\.del, 'danger'/.test(r) && /P\.blocked, 'danger'/.test(r), 'màu huy hiệu: thêm = success, cập nhật = info, xóa / bỏ qua = danger');
assert(/sf-table sf-table--compact/.test(r) && /sf-check__input" name="cf'\+i\+'" value="local"/.test(r) && /value="remote"/.test(r) && /role="radiogroup"/.test(r), 'xung đột: bảng chung + radio chung (name=cf{i}, local / remote)');
assert(/sf-alert sf-alert--'/.test(r) && /tbao\('info'/.test(r) && /tbao\('error'/.test(r) && /tbao\('warning'/.test(r), 'cảnh báo dùng .sf-alert');
assert(/data-go class="sf-btn sf-btn--primary"/.test(r) && /data-cancel class="sf-btn sf-btn--secondary"/.test(r) && /aria-busy/.test(r) && /busy\(true\)/.test(r) && /busy\(false\)/.test(r), 'nút chung; khóa khi áp dụng, bật lại khi lỗi');
assert(!/parish-border|text-\[1[23]px\]|text-green-700|text-red-700|text-amber-700|border-amber-500|text-parish-blue|text-muted-foreground|var BTN/.test(r), 'không còn lớp Tailwind cũ');
assert(/data-no-i18n>'\s*\+\s*esc\(c\.label/.test(r) && /data-no-i18n>' \+ items\.slice/.test(r) && /var NAMES =/.test(s), 'giữ vùng dữ liệu không dịch');
for (const k of ['SFIDES.backup()', 'SfidesSync.apply(', 'Không nhập được: ', 'Không sao lưu được trước khi nhập: ']) assert(r.includes(k), 'giữ ' + k);
assert(/7\.7b2/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.7b2 Đồng bộ'))), 'CSS 7.7b2 chỉ dùng token');
console.log('OK dong-bo-xem-truoc');
