#!/usr/bin/env node
/* 5.1 — ô chọn lớp thả xuống: đổi lớp bằng ô chọn đổi đúng nội dung, nút [data-gl-tab] cũ vẫn có (ẩn) và vẫn đổi được lớp,
 * lựa chọn được nhớ khi tải lại, tên lớp trùng từ điển ("Sáng") không bị dịch ở English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-chon-lop.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Sáng', thu_tu: 3 }).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'Phạm Văn Sáng Lớp Hai', lop_id: l2.id }]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(700);

  const so = await page.evaluate(() => ({
    opts: [...document.querySelectorAll('#glClassSelect option')].map(o => o.textContent),
    leg: document.querySelectorAll('#glTabsLegacy [data-gl-tab]').length,
    legAn: !!document.querySelector('#glTabsLegacy') && document.querySelector('#glTabsLegacy').getClientRects().length === 0,
    cu: window.__glLop && window.__glLop.ten_lop
  }));
  console.log(JSON.stringify(so));
  ok(so.opts.length === 3, 'ô chọn lớp có đủ 3 lớp');
  ok(so.leg === 3 && so.legAn, '3 nút [data-gl-tab] cũ còn nguyên và đang ẩn');
  ok(await page.locator('#glClassSelect').isVisible(), 'ô chọn lớp hiển thị');

  const hv = () => page.locator('#glStudentCard').innerText();
  ok(!/Sáng Lớp Hai/.test(await hv()) || so.cu === 'Sáng', 'danh sách học viên theo lớp đang chọn');
  await page.selectOption('#glClassSelect', { label: 'Sáng' }); await page.waitForTimeout(800);
  ok((await page.evaluate(() => window.__glLop.ten_lop)) === 'Sáng', 'chọn "Sáng" → __glLop đổi');
  ok(/Phạm Văn Sáng Lớp Hai/.test(await hv()), 'bảng học viên đổi theo lớp mới');
  ok(/Lớp đang chọn:\s*Sáng/.test(await page.locator('#glTabsBar').innerText()), 'dòng "Lớp đang chọn" đổi theo');
  await page.selectOption('#glClassSelect', { label: 'Rước Lễ 1' }); await page.waitForTimeout(800);
  ok(/Nguyễn Văn A/.test(await hv()) && !/Sáng Lớp Hai/.test(await hv()), 'chọn lại lớp đầu → học viên lớp đầu');

  /* nút cũ vẫn điều khiển được (mã gọi .click() như trước) */
  await page.evaluate(() => { const b = [...document.querySelectorAll('#glTabsLegacy [data-gl-tab]')].find(x => x.textContent === 'Sáng'); b.click(); });
  await page.waitForTimeout(800);
  ok((await page.locator('#glClassSelect').inputValue()) === (await page.evaluate(() => String(window.__glLop.id))), 'bấm nút cũ → ô chọn cập nhật theo');

  /* nhớ lựa chọn khi tải lại */
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(700);
  ok((await page.evaluate(() => window.__glLop.ten_lop)) === 'Sáng', 'tải lại vẫn nhớ lớp đã chọn');

  /* English: tên lớp "Sáng" giữ nguyên */
  await page.click('[data-shell-lang]'); await page.waitForTimeout(600);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await page.waitForTimeout(600); }
  const en = await page.evaluate(() => ({ opts: [...document.querySelectorAll('#glClassSelect option')].map(o => o.textContent), lb: document.querySelector('label[for=glClassSelect]').textContent }));
  console.log(JSON.stringify(en));
  ok(en.opts.includes('Sáng') && !en.opts.includes('Light'), 'English: tên lớp "Sáng" không bị dịch thành "Light"');
  ok(en.lb === 'Catechism Classes' || /Catechism/.test(en.lb), 'English: nhãn ô chọn được dịch (' + en.lb + ')');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
