'use strict';
/* 7.6a — Tài khoản: hộp #sfAcc dùng hộp thoại chung, bảng chung, huy hiệu vai trò / trạng thái, nút chung; giữ id, data-act, hàm cũ. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const rd = f => fs.readFileSync(path.join(__dirname, '..', f), 'utf8');
const s = rd('src/renderer/js/accounts-ui.js'), css = rd('src/renderer/css/components.css'), hop = rd('src/renderer/js/hop-thoai.js');
const I = require('../src/renderer/js/i18n.js'); vm.runInNewContext(rd('src/renderer/js/i18n-tu-dien.js'), { SfidesI18n: I });
const man = s.slice(s.indexOf('function manage(db)'), s.indexOf('window.SfidesAccountsUI'));
assert(/SfidesModal\.open\(/.test(man) && /m\.id = 'sfAcc'/.test(man) && /sf-modal--lg/.test(man) && /role','dialog'/.test(man) && /aria-modal/.test(man) && /aria-labelledby','sfAccTitle'/.test(man), 'dùng SfidesModal, #sfAcc, role=dialog, cỡ lớn');
assert(!/fixed inset-0|bg-black\/50|text-xl|parish-|INPUT|BTN\b|modal\('sfAcc'/.test(man), 'hộp Tài khoản (danh sách + biểu mẫu) không còn hộp / class Tailwind cũ');
assert(/sf-modal__header/.test(man) && /sf-modal__body" data-body/.test(man) && /sf-modal__footer/.test(man), 'đầu / thân [data-body] / chân hộp');
assert(/sf-table sf-table--striped sf-table--compact sf-table--sticky/.test(man) && /sf-actions/.test(man) && /sf-badge sf-badge--sm/.test(man) && /sf-badge--dot/.test(man), 'bảng chung + huy hiệu vai trò / trạng thái');
assert(/getElementById\('sfAcc'\)\) return/.test(man), 'bấm hai lần không nhân đôi hộp');
for (const t of ['data-act="close"', 'data-act="add"', 'data-act="edit"', 'data-act="reset"', 'data-act="lock"', 'data-act="unlock"', 'data-act="recovery"', 'data-act="cancel"', 'data-id=', 'data-msg', 'data-form']) assert(man.includes(t), 'giữ ' + t);
assert(/A\(\)\.list\(db\)/.test(man) && /A\(\)\.create\(db, v\)/.test(man) && /A\(\)\.update\(db, id, v\)/.test(man) && /A\(\)\.resetPassword\(db, id, v\.password\)/.test(man) && /A\(\)\.setActive\(db, id, act==='unlock'\)/.test(man) && /SfidesRecoveryUI\.regenerate\(db\)/.test(man), 'giữ các lệnh ghi / mở hộp khác');
for (const k of ['r.full_name', 'r.username', 'p.full_name']) assert(new RegExp('data-no-i18n[^\\n]{0,80}esc\\(' + k.replace('.', '\\.')).test(s), 'data-no-i18n cho ' + k);
assert(/focusOn\(/.test(man) && /h\.close\('x'\)/.test(man), 'trả tiêu điểm sau khi khóa / mở khóa / lưu; ✕ + Đóng đóng bằng h.close');
const rec = rd('src/renderer/js/recovery-ui.js');
assert(/closest\('#sfPrompt'\)/.test(hop) && /querySelector\('\.sf-auth-modal'\)\) return/.test(hop), 'hop-thoai không chặn phím khi hộp xác thực mở trên hộp Tài khoản');
assert(/e\.key!=='Tab'/.test(rec) && /setAttribute\('tabindex', '-1'\)/.test(rec), 'hộp xác thực tự giữ Tab trong hộp');
assert(/7\.6a/.test(css) && /\.acc__wrap/.test(css) && !/#[0-9a-fA-F]{3,6}\b|rgb\(/.test(css.slice(css.indexOf('7.6a Tài khoản'))), 'CSS 7.6a chỉ dùng token');
/* không thêm chữ mới: mọi chữ trong hộp đã có bản Anh */
for (const [k, v] of Object.entries({ 'Tài khoản': 'Accounts', 'Thao Tác': 'Actions', 'Họ tên': 'Full name', '(bạn)': '(you)', 'Đang hoạt động · chờ đổi mật khẩu': 'Active · awaiting password change', 'Quản trị': 'Administrator' })) assert.strictEqual(I.translate(k), v, k);
console.log('OK tai-khoan-hop');
