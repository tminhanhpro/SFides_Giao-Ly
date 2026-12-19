'use strict';
/* 7.3c — Sự Kiện › tab Chương Trình: sf-card + dòng thời gian .sk-ag, nút biểu tượng có aria-label; giữ id/class cũ; chống bấm dồn khi dời mục. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const ag = sk.slice(sk.indexOf('async function renderAgendaTab('), sk.indexOf('function openAgendaItemModal('));
assert(/id=\\"skAgendaAdd\\" class=\\"sf-btn sf-btn--primary sf-btn--sm\\"/.test(ag), 'giữ #skAgendaAdd dùng sf-btn');
for (const k of ['skAgUp', 'skAgDown', 'skAgEdit', 'skAgDel']) assert(ag.includes("'" + k + "'") && ag.includes('.' + k), 'giữ class .' + k);
assert(/data-i=\\"IDX\\"/.test(ag) && /aria-label=\\"'\+lab\+'\\"/.test(ag), 'giữ data-i + aria-label');
assert(/sf-card sk-agc/.test(ag) && /sf-state sf-state--compact/.test(ag) && /<ol class=\\"sk-ag\\">/.test(ag), 'thẻ, trạng thái rỗng, danh sách có thứ tự');
assert(/data-no-i18n class=\\"sk-ag__text\\"/.test(ag), 'nội dung mục data-no-i18n');
assert(!/text-\[1[0-9]px\]|bg-parish-|rounded-lg bg-|text-white|border-parish/.test(ag), 'không còn class Tailwind cũ');
for (const s of ['Chuyển mục lên', 'Chuyển mục xuống', 'Sửa mục', 'Xoá mục']) assert(dic.includes("'" + s + "':'"), 'từ điển có ' + s);
const mv = sk.slice(sk.indexOf('async function moveAgendaItem('), sk.indexOf('/* ---------- TAB 3'));
assert(/AG_MOVING/.test(mv) && /r1\.error/.test(mv) && /focus\(\)/.test(mv), 'dời mục: chặn bấm dồn, báo lỗi, giữ tiêu điểm');
const c = css.slice(css.indexOf('7.3c Sự Kiện'));
for (const k of ['.sk-ag{', '.sk-ag__row{', '.sk-ag__time{', '.sk-ag__acts{']) assert(c.includes(k), 'CSS có ' + k);
assert(!/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.3c dùng token');
console.log('OK su-kien-chuong-trinh');
