#!/usr/bin/env node
/* 7.6a — Tài khoản: hộp #sfAcc dùng hộp thoại chung: role/aria, tiêu điểm, khóa cuộn, bảng + huy hiệu, nút dòng, khóa / mở khóa, thêm / sửa / đặt lại (biểu mẫu cũ vẫn chạy),
 * lỗi chung, hộp "Khóa khôi phục" mở trên hộp (Tab / Esc không bị chặn), Esc / ✕ / Đóng + trả tiêu điểm, không nhân đôi, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tai-khoan-hop.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfAcc';
  await ev(async () => {
    const A = SfidesAccounts, db = SFIDES.db;
    await A.create(db, { full_name: 'Hiền <b>x</b>', username: 'hien1', phone: '0900000001', role: 'giao_ly_vien', password: 'tam12345' });
    await A.create(db, { full_name: 'Khóa Thử', username: 'khoa1', phone: '0900000002', role: 'truong_ban_giao_ly', password: 'tam12345' });
    await A.create(db, { full_name: 'Đổi Mật', username: 'doi1', phone: '0900000003', role: 'giao_ly_vien', password: 'tam12345' });
    const u = db.table('profiles').find(p => p.username === 'khoa1'); A.setActive(db, u.id, false);
    const d = db.table('profiles').find(p => p.username === 'doi1'); d.must_change_password = true;
    db.table('profiles').find(p => p.username === 'hien1').must_change_password = false;
    db.flush();
  });
  const P = () => ev(() => SFIDES.db.table('profiles').map(p => Object.assign({}, p, { active: SfidesAccounts.list(SFIDES.db).find(r => r.id === p.id)?.active })));
  /* mở bằng bàn phím từ mục menu */
  await ev(() => { const b = document.querySelector('[data-nav="taikhoan"]'); window.__op = b; b.focus(); });
  await page.keyboard.press('Enter'); await w(500);
  ok(await q('.sf-modal.is-open ' + M + '.sf-modal--lg[role=dialog][aria-modal=true]') === 1 && await ev(() => document.getElementById('sfAcc').getAttribute('aria-labelledby') === 'sfAccTitle'), 'hộp: role=dialog, aria-modal, aria-labelledby, cỡ lớn');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.getAttribute('data-act') === 'add' && !!document.activeElement.closest('#sfAcc')), 'khóa cuộn nền + tiêu điểm vào nút + Thêm tài khoản');
  ok(await q(M + ' .sf-modal__header #sfAccTitle') === 1 && await q(M + ' [data-body]') === 1 && await q(M + ' .sf-modal__footer [data-act=close]') === 1, 'đầu hộp + thân [data-body] + chân hộp có nút Đóng');
  ok(await q(M + ' table.sf-table.sf-table--sticky tbody tr') === 4 && await q(M + ' th') === 5, 'bảng chung: 4 tài khoản, 4 cột + Thao Tác');
  ok(await q(M + ' td[data-no-i18n]') === 8 || await q(M + ' td span[data-no-i18n]') === 4, 'họ tên, tên đăng nhập có data-no-i18n');
  ok(await q(M + ' td b') === 0 && (await page.textContent(M + ' tbody')).includes('Hiền <b>x</b>'), 'họ tên không chèn HTML');
  ok(await q(M + ' .acc__self') === 1 && /\(bạn\)/.test(await page.textContent(M + ' .acc__self')), 'dòng của chính mình có "(bạn)"');
  const bd = await ev(() => [...document.querySelectorAll('#sfAcc tbody tr')].map(r => [...r.querySelectorAll('.sf-badge')].map(b => b.textContent.trim() + ':' + [...b.classList].filter(c => /--(primary|info|neutral|success|warning|danger)$/.test(c)).map(c => c.split('--')[1]).join('')).join(' | ')));
  ok(bd.length === 4 && await q(M + ' .sf-badge') === 8 && await q(M + ' .sf-badge--danger') === 1 && await q(M + ' .sf-badge--warning') === 1 && await q(M + ' .sf-badge--primary') === 1, 'huy hiệu: 4 vai trò + 4 trạng thái (1 khóa = đỏ, 1 chờ đổi MK = vàng, quản trị = xanh) ' + JSON.stringify(bd));
  ok(await ev(() => [...document.querySelectorAll('#sfAcc .sf-badge--danger,#sfAcc .sf-badge--warning')].map(b => b.textContent.trim()).join('|')) === 'Đã khóa · chờ đổi mật khẩu|Đang hoạt động · chờ đổi mật khẩu', 'chữ huy hiệu trạng thái giữ nguyên câu cũ');
  ok(await q(M + ' [data-act=edit]') === 4 && await q(M + ' [data-act=reset]') === 4 && await q(M + ' [data-act=lock]') === 2 && await q(M + ' [data-act=unlock]') === 1, 'nút dòng: Sửa/Đặt lại MK mọi dòng, Khóa (2, trừ chính mình), Mở khóa (1)');
  ok(await q(M + ' [data-act=add]') === 1 && await q(M + ' [data-act=recovery]') === 1 && await q(M + ' .sf-btn--primary[data-act=add]') === 1, 'thanh nút: + Thêm tài khoản (chính) + Khóa khôi phục (quản trị)');
  /* khóa / mở khóa */
  const hien = (await P()).find(p => p.username === 'hien1');
  await page.click(M + ' [data-act=lock][data-id="' + hien.id + '"]'); await w(200);
  ok((await P()).find(p => p.username === 'hien1').active === false && await q(M + ' .sf-badge--danger') === 2 && await ev(id => document.activeElement.getAttribute('data-act') === 'unlock' && document.activeElement.getAttribute('data-id') === id, hien.id), 'Khóa: ghi đúng, huy hiệu đỏ, tiêu điểm sang nút Mở khóa của dòng đó');
  await page.click(M + ' [data-act=unlock][data-id="' + hien.id + '"]'); await w(200);
  ok((await P()).find(p => p.username === 'hien1').active === true && await q(M + ' .sf-badge--danger') === 1 && await ev(id => document.activeElement.getAttribute('data-act') === 'lock' && document.activeElement.getAttribute('data-id') === id, hien.id), 'Mở khóa: ghi đúng, tiêu điểm về nút Khóa');
  /* thêm: lỗi chung rồi thành công */
  await page.click(M + ' [data-act=add]'); await w(200);
  ok(await q(M + ' [data-form] form') === 1 && await ev(() => document.activeElement.closest('#sfAcc [data-form] form') !== null), 'Thêm: biểu mẫu hiện, tiêu điểm vào ô đầu');
  await page.click(M + ' form [type=submit]'); await w(300);
  ok(await q(M + ' [data-form] .sf-field__error:not([hidden])') === 3 && await ev(() => document.activeElement.name === 'full_name'), 'để trống: báo lỗi dưới 3 ô bắt buộc (chi tiết ở check-tai-khoan-bieu-mau)');
  for (const [n, v] of Object.entries({ full_name: 'Mai Thử', username: 'mai1', phone: '0900000009', password: 'tam12345' })) await page.fill(M + ' form [name=' + n + ']', v);
  await page.click(M + ' form [type=submit]'); await w(600);
  ok((await P()).some(p => p.username === 'mai1' && p.must_change_password) && await q(M + ' tbody tr') === 5 && await q(M + ' [data-form] form') === 0, 'thêm xong: ghi đúng (chờ đổi MK), bảng 5 dòng, biểu mẫu đóng');
  ok(await ev(() => document.activeElement.getAttribute('data-act') === 'add'), 'thêm xong: tiêu điểm về nút + Thêm tài khoản');
  /* sửa + hủy */
  await page.click(M + ' [data-act=edit] >> nth=0'); await w(200);
  ok(await ev(() => document.querySelector('#sfAcc form [name=full_name]').value.length > 0), 'Sửa: biểu mẫu điền sẵn');
  await page.click(M + ' [data-act=cancel]'); await w(150);
  ok(await q(M + ' [data-form] form') === 0 && await ev(() => document.activeElement.getAttribute('data-act') === 'add'), 'Hủy: đóng biểu mẫu, tiêu điểm về + Thêm tài khoản');
  const mai = (await P()).find(p => p.username === 'mai1');
  await page.click(M + ' [data-act=edit][data-id="' + mai.id + '"]'); await w(200);
  await page.fill(M + ' form [name=full_name]', 'Mai Đã Sửa'); await page.click(M + ' form [type=submit]'); await w(400);
  ok((await P()).find(p => p.username === 'mai1').full_name === 'Mai Đã Sửa' && (await page.textContent(M + ' tbody')).includes('Mai Đã Sửa') && await ev(id => document.activeElement.getAttribute('data-act') === 'edit' && document.activeElement.getAttribute('data-id') === id, mai.id), 'Sửa xong: ghi đúng, bảng cập nhật, tiêu điểm về nút Sửa của dòng');
  /* đặt lại mật khẩu */
  await page.click(M + ' [data-act=reset][data-id="' + mai.id + '"]'); await w(200);
  ok(/Mai Đã Sửa/.test(await page.textContent(M + ' [data-form] h3')) && await q(M + ' [data-form] [data-no-i18n]') === 1, 'Đặt lại MK: tiêu đề có tên (data-no-i18n)');
  await page.fill(M + ' form [name=password]', 'ab'); await page.click(M + ' form [type=submit]'); await w(300);
  ok(await ev(() => !document.getElementById('acc_passwordErr').hidden), 'mật khẩu quá ngắn: báo lỗi dưới ô');
  await page.fill(M + ' form [name=password]', 'moi12345'); await page.click(M + ' form [type=submit]'); await w(600);
  ok(await q(M + ' [data-form] form') === 0 && await ev(() => document.querySelector('#sfAcc [data-msg]').hidden), 'đặt lại xong: biểu mẫu đóng, lỗi cũ được xóa');
  /* hộp Khóa khôi phục mở trên hộp Tài khoản */
  await page.click(M + ' [data-act=recovery]'); await w(300);
  ok(await q('#sfRegen') === 1 && await q(M) === 1 && await ev(() => document.activeElement.closest('#sfRegen') !== null), 'Khóa khôi phục: hộp xác thực mở trên hộp Tài khoản, tiêu điểm trong hộp đó');
  ok(await ev(() => parseInt(getComputedStyle(document.getElementById('sfRegen')).zIndex) > parseInt(getComputedStyle(document.querySelector('.sf-modal')).zIndex)), 'hộp xác thực nằm trên hộp Tài khoản (z-index)');
  await page.keyboard.press('Tab'); await w(60); await page.keyboard.press('Tab'); await w(60); await page.keyboard.press('Tab'); await w(60);
  ok(await ev(() => document.activeElement.closest('#sfRegen') !== null), 'Tab (3 lần) vẫn ở trong hộp xác thực, không bị kéo về hộp Tài khoản');
  await page.keyboard.press('Escape'); await w(250);
  ok(await q('#sfRegen') === 0 && await q(M) === 1, 'Esc chỉ đóng hộp xác thực, hộp Tài khoản còn');
  /* đóng */
  await page.keyboard.press('Escape'); await w(250);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement === window.__op), 'Esc đóng hộp, mở khóa cuộn, tiêu điểm về mục menu Tài khoản');
  await page.click('[data-nav="taikhoan"]'); await w(300); await page.click(M + ' .sf-modal__header [data-act=close]'); await w(200);
  ok(await q(M) === 0, '✕ đóng');
  await page.click('[data-nav="taikhoan"]'); await w(300); await page.click(M + ' .sf-modal__footer [data-act=close]'); await w(200);
  ok(await q(M) === 0, 'nút Đóng đóng');
  await page.click('[data-nav="taikhoan"]'); await w(300); await ev(() => document.getElementById('sfAccBtn').click()); await w(150);
  ok(await q(M) === 1 && await q('.sf-modal') === 1, 'mở hai lần không nhân đôi hộp');
  /* kích thước */
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfAcc').getBoundingClientRect(), f = document.querySelector('#sfAcc .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }) && await ev(() => { const b = document.querySelector('#sfAcc .sf-modal__body'); return b.scrollHeight > b.clientHeight; }), '900×420: hộp vừa màn hình, thân tự cuộn, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfAcc .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: thân hộp không tràn ngang (bảng cuộn trong khung)');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  const sang = await ev(() => getComputedStyle(document.getElementById('sfAcc')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click('[data-nav="taikhoan"]'); await w(300);
  const toi = await ev(() => getComputedStyle(document.getElementById('sfAcc')).backgroundColor);
  ok(sang !== toi, 'tối: nền hộp đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await page.click('[data-nav="taikhoan"]'); await w(400);
  const th = await ev(() => [...document.querySelectorAll('#sfAcc th')].map(x => x.textContent.trim()));
  ok(th.join('|') === 'Full name|Username|Role|Status|Actions', 'English: đầu bảng (' + th.join(' · ') + ')');
  ok((await page.textContent(M + ' .sf-modal__title')).trim() === 'Accounts' && /Active/.test(await page.textContent(M + ' tbody')) && /Locked/.test(await page.textContent(M + ' tbody')), 'English: tiêu đề + huy hiệu trạng thái');
  ok(await ev(() => [...document.querySelectorAll('#sfAcc [data-no-i18n]')].map(x => x.textContent).join('|').includes('Hiền <b>x</b>')), 'English: dữ liệu người nhập giữ nguyên');
  const vi = await ev(() => [...document.querySelectorAll('#sfAcc button, #sfAcc .sf-badge, #sfAcc th')].map(x => x.textContent.trim() + (x.getAttribute('aria-label') || '')).filter(t => /[à-ỹ]/i.test(t)));
  ok(vi.length === 0, 'English: không còn chữ Việt ở nút / huy hiệu / đầu bảng ' + JSON.stringify(vi));
  await page.keyboard.press('Escape'); await w(200); await page.click('[data-shell-lang]'); await w(400);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
