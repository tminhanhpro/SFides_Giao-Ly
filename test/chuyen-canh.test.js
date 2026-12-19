'use strict';
/* 8.5 — Chuyển cảnh nhẹ: keyframes sf-view-in chỉ dùng opacity + transform; áp cho vùng nội dung (.sf-view-in, khung.js gắn lại mỗi lần chọn mục) và 6 thẻ tab con;
 * có lưới an toàn prefers-reduced-motion và html.sf-lite (máy yếu); khung.js tự bật sf-lite; không còn transition bố cục lưới ở .sf-shell; tools/check-chuyen-canh.js có mặt. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const css = rd('src/renderer/css/khung.css'), js = rd('src/renderer/js/khung.js');
const kf = /@keyframes sf-view-in\{([^]*?)\}\s*\.sf-view-in/.exec(css); assert(kf, 'có @keyframes sf-view-in');
assert(!/(width|height|top|left|margin|padding)\s*:/.test(kf[1]), 'sf-view-in không động tới thuộc tính bố cục');
for (const id of ['glAttendanceArea', 'glLessonCard', 'glStudentCard', 'glGradeCard', 'glExamCard', 'glScheduleCard']) assert(css.includes('#' + id + ':not(.sf-subtab-off)'), 'tab con ' + id + ' có hiệu ứng');
assert(/@media \(prefers-reduced-motion:reduce\)\{\s*\*, \*::before, \*::after\{ animation-duration:\.01ms !important/.test(css), 'lưới an toàn giảm chuyển động');
assert(/html\.sf-lite \*/.test(css) && /sf-lite/.test(js) && /hardwareConcurrency/.test(js) && /deviceMemory/.test(js), 'chế độ máy yếu sf-lite');
assert(/sf-view-in/.test(js), 'khung.js gắn lại hiệu ứng khi chọn mục');
assert(!/\.sf-shell\{[^}]*transition/.test(css.replace(/\n\s*/g, ' ')), '.sf-shell không còn transition grid-template-columns (bố cục lại mỗi khung hình)');
assert(fs.existsSync(path.join(__dirname, '../tools/check-chuyen-canh.js')), 'có tools/check-chuyen-canh.js');
console.log('OK chuyen-canh');
