#!/usr/bin/env node
/* 4.8.5 — học viên có tên trùng đúng một từ trong từ điển ("Sáng", "Tối", "Cao") không bị dịch ở English: bảng Học viên, Điểm danh, Bảng điểm.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-ten-trung.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  await page.evaluate(async () => {
    const c = SFIDES.db.client, lop = (await c.from('giao_ly_lop').select().eq('ten_lop', 'Rước Lễ 1').single()).data;
    await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'Sáng', lop_id: lop.id }, { ho_ten: 'Tối', lop_id: lop.id }, { ho_ten: 'Cao', lop_id: lop.id }]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(800);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]').catch(() => {}); await page.waitForTimeout(500);
  await page.click('[data-shell-lang]'); await page.waitForTimeout(500);
  await page.locator('#glClassList >> text=Rước Lễ 1').first().click().catch(() => {}); await page.waitForTimeout(900);
  const dem = await page.evaluate(() => {
    const r = {};
    for (const [k, sel] of [['hocvien', '#glStudentCard'], ['diemdanh', '#glAttendanceArea'], ['bangdiem', '#glGradeCard']]) {
      const root = document.querySelector(sel); if (!root) { r[k] = null; continue; }
      const w = document.createTreeWalker(root, NodeFilter.SHOW_TEXT); let giu = 0, dich = 0;
      for (let n; (n = w.nextNode());) { const t = n.nodeValue.trim(); if (['Sáng', 'Tối', 'Cao'].includes(t)) giu++; if (['Morning', 'Evening', 'Dark', 'Light', 'High'].includes(t)) dich++; }
      r[k] = { giu, dich };
    }
    return r;
  });
  console.log(JSON.stringify(dem));
  for (const k of Object.keys(dem)) ok(dem[k] && dem[k].giu >= 3 && dem[k].dich === 0, 'tên trùng từ điển giữ nguyên ở ' + k);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
