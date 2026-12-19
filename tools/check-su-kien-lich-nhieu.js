#!/usr/bin/env node
/* 7.2c — lịch Sự Kiện: ngày nhiều hoạt động: tối đa 3 chip + "+N nữa", mở/thu gọn, bàn phím, giữ tiêu điểm, lọc, tối, English, 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-lich-nhieu.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, n = new Date(), at = (k, d, h) => new Date(n.getFullYear(), n.getMonth() + k, d, h, 0, 0).toISOString();
    const L = [['Ngày 5 a', 5], ['Ngày 5 b', 5], ['Ngày 5 c', 5], ['Ngày 5 d', 5], ['Ngày 5 e', 5], ['Ngày 6 a', 6], ['Ngày 6 b', 6], ['Ngày 6 c', 6]];
    let h = 7; for (const [ten, d] of L) await c.from('giao_ly_su_kien').insert({ ten, loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: at(0, d, h++) });
    await c.from('giao_ly_su_kien').insert({ ten: 'Tháng sau 1', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: at(1, 5, 9) });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  await page.click('#skBtnCalToggle'); await w(400);
  const q = s => page.locator(s).count();
  const day = n => page.locator('.sk-cal__day', { has: page.locator('.sk-cal__num', { hasText: new RegExp('^' + n + '$') }) });
  ok(await day(5).locator('.sk-cal__ev').count() === 3, 'ngày có 5 hoạt động → hiện 3 chip');
  const m5 = day(5).locator('.sk-cal__more');
  ok(await m5.count() === 1 && (await m5.textContent()).trim() === '+2 nữa' && await m5.getAttribute('aria-expanded') === 'false', 'nút "+2 nữa", aria-expanded=false');
  ok(await day(6).locator('.sk-cal__ev').count() === 3 && await day(6).locator('.sk-cal__more').count() === 0, 'ngày có đúng 3 → hiện đủ, không có nút');
  ok(await q('.sk-cal__more') === 1, 'chỉ 1 ngày có nút');
  /* mở */
  await m5.click(); await w(250);
  ok(await day(5).locator('.sk-cal__ev').count() === 5, 'bấm "+2 nữa" → hiện đủ 5 chip');
  ok((await day(5).locator('.sk-cal__more').textContent()).trim() === 'Thu gọn' && await day(5).locator('.sk-cal__more').getAttribute('aria-expanded') === 'true', 'nút đổi thành "Thu gọn", aria-expanded=true');
  ok(await page.evaluate(() => document.activeElement.classList.contains('sk-cal__more')), 'tiêu điểm vẫn ở nút (bàn phím)');
  ok(await q('#skListBody .sk-cal__day') > 0 && await page.evaluate(() => { const e = document.getElementById('skListView'); return e.scrollWidth <= e.clientWidth + 1; }), 'mở ra không làm lịch tràn ngang');
  /* thu gọn bằng bàn phím */
  await page.keyboard.press('Enter'); await w(250);
  ok(await day(5).locator('.sk-cal__ev').count() === 3 && (await day(5).locator('.sk-cal__more').textContent()).trim() === '+2 nữa', 'Enter → thu gọn lại 3 chip');
  await page.keyboard.press('Space'); await w(250);
  ok(await day(5).locator('.sk-cal__ev').count() === 5, 'Space → mở lại');
  /* chip trong phần mở vẫn mở chi tiết */
  await day(5).locator('.sk-cal__ev', { hasText: 'Ngày 5 e' }).click(); await w(900);
  ok(await q('#skBtnBack') === 1, 'chip thứ 5 (phần mở rộng) → mở chi tiết'); await page.click('#skBtnBack'); await w(900);
  ok(await q('#skListBody .sk-cal') === 1, 'quay lại vẫn dạng lịch');
  /* nút "+N" không mở chi tiết */
  await page.click('#skBtnCalToggle'); await w(200); await page.click('#skBtnCalToggle'); await w(300);
  ok(await day(5).locator('.sk-cal__ev').count() === 3, 'tắt/bật dạng lịch → thu gọn lại');
  await day(5).locator('.sk-cal__more').click(); await w(250);
  ok(await page.evaluate(() => document.getElementById('skDetailView').classList.contains('hidden')) && await q('#skListBody .sk-cal') === 1, 'bấm nút "+N nữa" không mở chi tiết nhầm (chi tiết vẫn ẩn, lịch còn)');
  /* chuyển tháng giữ trạng thái từng ngày */
  await page.click('#skCalNext'); await w(250); await page.click('#skCalPrev'); await w(250);
  ok(await day(5).locator('.sk-cal__ev').count() === 5, 'đổi tháng rồi quay lại: ngày đã mở vẫn mở');
  /* lọc: còn ≤ 3 → hết nút */
  await page.fill('#skFilterQ', 'Ngày 5 a'); await w(300);
  ok(await q('.sk-cal__more') === 0 && await q('.sk-cal__ev') === 1, 'lọc còn 1 hoạt động → không còn nút');
  await page.fill('#skFilterQ', ''); await w(300);
  /* 900 px + chữ */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const e = document.getElementById('skListView'); return e.scrollWidth <= e.clientWidth + 1; }), '900px: không tràn ngang');
  const f = await page.evaluate(() => { const b = document.querySelector('.sk-cal__more'); return [parseFloat(getComputedStyle(b).fontSize), b.getBoundingClientRect().height]; });
  ok(f[0] >= 12 && f[1] >= 20, 'nút cỡ chữ ≥12px, cao ≥20px ' + f);
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const col = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-cal__more')).color);
  ok(col !== 'rgb(30, 58, 138)', 'chế độ tối: màu nút đổi ' + col);
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(500);
  await page.click('#skBtnCalToggle'); await w(200); await page.click('#skBtnCalToggle'); await w(400);
  const en1 = (await page.locator('.sk-cal__more').textContent()).trim();
  await page.locator('.sk-cal__more').click(); await w(300);
  const en2 = (await page.locator('.sk-cal__more').textContent()).trim();
  ok(en1 === '+2 more' && en2 === 'Show less', 'English: "' + en1 + '" / "' + en2 + '"');
  await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
