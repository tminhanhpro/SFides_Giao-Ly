/* 3.1 — khung app: CSS + JS + trang mẫu + ảnh gốc; khung CHƯA gắn vào app thật (đó là việc của 3.2). */
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const css = rd('src/renderer/css/khung.css').replace(/\/\*[\s\S]*?\*\//g, ''), mau = rd('docs/ux/mau-khung.html');
const Shell = require('../src/renderer/js/khung.js');

/* 1. menu: 7 mục đúng thứ tự plan_UX, mỗi mục có biểu tượng + nhãn + nhóm hợp lệ, khóa không trùng */
assert.deepStrictEqual(Shell.ITEMS.map(i => i.key), ['lop', 'sukien', 'dangky', 'soho', 'dongbo', 'taikhoan', 'maytest', 'baoloi']);
assert.deepStrictEqual(Shell.ITEMS.map(i => i.label), ['Lớp Giáo Lý', 'Sự Kiện', 'Đăng Ký', 'Sổ Hộ', 'Đồng bộ', 'Tài khoản', 'Kiểm tra máy', 'Gởi báo lỗi']);
const gk = Shell.GROUPS.map(g => g.key);
for (const i of Shell.ITEMS) { assert(i.icon && /^[a-z-]+$/.test(i.icon), 'biểu tượng ' + i.key); assert(gk.includes(i.group), 'nhóm ' + i.key); }
assert.strictEqual(new Set(Shell.ITEMS.map(i => i.key)).size, Shell.ITEMS.length);
/* biểu tượng có thật trong lucide đóng gói sẵn */
const lu = rd('src/renderer/vendor/lucide.js');
for (const i of Shell.ITEMS.concat([{ icon: 'panel-left' }])) { const P = i.icon.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(''); assert(lu.includes(P), 'lucide thiếu ' + i.icon); }
assert.strictEqual(Shell.initials('Nguyễn Văn An'), 'NA'); assert.strictEqual(Shell.initials('Lan'), 'LA'); assert.strictEqual(Shell.initials(''), '?');

/* 2. CSS chỉ dùng token (không màu cứng), có chế độ thu gọn, trạng thái hiện tại, focus, in */
assert(!/#[0-9a-fA-F]{3,8}\b/.test(css), 'khung.css không được có màu cứng');
for (const s of ['.sf-shell', '.sf-shell--rail', '.sf-side', '.sf-nav__item[aria-current="page"]', '.sf-nav__item:focus-visible', '.sf-top', '.sf-main', '.sf-content', '@media print', 'prefers-reduced-motion']) assert(css.includes(s), 'khung.css thiếu ' + s);
assert(/min-width:900px/.test(css), 'khung tối thiểu 900 px');
for (const v of ['--sidebar-w', '--topbar-h', '--content-max', '--focus-ring', '--primary-soft']) assert(css.includes('var(' + v + ')') || rd('src/renderer/css/tokens.css').includes(v + ':'), 'token ' + v);

/* 2b. 3.3: menu người dùng + chỗ đặt ngôn ngữ */
assert.deepStrictEqual(Shell.USER_MENU.map(i => i.key), ['password', 'logout']);
for (const s of ['.sf-menu', '.sf-menu__item', '.sf-top__user', '.sf-top__userwrap']) assert(css.includes(s), 'khung.css thiếu ' + s);
for (const i of Shell.USER_MENU) { const P = i.icon.split('-').map(s => s[0].toUpperCase() + s.slice(1)).join(''); assert(lu.includes(P), 'lucide thiếu ' + i.icon); }
assert(lu.includes('ChevronDown'));
/* 3. JS: chữ hiển thị chỉ nằm ở ITEMS/GROUPS (để bước 4 dịch); không đụng nút/hàm cũ, không localStorage */
const js = rd('src/renderer/js/khung.js').replace(/\/\*[\s\S]*?\*\//g, '');
for (const bad of ['localStorage', 'sfLogout', 'sfSyncBtn', 'sfAccBtn', 'sfDevBtn', 'data-gl-section', '.click(']) assert(!js.includes(bad), 'khung.js (3.1) chưa được nối nút cũ: ' + bad);
assert(!/window\.[A-Za-z_$]+\s*=(?!=)/.test(js), 'không gán window.* (id/hàm cũ giữ nguyên)');

/* 4. trang mẫu + ảnh gốc + công cụ */
assert(mau.includes('khung.css') && mau.includes('khung.js') && /tinh/.test(mau) && /rail/.test(mau));
for (const n of ['sang', 'toi', 'sang-rail', 'toi-sukien', 'sang-menu', 'toi-menu']) assert(fs.existsSync(path.join(root, 'docs/ux/anh-khung', n + '.png')), 'thiếu ảnh gốc ' + n);
for (const t of ['tools/chup-khung.js', 'tools/check-khung.js']) assert(fs.existsSync(path.join(root, t)), 'thiếu ' + t);

/* 5. 3.2: app thật nạp khung (css + js) và gắn sau đăng nhập; nút cũ chỉ ẩn, không xóa; không .click() trong khung.js */
const ix = rd('src/renderer/index.html'), tp = rd('tools/index.template.html'), bi = rd('tools/build-index.js'), app = rd('src/renderer/js/app.js');
assert(ix.includes('css/khung.css') && tp.includes('css/khung.css'), 'index nạp khung.css');
assert(ix.indexOf('js/khung.js') > 0 && ix.indexOf('js/khung.js') < ix.indexOf('js/khung-app.js') && ix.indexOf('js/khung-app.js') < ix.indexOf('js/app.js'), 'thứ tự nạp khung.js → khung-app.js → app.js');
assert(bi.includes("'js/khung.js', 'js/khung-app.js'"), 'build-index có khung');
assert(/SfidesShellApp\.mount\(user, db\)/.test(app), 'app.js gắn khung sau mountBar');
const ka = rd('src/renderer/js/khung-app.js').replace(/\/\*[\s\S]*?\*\//g, '');
assert(ka.includes('onUserAction') && !/Đăng xuất|Đổi mật khẩu/.test(ka), 'nhãn menu người dùng chỉ nằm ở khung.js');
for (const sel of ['#sfSyncBtn', '#sfAccBtn', '#sfDevBtn', '#sfPwdBtn', '#sfLogout', 'data-gl-section']) assert(ka.includes(sel), 'khung-app.js phải gọi nút cũ ' + sel);
assert(!/\.remove\(\)/.test(ka.replace('oldMain.remove()', '')), 'khung-app.js không được xóa nút cũ (chỉ ẩn bằng .sf-legacy)');
assert(css.includes('.sf-legacy'), 'khung.css có .sf-legacy');
console.log('khung: tất cả test đạt (' + Shell.ITEMS.length + ' mục menu, 6 ảnh gốc)');
