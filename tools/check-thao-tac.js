#!/usr/bin/env node
/* 5.4 — menu "Thao tác": 4 nút cũ ẩn nhưng còn id; mở menu thấy đủ 4 mục; mỗi mục mở đúng hộp thoại cũ (tạo lớp lưu được, sửa lớp lưu được);
 * bàn phím; bấm ngoài đóng; đổi lớp không làm mất menu; English + tối; cửa sổ 900px; cửa sổ hẹp dùng nút "+".
 *   NODE_PATH=<nơi-có-playwright> node tools/check-thao-tac.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.click('[data-nav="lop"]'); await w(1200);
  const hien = id => page.evaluate(i => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0; }, id);
  const items = () => page.evaluate(() => [...document.querySelectorAll('#glActionsMenu [data-gl-act]')].map(b => b.getAttribute('data-gl-act')));

  ok(await hien('glActionsMenuBtn'), 'nút "Thao tác" hiện (quản trị, 1280px)');
  const ids = ['glBtnCreateClass', 'glBtnAssignGLV', 'glBtnEditClass', 'glBtnDeleteClass'];
  const co = await page.evaluate(I => I.map(i => !!document.getElementById(i)), ids);
  ok(co.every(Boolean), '4 nút cũ vẫn có trong DOM đúng id');
  ok(!(await Promise.all(ids.map(hien))).some(Boolean), '4 nút cũ đều ẩn');
  ok((await page.getAttribute('#glActionsMenuBtn', 'aria-expanded')) === 'false' && await page.locator('#glActionsMenu').isHidden(), 'ban đầu menu đóng');

  await page.click('#glActionsMenuBtn'); await w(150);
  ok((await items()).join() === ids.join(), 'mở menu: đủ 4 mục đúng thứ tự ' + (await items()).join());
  ok((await page.getAttribute('#glActionsMenuBtn', 'aria-expanded')) === 'true', 'aria-expanded=true khi mở');
  ok((await page.locator('#glActionsMenu .sf-menu__item--danger').count()) === 1, 'chỉ mục Xóa Lớp màu nguy hiểm');
  ok(!(await page.locator('#glActionsMenu .sf-menu__item span').allTextContents()).some(t => /^[^\p{L}\p{N}]/u.test(t)), 'nhãn mục menu không còn biểu tượng emoji/dấu + thừa');
  await page.mouse.click(5, 5); await w(150);
  ok(await page.locator('#glActionsMenu').isHidden(), 'bấm ra ngoài → đóng menu');

  /* bàn phím */
  await page.focus('#glActionsMenuBtn'); await page.keyboard.press('ArrowDown'); await w(150);
  ok((await page.evaluate(() => document.activeElement.getAttribute('data-gl-act'))) === 'glBtnCreateClass', '↓ trên nút → mở và focus mục đầu');
  await page.keyboard.press('End'); ok((await page.evaluate(() => document.activeElement.getAttribute('data-gl-act'))) === 'glBtnDeleteClass', 'End → mục cuối');
  await page.keyboard.press('ArrowDown'); ok((await page.evaluate(() => document.activeElement.getAttribute('data-gl-act'))) === 'glBtnCreateClass', '↓ ở mục cuối quay về mục đầu');
  await page.keyboard.press('ArrowUp'); ok((await page.evaluate(() => document.activeElement.getAttribute('data-gl-act'))) === 'glBtnDeleteClass', '↑ ở mục đầu về mục cuối');
  await page.keyboard.press('Escape'); await w(100);
  ok(await page.locator('#glActionsMenu').isHidden() && (await page.evaluate(() => document.activeElement.id)) === 'glActionsMenuBtn', 'Esc → đóng và trả focus về nút');

  /* Tạo lớp qua menu */
  const soLop = () => page.evaluate(() => SFIDES.db.table('giao_ly_lop').length);
  const n0 = await soLop();
  await page.click('#glActionsMenuBtn'); await page.click('[data-gl-act="glBtnCreateClass"]'); await w(300);
  ok(await page.locator('#ccTenLop').isVisible() && await page.locator('#glActionsMenu').isHidden(), 'mục "Tạo lớp" đóng menu và mở hộp thoại tạo lớp');
  await page.fill('#ccTenLop', 'Lớp Menu'); await page.click('#ccSubmit'); await w(1200);
  ok((await soLop()) === n0 + 1, 'tạo lớp qua menu → thêm đúng 1 lớp');

  /* thanh được vẽ lại khi đổi lớp: menu vẫn dùng được */
  await page.selectOption('#glClassSelect', { label: 'Lớp Menu' }); await w(900);
  ok(await hien('glActionsMenuBtn') && await page.locator('#glActionsMenu').isHidden(), 'đổi lớp: nút Thao tác vẫn có, menu đóng');
  await page.click('#glActionsMenuBtn'); ok((await items()).length === 4, 'sau khi đổi lớp mở menu vẫn đủ 4 mục (gồm Sửa Lớp)');
  await page.click('[data-gl-act="glBtnEditClass"]'); await w(300);
  ok(await page.locator('#ecTenLop').isVisible(), 'mục "Sửa lớp" mở hộp thoại sửa');
  await page.fill('#ecTenLop', 'Lớp Menu Sửa'); await page.click('#ecSubmit'); await w(1200);
  ok(await page.evaluate(() => SFIDES.db.table('giao_ly_lop').some(l => l.ten_lop === 'Lớp Menu Sửa')), 'sửa lớp qua menu lưu đúng');

  /* phân công + xóa: chỉ cần mở đúng hộp thoại */
  await page.click('#glActionsMenuBtn'); await page.click('[data-gl-act="glBtnAssignGLV"]'); await w(500);
  ok(await page.locator('#agSave').count() > 0, 'mục "Phân công GLV" mở hộp thoại phân công');
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200);
  await page.click('#glActionsMenuBtn'); await page.click('[data-gl-act="glBtnDeleteClass"]'); await w(400);
  ok(await page.locator('#dcConfirm').isVisible(), 'mục "Xóa lớp" mở hộp thoại xác nhận xóa');
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200);

  /* English + tối + 900px + cửa sổ hẹp */
  await page.click('[data-shell-lang]'); await w(700);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  ok(/^Actions/.test((await page.textContent('#glActionsMenuBtn')).trim()), 'English: nút = "Actions"');
  await page.click('#glActionsMenuBtn'); await w(200);
  const en = await page.locator('#glActionsMenu .sf-menu__item span').allTextContents();
  console.log(JSON.stringify(en));
  ok(en.length === 4 && !en.some(t => /[ạảãàáâăèéêìíòóôõùúýđ]/i.test(t)), 'English: 4 mục menu đã dịch');
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => { const m = getComputedStyle(document.getElementById('glActionsMenu')), t = getComputedStyle(document.querySelector('#glActionsMenu .sf-menu__item')); return { bg: m.backgroundColor, fg: t.color }; });
  ok(d.bg !== d.fg, 'chế độ tối: nền menu khác màu chữ ' + JSON.stringify(d));
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const box = await page.evaluate(() => { const r = document.getElementById('glActionsMenu').getBoundingClientRect(); return { l: r.left, r: r.right, w: innerWidth }; });
  ok(box.l >= 0 && box.r <= box.w, '900px: menu nằm trọn trong cửa sổ');
  await page.setViewportSize({ width: 700, height: 800 }); await w(300);
  ok(!(await hien('glActionsMenuBtn')) && await hien('glBtnActionsFab'), 'cửa sổ hẹp (<768px): ẩn nút Thao tác, hiện nút "+"');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
