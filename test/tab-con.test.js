'use strict';
/* 5.3 — 6 thẻ cũ thành tab con: chỉ bật/tắt hiển thị, không dùng class "hidden" của module quyền, giữ id thẻ. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const lop = rd('src/renderer/js/giaoly/03-lop.js'), view = rd('src/renderer/views/giaoly.html'), css = rd('src/renderer/css/components.css'), idx = rd('src/renderer/index.html');
assert(/id="glSubTabs" class="sf-tabs" role="tablist"/.test(view) && /id="glSubTabs"/.test(idx), 'có #glSubTabs trong view và index.html');
assert(view.indexOf('id="glStats"') < view.indexOf('id="glSubTabs"') && view.indexOf('id="glSubTabs"') < view.indexOf('id="glAttendanceArea"'), 'thanh tab nằm giữa ô thống kê và các thẻ');
['glAttendanceArea', 'glLessonCard', 'glStudentCard', 'glGradeCard', 'glExamCard', 'glScheduleCard'].forEach(i => { assert(view.includes('id="' + i + '"'), 'thẻ ' + i + ' còn nguyên id'); assert(lop.includes("'" + i + "'"), 'tab trỏ tới ' + i); });
const mod = lop.slice(lop.indexOf('[5.3] 6 THẺ CŨ'), lop.indexOf('Modal host'));
assert(mod.length > 800, 'có khối tab con');
assert(!/classList\.(add|remove)\('hidden'\)/.test(mod) && /sf-subtab-off/.test(mod), 'chỉ dùng sf-subtab-off, không đụng class "hidden" của module quyền');
assert(!/innerHTML\s*=\s*''/.test(mod.replace(/bar\.innerHTML = SUBTABS/, '')) , 'không xóa nội dung thẻ');
assert(/role="tab"/.test(mod) && /aria-selected/.test(mod) && /ArrowRight/.test(mod) && /Home/.test(mod), 'có role tab, aria-selected và phím mũi tên');
assert(/MutationObserver/.test(mod) && /attributeFilter:\['class'\]/.test(mod), 'theo dõi class "hidden" (quyền) của từng thẻ');
assert(/window\.glOpenSubtab = /.test(mod), 'có window.glOpenSubtab');
assert(/\.sf-tabs\{/.test(css) && /\.sf-tab\{/.test(css) && /\.sf-subtab-off\{ display:none !important; \}/.test(css), 'có CSS sf-tabs / sf-tab / sf-subtab-off');
assert(!/#[0-9a-fA-F]{3,6}\b/.test(css.slice(css.indexOf('5.3 Tab con'))), 'CSS tab con dùng token, không màu cứng');
console.log('OK tab-con');
