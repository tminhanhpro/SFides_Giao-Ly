'use strict';
/* 4.5.3 — Mọi chữ tiếng Việt ở Tài khoản (accounts-ui.js) và thông báo lỗi (accounts.js) phải có bản Anh; họ tên/tên đăng nhập là dữ liệu. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const doc = f => fs.readFileSync(js(f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
/* các thông báo ghép số ("tối thiểu '+MIN_PASS+' ký tự") được kiểm bằng mẫu ở dưới */
const BO = [/^[ ,.:;—'"()+-]+$/, /^Mật khẩu tối thiểu $/, /^ ký tự\.$/, /^Mật khẩu mới \(tối thiểu ?$/, /^ ?ký tự\)$/, /^Đặt lại mật khẩu cho $/, /^ · chờ đổi mật khẩu$/];
const sot = [];
for (const f of ['accounts-ui.js', 'accounts.js']) for (const line of doc(f).split('\n')) {
  if (/console\.|\.className|querySelector|test\(/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
    /* tên vai trò lưu trong ROLES được dịch khi hiển thị */
    if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t))) sot.push(t);
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
const mau = { 'Mật khẩu tối thiểu 8 ký tự.': 'Password must be at least 8 characters.', 'Mật khẩu mới (tối thiểu 8 ký tự)': 'New password (at least 8 characters)',
  'Đang hoạt động · chờ đổi mật khẩu': 'Active · awaiting password change', 'Đã khóa · chờ đổi mật khẩu': 'Locked · awaiting password change',
  'Quản trị': 'Administrator', 'Tên đăng nhập': 'Username', 'Đăng nhập': 'Sign in' };
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
const ui = fs.readFileSync(js('accounts-ui.js'), 'utf8');
for (const k of ['r.full_name', 'r.username', 'p.full_name']) assert.ok(new RegExp('data-no-i18n[^\\n]{0,80}esc\\(' + k.replace('.', '\\.')).test(ui), 'thiếu data-no-i18n cho ' + k);
console.log('i18n-taikhoan: tất cả test đạt');
