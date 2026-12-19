'use strict';
/* 7.2a — Sự Kiện: lịch tháng dùng token; giữ .sk-card + data-sk-id, .grid.grid-cols-7, tên data-no-i18n. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css');
const cal = sk.slice(sk.indexOf('function calendarHtml('), sk.indexOf('function wireListEvents('));
assert(/class="sk-cal"/.test(cal) && /class="sk-cal__title"/.test(cal) && /sk-cal__grid grid grid-cols-7/.test(cal), 'khung lịch + lưới 7 cột (giữ .grid.grid-cols-7)');
assert(/sk-cal__dow--we/.test(cal) && /sk-cal__day--we/.test(cal) && /sk-cal__day--today/.test(cal) && /aria-current="date"/.test(cal), 'cuối tuần + hôm nay (aria-current)');
assert(/class="sk-card sk-cal__ev"[^>]*data-sk-id="'\+r\.id\+'" tabindex="0" role="button" data-no-i18n/.test(cal), 'chip: .sk-card + data-sk-id + bàn phím + data-no-i18n');
assert(!/rounded-lg|bg-parish-surface|text-\[1\d+px\]|min-h-\[64px\]|border-parish-border|bg-'\+lm\.color/.test(cal), 'không còn class Tailwind cũ');
assert(/var\('\+lm\.accent\+'\)/.test(cal), 'chip lấy màu theo loại (accent)');
const c = css.slice(css.indexOf('7.2a Sự Kiện'));
for (const k of ['.sk-cal{', '.sk-cal__grid{', '.sk-cal__dow{', '.sk-cal__day{', '.sk-cal__day--today{', '.sk-cal__num{', '.sk-cal__ev{']) assert(c.includes(k), 'CSS có ' + k);
assert(!/#[0-9a-fA-F]{3,6}\b/.test(c), 'CSS 7.2a dùng token, không màu cứng');
assert(!/border-left/.test(c.slice(c.indexOf('.sk-cal__ev{'), c.indexOf('.sk-cal__ev:hover'))), 'chip dùng bóng trong, không border-left (phân biệt thẻ danh sách)');
console.log('OK su-kien-lich');
