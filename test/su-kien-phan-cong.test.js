'use strict';
/* 7.3e1 — Sự Kiện › tab Phân Công: bảng kanban dùng .sf-btn/.sf-card/.sf-badge/.sf-state; giữ id, class, data-*, logic kéo-thả theo bảng cột. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const r = sk.slice(sk.indexOf('async function renderKanbanTab('), sk.indexOf('function canDragTask('));
const c1 = sk.slice(sk.indexOf('function taskCardHtml('), sk.indexOf('function openTaskModal('));
assert(r.includes('skTaskAdd') && /sf-btn sf-btn--primary/.test(r) && /isSkManager\(\)/.test(r), 'giữ #skTaskAdd, chỉ quản lý thấy');
assert(/sk-kb-col/.test(r) && /data-col="'\+col\.key/.test(r) && /sf-badge--neutral/.test(r) && /sf-state--compact/.test(r), 'cột giữ .sk-kb-col[data-col], sĩ số là sf-badge, cột trống là sf-state');
assert(/sk-task-card/.test(c1) && /data-task=/.test(c1) && /sf-card--interactive/.test(c1) && /tabindex="0"/.test(c1) && /role="button"/.test(c1) && /draggable=/.test(c1) && /canDragTask\(t\)/.test(c1), 'thẻ việc: giữ class/data-task/draggable, focus được');
assert(/data-no-i18n/.test(c1) && /sf-badge--'\+\(PRI_BADGE/.test(c1), 'tên việc không dịch, huy hiệu ưu tiên');
assert(!/bg-parish-|text-\[1[0-9]px\]|ring-parish|cursor-pointer rounded border/.test(r + c1), 'không còn Tailwind cũ ở bảng');
const w = sk.slice(sk.indexOf('function wireKanbanEvents('), sk.indexOf('function openTaskModal('));
assert(/is-drop/.test(w) && !/ring-parish/.test(w) && /KANBAN_COL_STATUS\[colKey\]/.test(w) && /ev\.key==='Enter'/.test(w), 'kéo-thả giữ bảng cột, thêm Enter/Space mở thẻ');
assert(dic.includes("'Chưa có việc':'No tasks yet'"), 'từ điển có chữ mới');
const c = css.slice(css.indexOf('7.3e1 Sự Kiện'));
assert(c.includes('.sk-kb{') && !/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3e1 dùng token');
console.log('OK su-kien-phan-cong');
