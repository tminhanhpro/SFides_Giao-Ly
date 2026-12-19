'use strict';
/* 7.2b — lịch Sự Kiện: chuyển tháng (STATE.calOffset), nút trước/sau/hôm nay. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const cal = sk.slice(sk.indexOf('function calendarHtml('), sk.indexOf('function wireListEvents('));
assert(/calOffset:0/.test(sk), 'STATE.calOffset mặc định 0');
assert(/new Date\(now\.getFullYear\(\), now\.getMonth\(\)\+off, 1\)/.test(cal), 'tháng đang xem = tháng hiện tại + offset (qua năm tự đúng)');
assert(/homNay = off===0 \? now\.getDate\(\) : 0/.test(cal), 'chỉ tô "hôm nay" khi đang ở tháng hiện tại');
for (const id of ['skCalPrev', 'skCalNext', 'skCalToday']) assert(cal.includes('id="' + id + '"'), 'có nút #' + id);
assert(/aria-label="Tháng trước"/.test(cal) && /aria-label="Tháng sau"/.test(cal) && /aria-live="polite"/.test(cal), 'nút có aria-label; tiêu đề aria-live');
assert(/off===0\?' disabled'/.test(cal), '"Hôm nay" tắt khi đang ở tháng hiện tại');
const pb = sk.slice(sk.indexOf('function paintListBody('), sk.indexOf('function cardHtml(') > 0 ? sk.indexOf('/* [7.1b]') : undefined);
assert(/STATE\.calOffset = \(STATE\.calOffset\|\|0\) - 1/.test(pb) && /\+ 1/.test(pb) && /STATE\.calOffset = 0/.test(pb), 'xử lý trước/sau/hôm nay');
assert(/cal\.onclick = function\(\)\{ STATE\.calOffset = 0; (STATE\.calOpen = \{\}; )?STATE\.calendar = !STATE\.calendar; paintList\(\);/.test(sk), 'bật/tắt dạng lịch → về tháng hiện tại');
assert(/\.sk-cal__head\{/.test(css) && /\.sk-cal__nav\{/.test(css), 'CSS thanh chuyển tháng');
assert(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('7.2b Sự Kiện'))), 'CSS 7.2b dùng token');
for (const k of ['Tháng trước', 'Tháng sau', 'Hôm nay']) assert(dic.includes("'" + k + "':"), 'từ điển có "' + k + '"');
console.log('OK su-kien-lich-thang');
