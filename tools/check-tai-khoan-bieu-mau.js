#!/usr/bin/env node
/* 7.6b — Tài khoản: biểu mẫu Thêm / Sửa / Đặt lại mật khẩu trong #sfAcc: nhãn thật, ô bắt buộc, lỗi dưới ô (trống, tên đăng nhập sai / trùng, mật khẩu ngắn, vai trò),
 * lỗi chung, chống bấm đôi (create và resetPassword bất đồng bộ), Esc giữa lúc ghi, tên đăng nhập của chính mình chỉ đọc, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tai-khoan-bieu-mau.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfAcc', F = M + ' [data-form] form';
  await ev(async () => {
    const A = SfidesAccounts, db = SFIDES.db;
    await A.create(db, { full_name: 'Hiền', username: 'hien1', phone: '0900000001', role: 'giao_ly_vien', password: 'tam12345' });
    await A.create(db, { full_name: 'Quản Phụ', username: 'quanphu', phone: '', role: 'admin', password: 'tam12345' });
    db.flush();
  });
  const P = () => ev(() => SFIDES.db.table('profiles').map(p => ({ id: p.id, username: p.username, full_name: p.full_name, phone: p.phone, role: p.role, must: p.must_change_password })));
  const err = n => ev(n => { const e = document.getElementById('acc_' + n + 'Err'); return e ? (e.hidden ? '' : e.textContent.trim()) : null; }, n);
  const inv = n => ev(n => document.getElementById('acc_' + n).getAttribute('aria-invalid') === 'true', n);
  await page.click('[data-nav="taikhoan"]'); await w(500);
  /* ── Thêm ── */
  await page.click(M + ' [data-act=add]'); await w(200);
  ok(await q(M + ' [data-form] section.sf-form-section') === 1 && await q(F + '.sf-form-grid') === 1 && /Thêm tài khoản/.test(await page.textContent('#accFT')), 'Thêm: mục biểu mẫu + lưới chung + tiêu đề');
  ok(await ev(() => { const f = document.querySelector('#sfAcc form'); const c = [...f.querySelectorAll('input,select')]; return c.length === 5 && c.every(e => { const l = f.querySelector('label[for="' + e.id + '"]'); return l && l.textContent.trim() && !l.textContent.includes('*'); }); }), '5 ô (họ tên, tên đăng nhập, điện thoại, vai trò, mật khẩu tạm), mỗi ô có nhãn thật');
  ok(await q(F + ' label.sf-label--req') === 3 && await q(F + ' .sf-select') === 1 && await q(F + ' .sf-input') === 4, '3 ô bắt buộc (sf-label--req); ô chọn + ô nhập dùng lớp chung');
  ok(await ev(() => [...document.querySelectorAll('#sfAcc form [name=role] option')].map(o => o.value).join() === 'admin,truong_ban_giao_ly,giao_ly_vien' && document.querySelector('#sfAcc form [name=role]').value === 'giao_ly_vien'), 'vai trò: 3 lựa chọn, mặc định Giáo Lý Viên');
  await page.click(F + ' [type=submit]'); await w(200);
  ok(await err('full_name') === 'Vui lòng điền ô này.' && await err('username') === 'Vui lòng điền ô này.' && await err('password') === 'Vui lòng điền ô này.' && await inv('full_name') && await ev(() => document.activeElement.name === 'full_name') && await err('phone') === '' , 'để trống: lỗi ngay dưới 3 ô, aria-invalid, tiêu điểm vào ô đầu; điện thoại không bắt buộc');
  await page.fill(F + ' [name=full_name]', 'Mai <i>x</i>'); await w(100);
  ok(await err('full_name') === '' && !await inv('full_name') && await err('username') !== '', 'gõ vào ô: lỗi ô đó tự mất, ô khác còn');
  await page.fill(F + ' [name=username]', 'AB'); await page.fill(F + ' [name=password]', 'tam12345'); await page.click(F + ' [type=submit]'); await w(200);
  ok(/^Tên đăng nhập 3–30/.test(await err('username')) && await ev(() => document.activeElement.name === 'username') && (await P()).length === 3, 'tên đăng nhập sai: lỗi dưới ô Tên đăng nhập, tiêu điểm vào ô, chưa ghi');
  await page.fill(F + ' [name=username]', 'hien1'); await page.click(F + ' [type=submit]'); await w(200);
  ok(await err('username') === 'Tên đăng nhập này đã có người dùng.' && (await P()).length === 3, 'trùng tên đăng nhập: lỗi dưới ô, chưa ghi');
  await page.fill(F + ' [name=username]', 'mai1'); await page.fill(F + ' [name=password]', '123'); await page.click(F + ' [type=submit]'); await w(200);
  ok(/^Mật khẩu tối thiểu 6/.test(await err('password')) && await ev(() => document.activeElement.name === 'password') && (await P()).length === 3, 'mật khẩu ngắn: lỗi dưới ô Mật khẩu tạm, tiêu điểm vào ô');
  /* mật khẩu toàn dấu cách vẫn hợp lệ như bản cũ (không trim) */
  await page.fill(F + ' [name=password]', '      ');
  await page.click(F + ' [type=submit]'); await w(700);
  ok((await P()).some(p => p.username === 'mai1') && await q(F) === 0, 'mật khẩu 6 dấu cách: vẫn ghi được (giữ cách kiểm cũ)');
  const mai = (await P()).find(p => p.username === 'mai1');
  ok(mai && mai.full_name === 'Mai <i>x</i>' && mai.must === true && mai.role === 'giao_ly_vien' && mai.phone === null && await q(M + ' tbody i') === 0, 'thêm xong: ghi đúng (chờ đổi MK, vai trò, điện thoại trống), tên không chèn HTML');
  /* bấm đôi */
  await page.click(M + ' [data-act=add]'); await w(150);
  for (const [n, v] of Object.entries({ full_name: 'Bấm Đôi', username: 'bamdoi', phone: '0911', password: 'tam12345' })) await page.fill(F + ' [name=' + n + ']', v);
  await ev(() => { const f = document.querySelector('#sfAcc [data-form] form'); f.requestSubmit(); f.requestSubmit(); f.requestSubmit(); });
  ok(await ev(() => document.querySelector('#sfAcc [data-form] form').getAttribute('aria-busy') === 'true' && [...document.querySelectorAll('#sfAcc [data-form] button')].every(b => b.disabled)), 'đang ghi: aria-busy, nút Lưu / Hủy bị khóa');
  await w(900);
  ok((await P()).filter(p => p.username === 'bamdoi').length === 1 && await q(M + ' tbody tr') === 5, 'bấm Lưu 3 lần cùng nhịp chỉ thêm 1 tài khoản');
  /* lỗi chung (quyền) và lỗi ngoại lệ */
  await page.click(M + ' [data-act=edit] >> nth=0'); await w(200);
  ok(await ev(() => document.querySelector('#sfAcc form [name=username]').readOnly && document.querySelector('#sfAcc form [name=username]').getAttribute('aria-readonly') === 'true'), 'Sửa chính mình: tên đăng nhập chỉ đọc');
  await page.selectOption(F + ' [name=role]', 'giao_ly_vien'); await page.click(F + ' [type=submit]'); await w(250);
  ok(await err('role') === 'Không tự đổi vai trò của chính mình.' && await ev(() => document.activeElement.name === 'role') && (await P())[0].role === 'admin', 'đổi vai trò của chính mình: lỗi dưới ô Vai trò, chưa ghi');
  await page.selectOption(F + ' [name=role]', 'admin'); await page.fill(F + ' [name=phone]', '0988'); await page.click(F + ' [type=submit]'); await w(300);
  ok((await P())[0].phone === '0988' && await q(F) === 0, 'Sửa chính mình xong: ghi đúng (điện thoại), biểu mẫu đóng');
  await ev(() => { window.__upd = SfidesAccounts.update; SfidesAccounts.update = function(){ throw new Error('lỗi quyền giả'); }; });
  const hien = (await P()).find(p => p.username === 'hien1');
  await page.click(M + ' [data-act=edit][data-id="' + hien.id + '"]'); await w(200);
  ok(await ev(() => !document.querySelector('#sfAcc form [name=username]').readOnly), 'Sửa người khác: tên đăng nhập sửa được');
  await page.click(F + ' [type=submit]'); await w(250);
  ok(await ev(() => { const e = document.querySelector('#sfAcc [data-ferr]'); return !e.hidden && /lỗi quyền giả/.test(e.textContent) && e.getAttribute('role') === 'alert'; }) && await ev(() => !document.querySelector('#sfAcc form [type=submit]').disabled && !document.querySelector('#sfAcc form').hasAttribute('aria-busy')), 'lỗi không gắn với ô nào: báo chung ở cuối biểu mẫu, nút Lưu bật lại');
  await page.fill(F + ' [name=phone]', '1'); await w(100);
  ok(await ev(() => document.querySelector('#sfAcc [data-ferr]').hidden), 'gõ lại: lỗi chung tự mất');
  await ev(() => { SfidesAccounts.update = window.__upd; });
  await page.fill(F + ' [name=full_name]', 'Hiền Đã Sửa'); await page.selectOption(F + ' [name=role]', 'giao_ly_vien'); await page.click(F + ' [type=submit]'); await w(300);
  ok((await P()).find(p => p.id === hien.id).full_name === 'Hiền Đã Sửa' && await ev(id => document.activeElement.getAttribute('data-act') === 'edit' && document.activeElement.getAttribute('data-id') === id, hien.id), 'Sửa xong: ghi đúng, tiêu điểm về nút Sửa của dòng');
  /* Đặt lại */
  await page.click(M + ' [data-act=reset][data-id="' + hien.id + '"]'); await w(200);
  ok(await q(F + ' input') === 1 && await q(F + ' label.sf-label--req') === 1 && /Đặt lại mật khẩu cho/.test(await page.textContent('#accFT')) && await q('#accFT [data-no-i18n]') === 1 && await q(F + ' .sf-field--wide') >= 1, 'Đặt lại: 1 ô bắt buộc, tiêu đề có tên (data-no-i18n)');
  await page.click(F + ' [type=submit]'); await w(150);
  ok(await err('password') === 'Vui lòng điền ô này.', 'Đặt lại để trống: lỗi dưới ô');
  await page.fill(F + ' [name=password]', 'ab'); await page.click(F + ' [type=submit]'); await w(200);
  ok(/^Mật khẩu tối thiểu 6/.test(await err('password')), 'Đặt lại mật khẩu ngắn: lỗi dưới ô');
  await ev(() => { window.__n = 0; const o = SfidesAccounts.resetPassword; SfidesAccounts.resetPassword = function(){ window.__n++; return o.apply(this, arguments); }; });
  await page.fill(F + ' [name=password]', 'moi12345');
  await ev(() => { const f = document.querySelector('#sfAcc [data-form] form'); f.requestSubmit(); f.requestSubmit(); }); await w(700);
  ok(await ev(() => window.__n) === 1 && (await P()).find(p => p.id === hien.id).must === true && await q(F) === 0, 'Đặt lại bấm 2 lần cùng nhịp chỉ ghi 1 lần; người đó phải đổi MK');
  /* Esc giữa lúc đang ghi: không lỗi, không vẽ lại hộp đã đóng */
  await page.click(M + ' [data-act=add]'); await w(150);
  for (const [n, v] of Object.entries({ full_name: 'Esc', username: 'escuser', phone: '', password: 'tam12345' })) await page.fill(F + ' [name=' + n + ']', v);
  await ev(() => document.querySelector('#sfAcc [data-form] form').requestSubmit()); await page.keyboard.press('Escape'); await w(700);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')), 'Esc lúc đang ghi: hộp đóng gọn, không treo');
  /* kích thước */
  await page.click('[data-nav="taikhoan"]'); await w(300); await page.click(M + ' [data-act=add]'); await w(200);
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfAcc').getBoundingClientRect(), f = document.querySelector('#sfAcc .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), '900×420: hộp vừa màn hình, chân hộp luôn thấy khi mở biểu mẫu');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfAcc .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && getComputedStyle(document.querySelector('#sfAcc .sf-form-grid')).gridTemplateColumns.split(' ').length === 1; }), '480 px: không tràn ngang, ô xếp 1 cột');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  ok(await ev(() => getComputedStyle(document.querySelector('#sfAcc .sf-form-grid')).gridTemplateColumns.split(' ').length === 2), '1280 px: ô xếp 2 cột');
  /* tối */
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfAcc .sf-input')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click('[data-nav="taikhoan"]'); await w(300); await page.click(M + ' [data-act=add]'); await w(200);
  const toi = await ev(() => getComputedStyle(document.querySelector('#sfAcc .sf-input')).backgroundColor);
  ok(sang !== toi, 'tối: nền ô nhập đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await page.click('[data-nav="taikhoan"]'); await w(400); await page.click(M + ' [data-act=add]'); await w(300);
  const lb = await ev(() => [...document.querySelectorAll('#sfAcc form label')].map(x => x.textContent.trim()));
  ok(lb.join('|') === 'Full name|Username|Phone|Role|Temporary password', 'English: nhãn (' + lb.join(' · ') + ')');
  await page.click(F + ' [type=submit]'); await w(200);
  ok((await err('full_name')) === 'Please fill in this field.', 'English: lỗi dưới ô');
  await page.fill(F + ' [name=full_name]', 'a'); await page.fill(F + ' [name=username]', 'hien1'); await page.fill(F + ' [name=password]', 'tam12345'); await page.click(F + ' [type=submit]'); await w(250);
  ok((await err('username')) === 'This username is already taken.', 'English: trùng tên đăng nhập');
  const op = await ev(() => [...document.querySelectorAll('#sfAcc form option')].map(x => x.textContent.trim()).join('|'));
  ok(op === 'Administrator|Head of Catechesis|Catechist', 'English: vai trò (' + op + ')');
  const vi = await ev(() => [...document.querySelectorAll('#sfAcc [data-form] button, #sfAcc #accFT, #sfAcc [data-form] label')].map(x => x.textContent.trim()).filter(t => /[à-ỹ]/i.test(t)));
  ok(vi.length === 0, 'English: không còn chữ Việt trong biểu mẫu ' + JSON.stringify(vi));
  await page.keyboard.press('Escape'); await w(200); await page.click('[data-shell-lang]'); await w(400);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
