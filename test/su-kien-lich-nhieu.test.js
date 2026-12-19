'use strict';
/* 7.2c — lịch Sự Kiện: ngày nhiều hoạt động gọn lại, nút "+N nữa". */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const sk = rd('src/renderer/js/giaoly/15-su-kien.js'), css = rd('src/renderer/css/components.css'), dic = rd('src/renderer/js/i18n-tu-dien.js');
const cal = sk.slice(sk.indexOf('function calendarHtml('), sk.indexOf('function wireListEvents('));
assert(/var CAL_MAX = 3/.test(sk) && /calOpen:\{\}/.test(sk), 'CAL_MAX = 3, STATE.calOpen');
assert(/evs\.length>CAL_MAX && !moRong\) \? evs\.slice\(0, CAL_MAX\) : evs/.test(cal), 'chỉ cắt khi nhiều hơn 3 và chưa mở');
assert(/class="sk-cal__more" data-sk-day="'\+dKey\+'" aria-expanded=/.test(cal) && /'Thu gọn':'\+'\+\(evs\.length-CAL_MAX\)\+' nữa'/.test(cal), 'nút +N nữa / Thu gọn có aria-expanded');
assert(!/sk-card[^"]*sk-cal__more/.test(cal), 'nút không phải .sk-card (không mở chi tiết nhầm)');
const w = sk.slice(sk.indexOf('function paintListBody('), sk.indexOf('/* [7.1b]'));
assert(/STATE\.calOpen\[k\] = !STATE\.calOpen\[k\]/.test(w), 'bấm đảo trạng thái mở của ngày');
assert(/STATE\.calOpen = \{\};/.test(sk), 'bật/tắt dạng lịch → thu gọn lại hết');
assert(/\.sk-cal__more\{/.test(css) && !/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('7.2c Sự Kiện'))), 'CSS .sk-cal__more dùng token');
assert(/'Thu gọn':'Show less'/.test(dic) && /\\\+\(\\d\+\) nữa/.test(dic), 'từ điển: Thu gọn + "+N nữa"');
console.log('OK su-kien-lich-nhieu');
