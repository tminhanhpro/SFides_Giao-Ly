#!/usr/bin/env node
/* 8.8.5 — Lớp Giáo Lý: không còn menu "Thao tác"; 4 nút Tạo/Phân công/Sửa/Xóa lớp nằm ngang bên phải ô chọn lớp (từ 768px), đúng thứ tự;
 * ô chọn lớp ≤ 210px; mỗi nút vẫn mở đúng hộp thoại cũ; đổi lớp không làm mất nút; cửa sổ hẹp dùng nút "+".
 *   NODE_PATH=<nơi-có-playwright> node tools/check-thao-tac.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.click('[data-nav="lop"]'); await w(1200);
  const hien = id => page.evaluate(i => { const e = document.getElementById(i); return !!e && e.getClientRects().length > 0; }, id);
  const hang = () => page.evaluate(() => {
    const s = document.getElementById('glClassSelect').getBoundingClientRect();
    return { selW: s.width, selTop: s.top, selRight: s.right, btn: ['glBtnCreateClass', 'glBtnAssignGLV', 'glBtnEditClass', 'glBtnDeleteClass'].map(i => { const e = document.getElementById(i); if (!e) return null; const r = e.getBoundingClientRect(); return { i, left: r.left, top: r.top, h: r.height }; }) };
  });
  ok(!(await page.locator('#glActionsMenuBtn').count()), 'không còn nút "Thao tác"');
  const h = await hang();
  ok(h.selW <= 211, 'ô chọn lớp thu còn ≤ 210px (đang ' + Math.round(h.selW) + 'px)');
  ok(h.btn.every(Boolean), 'đủ 4 nút (quản trị)');
  ok(h.btn.every(b => b && b.left >= h.selRight - 1), 'cả 4 nút nằm bên phải ô chọn lớp');
  ok(h.btn.every((b, i) => b && (!i || b.left > h.btn[i - 1].left)), 'thứ tự trái → phải: Tạo, Phân công, Sửa, Xóa');
  ok(h.btn.every(b => b && Math.abs(b.top + b.h / 2 - (h.selTop + 20)) < 40), 'cùng hàng với ô chọn lớp');
  await page.click('#glBtnCreateClass'); await w(300);
  ok(await page.locator('#ccTenLop').isVisible(), 'nút "Tạo Lớp Mới" mở hộp thoại tạo lớp');
  await page.keyboard.press('Escape'); await w(200);
  const sel = page.locator('#glClassSelect'), n = await sel.locator('option').count();
  if (n > 1) { await sel.selectOption({ index: 1 }); await w(500); ok((await hang()).btn.every(Boolean), 'đổi lớp: 4 nút vẫn còn'); }
  await page.setViewportSize({ width: 700, height: 800 }); await w(300);
  ok(!(await hien('glBtnCreateClass')) && await hien('glBtnActionsFab'), 'cửa sổ hẹp (<768px): ẩn 4 nút, hiện nút "+"');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
