/* 1.4 — chế độ sáng/tối: mặc định theo máy, nút đổi (Shift = theo máy), nhớ lựa chọn, theo máy đổi chế độ, in luôn nền sáng, đã nối vào app. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const LocalDB = require('../src/renderer/js/localdb.js'), U = require('../src/renderer/js/ui-settings.js'), T = require('../src/renderer/js/theme.js');
let saved = null; const backend = { load: () => saved, save: s => { saved = s; } };
const mkDb = () => LocalDB.create({ schema: require('../schema.json'), backend });
/* đồ giả: <html>, MediaQueryList, window, nút */
const mkHtml = () => { const c = new Set(), a = {}; return { classList: { add: x => c.add(x), remove: x => c.delete(x), contains: x => c.has(x) }, setAttribute: (k, v) => a[k] = v, getAttribute: k => a[k] }; };
const mkMql = m => { const l = []; return { matches: m, addEventListener: (_, f) => l.push(f), set(v) { this.matches = v; l.forEach(f => f()); } }; };
const mkWin = () => { const l = {}; return { addEventListener: (n, f) => (l[n] = l[n] || []).push(f), fire: n => (l[n] || []).forEach(f => f()) }; };
const mkBtn = () => { const l = [], a = {}; return { isConnected: true, textContent: '', title: '', setAttribute: (k, v) => a[k] = v, getAttribute: k => a[k], addEventListener: (_, f) => l.push(f), click(e) { l.forEach(f => f(e || {})); } }; };

/* 1) mặc định = theo máy */
let db = mkDb(), ui = U.create(db), html = mkHtml(), mql = mkMql(false), win = mkWin();
let th = T.create(ui, { root: html, mql, win });
assert.strictEqual(ui.get().theme, 'system');
assert(!html.classList.contains('dark') && html.getAttribute('data-theme') === 'light', 'máy sáng → app sáng');
mql.set(true); assert(html.classList.contains('dark') && th.effective() === 'dark', 'máy chuyển tối → app tối theo ngay');
mql.set(false); assert(!html.classList.contains('dark'), 'máy chuyển lại sáng → app sáng');

/* 2) nút đổi: bấm = đổi sáng↔tối và nhớ vào dữ liệu app */
const btn = mkBtn(); th.bindButton(btn);
assert(btn.textContent === '☀️' && btn.getAttribute('data-theme-now') === 'light', 'đang sáng → nút chỉ có icon, không chữ (hiện chế độ đang dùng)');
btn.click(); assert.strictEqual(ui.get().theme, 'dark'); assert(html.classList.contains('dark')); assert(btn.textContent === '🌙', 'đang tối → nút đổi icon theo chế độ đang dùng'); assert.strictEqual(btn.getAttribute('data-theme-now'), 'dark');
mql.set(true); mql.set(false); assert(html.classList.contains('dark'), 'đã chọn tối thì không đổi theo máy');
btn.click(); assert.strictEqual(ui.get().theme, 'light'); assert(!html.classList.contains('dark'));
/* chọn tay "sáng" khi máy đang tối vẫn ra sáng; bấm nữa → tối */
mql.set(true); assert(!html.classList.contains('dark'), 'chọn sáng thì máy tối cũng không ép tối'); btn.click(); assert(html.classList.contains('dark'));
/* Shift+bấm → về theo máy */
btn.click({ shiftKey: true }); assert.strictEqual(ui.get().theme, 'system'); assert(html.classList.contains('dark'), 'máy đang tối → tối'); mql.set(false); assert(!html.classList.contains('dark'));

/* 3) khi nút bị gỡ khỏi trang, không còn bị cập nhật */
btn.isConnected = false; const before = btn.textContent; ui.set({ theme: 'dark' }); assert.strictEqual(btn.textContent, before, 'nút đã gỡ thì bỏ qua');

/* 4) nhớ qua lần mở sau (dữ liệu app), mở lại áp ngay không cần bấm */
db.flush(); db = mkDb(); ui = U.create(db); html = mkHtml();
th = T.create(ui, { root: html, mql: mkMql(false), win: mkWin() });
assert(html.classList.contains('dark'), 'mở lại app: vẫn tối như đã chọn');

/* 5) in / xuất PDF: luôn nền sáng, xong trả lại chế độ cũ */
win = mkWin(); html = mkHtml(); th = T.create(ui, { root: html, mql: mkMql(false), win });
assert(html.classList.contains('dark')); win.fire('beforeprint'); assert(!html.classList.contains('dark'), 'khi in: nền sáng'); win.fire('afterprint'); assert(html.classList.contains('dark'), 'in xong: trả lại tối');

/* 6) không có matchMedia (trình duyệt cũ) vẫn chạy, coi như sáng */
ui.set({ theme: 'system' }); html = mkHtml(); th = T.create(ui, { root: html, mql: null, win: null }); assert(!html.classList.contains('dark'));

/* 7) đã nối vào app, không dùng localStorage cho chế độ */
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8'), idx = rd('src/renderer/index.html');
assert(idx.includes('js/theme.js') && idx.indexOf('js/ui-settings.js') < idx.indexOf('js/theme.js') && idx.indexOf('js/theme.js') < idx.indexOf('js/app.js'), 'index.html nạp theme.js sau ui-settings.js, trước app.js');
assert(/SfidesTheme\.attach\(/.test(rd('src/renderer/js/app.js')), 'app.js phải áp chế độ lúc khởi động');
assert(/id="sfThemeBtn"/.test(rd('src/renderer/js/login-ui.js')) && /bindButton\(/.test(rd('src/renderer/js/login-ui.js')), 'thanh người dùng có nút đổi sáng/tối');
assert(/html\.dark\s*\{\s*color-scheme:\s*dark/.test(rd('src/renderer/css/app.css')), 'color-scheme theo chế độ');
assert(!/localStorage|sessionStorage/.test(rd('src/renderer/js/theme.js').replace(/\/\*[\s\S]*?\*\//g, '')), 'theme.js không dùng localStorage');
console.log('theme: tất cả test đạt');
