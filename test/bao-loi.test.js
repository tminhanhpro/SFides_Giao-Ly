'use strict';
/* Gởi báo lỗi: nội dung file lỗi che thông tin nhạy cảm, hai địa chỉ nhóm đúng, mục menu trái dưới "Kiểm tra máy", cỡ chữ menu trên cùng 18px / menu xổ xuống 15px. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const B = require('../src/main/baoloi'), rd = f => fs.readFileSync(path.join(__dirname, '..', 'src', f), 'utf8');

assert.strictEqual(B.ZALO, 'https://zalo.me/g/g72qhzch04dsj2r3jimy');
assert.strictEqual(B.FACEBOOK, 'https://m.me/cm/KlmVGzh_yn_jODdU/?send_source=cm:copy_invite_link');
assert.strictEqual(B.HOPTODESK, 'https://www.hoptodesk.com/vi');
assert.deepStrictEqual(Object.keys(B.LINKS), ['zalo', 'face', 'hoptodesk']);

assert(!B.clean('password=hunter2 ok').includes('hunter2'));
assert(!B.clean('GET /?t=SECRETVALUE HTTP').includes('SECRETVALUE'));
assert(!B.clean('mã 0123456789abcdef0123456789abcdef').includes('0123456789abcdef'));
assert.strictEqual(B.clean('12:00:00.000 [ERROR] Lỗi bình thường'), '12:00:00.000 [ERROR] Lỗi bình thường');
assert(B.clean('x'.repeat(2000)).length < 700);
assert.strictEqual(B.suggestedName(new Date(2026, 11, 20, 9, 5)), 'SFides-bao-loi-20261220-0905.txt');

const txt = B.build({ time: new Date(2026, 11, 20, 9, 5), version: '0.1.0', electron: '44', chrome: '140', node: '22', platform: 'win32', arch: 'x64', os: '10.0', lang: 'vi', memMb: 120,
  mainLog: ['a [ERROR] token=abc123 hỏng'], pageLog: [], maytest: { camera: { st: 'ok' }, pdf: { st: 'fail', why: 'x' }, bad: 1 } });
assert(/Phiên bản app: 0\.1\.0/.test(txt) && /camera: Đạt/.test(txt) && /pdf: Lỗi \(x\)/.test(txt) && !/abc123/.test(txt) && /KHÔNG kèm mật khẩu/.test(txt));
assert(/\(chưa thử\)/.test(B.build({ time: new Date(), version: '1', mainLog: [] })));

/* mục menu trái: ngay dưới Kiểm tra máy, mở hộp thoại; không có nút cũ để .click() */
const k = rd('renderer/js/khung.js'), ka = rd('renderer/js/khung-app.js');
assert(k.indexOf("key:'maytest'") < k.indexOf("key:'baoloi'") && /key:'baoloi',\s+group:'tools'/.test(k));
assert(/key === 'baoloi'.*SfidesBugReport\.open\(\)/.test(ka));
assert(rd('renderer/index.html').includes('js/bao-loi.js'));

/* nối dây main ↔ preload: chỉ nhận khóa 'zalo' | 'face', kiểm nguồn */
const main = rd('main/main.js'), pre = rd('main/preload.js'), ui = rd('renderer/js/bao-loi.js');
assert(/ipcMain\.handle\('baoloi:save'[\s\S]*?trusted\(e\)/.test(main) && /ipcMain\.handle\('baoloi:open'[\s\S]*?trusted\(e\)[\s\S]*?BaoLoi\.LINKS/.test(main));
assert(/exposeInMainWorld\('sfBug'/.test(pre) && /baoloi:save/.test(pre) && /baoloi:open/.test(pre));
assert(ui.includes(B.ZALO) && ui.includes(B.FACEBOOK), 'địa chỉ nhóm ở trang phải khớp main (dùng cho bản trình duyệt)');

/* cỡ chữ thanh menu: trên cùng 18px, mục xổ xuống 15px */
assert(/font:600 18px\/1 "Segoe UI"/.test(pre), 'menu trên cùng 18px');
assert(/\.sfmb-it\{[^']*font:500 15px\/1\.2 "Segoe UI"/.test(pre), 'mục xổ xuống 15px');
console.log('bao-loi: tất cả test đạt');
