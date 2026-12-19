#!/usr/bin/env node
/* 7.6c — Tài khoản: hộp Đổi mật khẩu #sfPwd: cấu trúc / aria, nhãn thật, lỗi dưới ô (trống, không khớp, sai MK hiện tại, trùng MK cũ, quá ngắn), bấm đôi chỉ ghi một lần,
 * Esc / ✕ / Hủy / nền mờ, không nhân đôi, bản bắt buộc (locked: không ✕/Hủy, Esc + nền mờ không đóng, Tab giữ trong hộp), Esc lúc đang ghi, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tai-khoan-doi-mat-khau.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfPwd';
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); }; });
  const mo = f => ev(f => { window.__r = 'cho'; SfidesAccountsUI.changePassword(SFIDES.db, f).then(v => { window.__r = v; }); }, !!f);
  const kq = () => ev(() => window.__r);
  const err = n => ev(n => { const e = document.getElementById('pwd_' + n + 'Err'); return e ? (e.hidden ? '' : e.textContent.trim()) : null; }, n);
  const inv = n => ev(n => document.getElementById('pwd_' + n).getAttribute('aria-invalid') === 'true', n);
  const dat = async (o, n, n2) => { await page.fill(M + ' [name=old]', o); await page.fill(M + ' [name=new]', n); await page.fill(M + ' [name=new2]', n2); };
  const luu = async () => { await page.click(M + ' [type=submit]'); await page.waitForFunction(() => { const f = document.getElementById('sfPwd'); return !f || !f.hasAttribute('aria-busy'); }, null, { timeout: 15000 }); await w(120); };
  const mustChange = () => ev(() => SFIDES.db.table('profiles').find(p => p.username === 'quantri').must_change_password);
  /* ── cấu trúc, bản thường ── */
  await page.focus('[data-shell-user]'); await mo(false); await w(250);
  ok(await q('.sf-modal.is-open ' + M + '.sf-modal__box.sf-modal--sm') === 1 && await ev(() => { const b = document.getElementById('sfPwd'); return b.tagName === 'FORM' && b.getAttribute('role') === 'dialog' && b.getAttribute('aria-modal') === 'true' && document.getElementById(b.getAttribute('aria-labelledby')).textContent.trim() === 'Đổi mật khẩu'; }), 'hộp: form .sf-modal__box --sm trong .sf-modal, role dialog, aria-modal, tiêu đề');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.name === 'old'), 'khóa cuộn nền; tiêu điểm vào ô Mật khẩu hiện tại');
  ok(await ev(() => { const f = document.getElementById('sfPwd'), c = [...f.querySelectorAll('input')]; return c.length === 3 && c.every(e => e.type === 'password' && f.querySelector('label[for="' + e.id + '"]').textContent.trim() && e.getAttribute('aria-required') === 'true'); }) && await q(M + ' label.sf-label--req') === 3 && await q(M + ' input.sf-input') === 3, '3 ô mật khẩu, mỗi ô có nhãn thật, bắt buộc, dùng sf-input');
  ok(await ev(() => [...document.querySelectorAll('#sfPwd label')].map(l => l.textContent.trim()).join('|') === 'Mật khẩu hiện tại|Mật khẩu mới (tối thiểu 6 ký tự)|Nhập lại mật khẩu mới'), 'nhãn giữ câu chữ cũ');
  ok(await q(M + ' [data-close]') === 2 && await q(M + ' .sf-modal__footer [type=submit]') === 1 && await q(M + ' .pwd__note') === 0, 'bản thường: ✕ + Hủy + Lưu, không có ghi chú bắt buộc');
  ok(await ev(() => { const f = document.querySelector('#sfPwd .sf-modal__footer').getBoundingClientRect(), b = document.getElementById('sfPwd').getBoundingClientRect(); return Math.abs(f.bottom - b.bottom) < 2; }), 'chân hộp cố định ở đáy');
  /* ── lỗi dưới ô ── */
  await page.click(M + ' [type=submit]'); await w(150);
  ok(await err('old') === 'Vui lòng điền ô này.' && await err('new') === 'Vui lòng điền ô này.' && await err('new2') === 'Vui lòng điền ô này.' && await inv('old') && await ev(() => document.activeElement.name === 'old') && await kq() === 'cho', 'để trống: lỗi dưới 3 ô, aria-invalid, tiêu điểm vào ô đầu, hộp còn');
  await page.fill(M + ' [name=old]', 'x'); await w(80);
  ok(await err('old') === '' && !await inv('old') && await err('new') !== '', 'gõ vào ô: lỗi ô đó tự mất, ô khác còn');
  await dat('matkhau1', 'moi12345', 'moi12346'); await page.click(M + ' [type=submit]'); await w(150);
  ok(await err('new2') === 'Mật khẩu nhập lại không khớp.' && await ev(() => document.activeElement.name === 'new2') && await err('new') === '', 'không khớp: lỗi dưới ô Nhập lại, tiêu điểm vào ô');
  await dat('sai-roi', 'moi12345', 'moi12345'); await luu();
  ok(await err('old') === 'Mật khẩu hiện tại không đúng.' && await ev(() => document.activeElement.name === 'old') && await mustChange() === false && await kq() === 'cho' && await ev(() => !document.querySelector('#sfPwd [type=submit]').disabled), 'sai MK hiện tại: lỗi dưới ô đó, nút Lưu bật lại, hộp còn');
  await dat('matkhau1', 'matkhau1', 'matkhau1'); await luu();
  ok(await err('new') === 'Mật khẩu mới phải khác mật khẩu cũ.', 'trùng MK cũ: lỗi dưới ô Mật khẩu mới');
  await dat('matkhau1', 'abc', 'abc'); await luu();
  ok(/^Mật khẩu tối thiểu 6/.test(await err('new')) && await ev(() => document.activeElement.name === 'new'), 'quá ngắn: lỗi dưới ô Mật khẩu mới, tiêu điểm vào ô');
  /* ── đóng ── */
  await page.keyboard.press('Escape'); await w(200);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && await kq() === false && !await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.hasAttribute('data-shell-user')), 'Esc: đóng gọn, trả false, mở khóa cuộn, trả tiêu điểm về nút đã mở');
  await mo(false); await w(200); await ev(() => { const o = document.querySelector('.sf-modal'); o.dispatchEvent(new MouseEvent('mousedown', { bubbles: true })); }); await w(100);
  ok(await q(M) === 1, 'bấm nền mờ: không đóng (tránh mất dữ liệu đang nhập)');
  await page.click(M + ' header [data-close]'); await w(150);
  ok(await q(M) === 0 && await kq() === false, '✕ đóng, trả false');
  await mo(false); await w(200); await page.click(M + ' footer [data-close]'); await w(150);
  ok(await q(M) === 0 && await kq() === false, 'Hủy đóng, trả false');
  await mo(false); await w(150); await mo(false); await w(150);
  ok(await q(M) === 1 && await q('.sf-modal') === 1, 'mở hai lần không nhân đôi hộp');
  /* ── bấm đôi + thành công ── */
  await ev(() => { window.__n = 0; const o = SfidesAccounts.changeOwnPassword; window.__o = o; SfidesAccounts.changeOwnPassword = function () { window.__n++; return o.apply(this, arguments); }; });
  await dat('matkhau1', 'moi12345', 'moi12345');
  await ev(() => { const f = document.getElementById('sfPwd'); f.requestSubmit(); f.requestSubmit(); f.requestSubmit(); });
  ok(await ev(() => document.getElementById('sfPwd').getAttribute('aria-busy') === 'true' && [...document.querySelectorAll('#sfPwd button')].every(b => b.disabled)), 'đang ghi: aria-busy, mọi nút bị khóa');
  await w(900);
  ok(await ev(() => window.__n) === 1 && await q(M) === 0 && await kq() === true && (await ev(() => window.__t)).includes('Đã đổi mật khẩu.') && !await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'bấm Lưu 3 lần chỉ ghi 1 lần; hộp đóng, trả true, có thông báo "Đã đổi mật khẩu."');
  ok(await ev(async () => { const p = SFIDES.db.table('profiles').find(p => p.username === 'quantri'); return (await SfidesAuth.verifyPassword('moi12345', p)) && !(await SfidesAuth.verifyPassword('matkhau1', p)); }), 'mật khẩu mới có hiệu lực, mật khẩu cũ hết');
  await ev(() => { SfidesAccounts.changeOwnPassword = window.__o; });
  /* ── Esc lúc đang ghi ── */
  await mo(false); await w(200); await dat('moi12345', 'esc12345', 'esc12345');
  await ev(() => document.getElementById('sfPwd').requestSubmit()); await page.keyboard.press('Escape'); await w(900);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'Esc lúc đang ghi: hộp đóng gọn, không treo');
  const pass = await ev(async () => { const p = SFIDES.db.table('profiles').find(p => p.username === 'quantri'); return (await SfidesAuth.verifyPassword('esc12345', p)) ? 'esc12345' : 'moi12345'; });
  /* ── bản bắt buộc ── */
  await ev(() => { const p = SFIDES.db.table('profiles').find(p => p.username === 'quantri'); p.must_change_password = true; });
  await mo(true); await w(250);
  ok(await q(M + ' [data-close]') === 0 && await q(M + ' .pwd__note') === 1 && /quản trị viên đặt/.test(await page.textContent(M + ' .pwd__note')) && await ev(() => document.activeElement.name === 'old'), 'bắt buộc: không ✕ / Hủy, có ghi chú, tiêu điểm vào ô đầu');
  await page.keyboard.press('Escape'); await w(150);
  ok(await q(M) === 1 && await kq() === 'cho', 'bắt buộc: Esc không đóng');
  await ev(() => document.querySelector('.sf-modal').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))); await w(100);
  ok(await q(M) === 1, 'bắt buộc: bấm nền mờ không đóng');
  for (let i = 0; i < 8; i++) await page.keyboard.press('Tab');
  ok(await ev(() => document.getElementById('sfPwd').contains(document.activeElement)), 'bắt buộc: Tab không ra khỏi hộp');
  for (let i = 0; i < 3; i++) await page.keyboard.press('Shift+Tab');
  ok(await ev(() => document.getElementById('sfPwd').contains(document.activeElement)), 'bắt buộc: Shift+Tab không ra khỏi hộp');
  await dat(pass, pass, pass); await luu();
  ok(await err('new') === 'Mật khẩu mới phải khác mật khẩu cũ.' && await q(M) === 1, 'bắt buộc: lỗi vẫn hiện dưới ô, hộp còn');
  await dat(pass, 'cuoi12345', 'cuoi12345'); await luu();
  ok(await q(M) === 0 && await kq() === true && await mustChange() === false && !await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'bắt buộc: đổi xong thì đóng, trả true, hết "chờ đổi mật khẩu"');
  /* ── nút trên thanh / menu mở đúng hộp ── */
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="password"]'); await w(300);
  ok(await q(M + '.sf-modal__box') === 1 && await q(M + ' [data-close]') === 2, 'menu người dùng › Đổi mật khẩu mở đúng hộp mới');
  /* ── kích thước ── */
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfPwd').getBoundingClientRect(), f = document.querySelector('#sfPwd .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), '900×420: hộp vừa màn hình, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfPwd .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && document.getElementById('sfPwd').getBoundingClientRect().width <= innerWidth; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* ── tối ── */
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfPwd .sf-input')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await mo(false); await w(250);
  const toi = await ev(() => getComputedStyle(document.querySelector('#sfPwd .sf-input')).backgroundColor);
  ok(sang !== toi, 'tối: nền ô nhập đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* ── English ── */
  await page.click('[data-shell-lang]'); await w(700); await mo(true); await w(400);
  const lb = await ev(() => [...document.querySelectorAll('#sfPwd label')].map(x => x.textContent.trim()).join('|'));
  ok(lb === 'Current password|New password (at least 6 characters)|Repeat new password', 'English: nhãn (' + lb + ')');
  await page.click(M + ' [type=submit]'); await w(200);
  ok(await err('old') === 'Please fill in this field.', 'English: lỗi dưới ô');
  await dat('cuoi12345', 'abc12345', 'abc12346'); await page.click(M + ' [type=submit]'); await w(200);
  ok(await err('new2') === 'The passwords do not match.', 'English: không khớp');
  await dat('sai-roi', 'abc12345', 'abc12345'); await luu();
  ok(await err('old') === 'The current password is wrong.', 'English: sai MK hiện tại');
  const vi = await ev(() => [...document.querySelectorAll('#sfPwd button, #sfPwd h2, #sfPwd label, #sfPwd .pwd__note')].map(x => x.textContent.trim()).filter(t => /[à-ỹ]/i.test(t)));
  ok(vi.length === 0, 'English: không còn chữ Việt trong hộp ' + JSON.stringify(vi));
  await dat('cuoi12345', 'abc12345', 'abc12345'); await luu(); await page.click('[data-shell-lang]'); await w(400);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
