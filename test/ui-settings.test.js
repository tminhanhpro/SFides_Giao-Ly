/* 1.3 — cài đặt giao diện lưu trong dữ liệu app (meta.ui): mặc định, kiểm tra giá trị, lưu/tải lại, không vào bảng đồng bộ, không dùng localStorage. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const LocalDB = require('../src/renderer/js/localdb.js'), U = require('../src/renderer/js/ui-settings.js'), Sync = require('../src/renderer/js/sync.js');
let saved = null; const backend = { load: () => saved, save: s => { saved = s; } };
const mk = () => LocalDB.create({ schema: require('../schema.json'), backend, beforeSave: Sync.stamp });
let db = mk(), ui = U.create(db);
assert.deepStrictEqual(ui.get(), { theme: 'system', lang: 'vi' }, 'mặc định: theo máy + tiếng Việt');
let seen = []; const off = ui.onChange((n, b) => seen.push(b.theme + '>' + n.theme + '/' + b.lang + '>' + n.lang));
assert.deepStrictEqual(ui.set({ theme: 'dark' }), { theme: 'dark', lang: 'vi' });
ui.set({ lang: 'en' }); ui.set({ lang: 'en' });
assert.deepStrictEqual(seen, ['system>dark/vi>vi', 'dark>dark/vi>en'], 'mỗi lần đổi báo đúng 1 lần; đặt lại giá trị cũ không báo');
for (const bad of [{ theme: 'xanh' }, { lang: 'fr' }, { mau: 1 }, null, 'dark']) assert.throws(() => ui.set(bad), Error, 'phải từ chối: ' + JSON.stringify(bad));
assert.deepStrictEqual(ui.get(), { theme: 'dark', lang: 'en' }, 'giá trị sai không làm hỏng cài đặt');
off(); ui.set({ theme: 'light' }); assert.strictEqual(seen.length, 2, 'hủy đăng ký hoạt động');
db.flush();
/* tải lại từ "đĩa" */
db = mk(); ui = U.create(db); assert.deepStrictEqual(ui.get(), { theme: 'light', lang: 'en' }, 'còn sau khi tải lại');
/* dữ liệu hỏng/lạ trong tệp → về mặc định, không văng lỗi */
db.state.meta.ui = { theme: 'x', lang: 5, thua: 1 }; assert.deepStrictEqual(ui.get(), { theme: 'system', lang: 'vi' });
/* không đi vào đồng bộ: gói xuất không chứa cài đặt giao diện */
ui.set({ theme: 'dark' }); db.flush();
const pkg = JSON.stringify(Sync.stamp(db.state)); assert(!/"theme"|"lang"/.test(JSON.stringify(Object.keys(db.state.tables).map(t => db.table(t)))), 'không nằm trong bảng dữ liệu');
/* không dùng localStorage */
assert(!/localStorage|sessionStorage/.test(fs.readFileSync(path.join(__dirname, '../src/renderer/js/ui-settings.js'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '')), 'không dùng localStorage');
assert(fs.readFileSync(path.join(__dirname, '../src/renderer/index.html'), 'utf8').includes('js/ui-settings.js'), 'index.html phải nạp ui-settings.js');
console.log('ui-settings: tất cả test đạt');
