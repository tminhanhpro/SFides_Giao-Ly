'use strict';
/* 7.7c — Đồng bộ › thư mục chung: khối .sync__dir, nút chung, trạng thái role=status + khóa khi đang chạy, hai khung riêng trong [data-more]; giữ [data-path|pick|now|status|rev], folderSection, câu chữ cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const f = rd('src/renderer/js/sync-folder-ui.js'), imp = rd('src/renderer/js/sync-import-ui.js'), css = rd('src/renderer/css/components.css');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
assert(/class="sync__dir"/.test(f) && /class="sync__dirtitle"/.test(f) && /class="sync__hint"/.test(f) && /class="sync__path"/.test(f), 'khối .sync__dir: tiêu đề, lời nhắc, ô đường dẫn');
assert(/data-pick class="sf-btn sf-btn--secondary"/.test(f) && /data-now class="sf-btn sf-btn--primary"/.test(f) && /role="status" aria-live="polite"/.test(f), 'nút chung; trạng thái role=status');
for (const k of ['data-path', 'data-pick', 'data-now', 'data-status', 'data-rev', 'window.SfidesSyncUI.folderSection = section', 'async function syncNow(']) assert(f.includes(k), 'giữ ' + k);
assert(/aria-busy/.test(f) && /lock\(true\)/.test(f) && /lock\(false\)/.test(f) && /if\(busy\) return/.test(f), 'khóa nút (cả Chọn thư mục) khi đang đồng bộ');
assert(!/parish-border|text-\[13px\]|bg-parish-blue|text-muted-foreground|var BTN|<hr/.test(f), 'không còn lớp Tailwind cũ');
assert(/<b data-no-i18n>'\+esc\(d\)/.test(f), 'đường dẫn thư mục vẫn là dữ liệu không dịch');
assert(/host\.innerHTML = '';/.test(imp.slice(imp.indexOf('SfidesSyncUI.extend'))) && /mount\(imp, box\)/.test(imp) && /folderSection\(d\)/.test(imp), 'Nhập gói và Thư mục chung ở hai khung riêng (Hủy không làm mất khung thư mục)');
assert(/7\.7c/.test(css) && /\.sync__dir/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.7c Đồng bộ'))), 'CSS 7.7c chỉ dùng token');
for (const [k, v] of Object.entries({ 'Đồng bộ qua thư mục chung': 'Sync through a shared folder', 'Chọn thư mục…': 'Choose folder…', 'Đồng bộ ngay': 'Sync now', 'Chưa chọn thư mục.': 'No folder chosen yet.', 'Đang đọc thư mục…': 'Reading the folder…' })) assert(I.translate(k) === v, k + ' → ' + I.translate(k));
console.log('OK dong-bo-thu-muc');
