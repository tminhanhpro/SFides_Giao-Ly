#!/usr/bin/env node
/* 7.2b — lịch Sự Kiện: chuyển tháng trước/sau/hôm nay, qua năm, lọc theo tháng, bàn phím, tối, English, 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-lich-thang.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, n = new Date();
    const at = (k, d) => new Date(n.getFullYear(), n.getMonth() + k, d, 8, 0, 0).toISOString();
    for (const [ten, k, d] of [['Tháng này', 0, 10], ['Tháng trước X', -1, 5], ['Tháng sau Y', 1, 12], ['Hai tháng sau Z', 2, 3]]) await c.from('giao_ly_su_kien').insert({ ten, loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: at(k, d) });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  await page.click('#skBtnCalToggle'); await w(400);
  const q = s => page.locator(s).count(), tit = () => page.textContent('.sk-cal__title').then(t => t.trim()), evs = () => page.evaluate(() => [...document.querySelectorAll('.sk-cal__ev')].map(e => e.textContent));
  const n = new Date(), tt = k => { const d = new Date(n.getFullYear(), n.getMonth() + k, 1); return 'Tháng ' + (d.getMonth() + 1) + '/' + d.getFullYear(); };
  ok(await tit() === tt(0) && (await evs()).join() === 'Tháng này', 'mặc định: ' + tt(0) + ' · chỉ chip tháng này');
  ok(await page.isDisabled('#skCalToday') && await q('.sk-cal__day--today') === 1, '"Hôm nay" tắt; ô hôm nay có');
  await page.click('#skCalNext'); await w(250);
  ok(await tit() === tt(1) && (await evs()).join() === 'Tháng sau Y', 'bấm Tháng sau → ' + tt(1) + ' · chip tháng sau');
  ok(!(await page.isDisabled('#skCalToday')) && await q('.sk-cal__day--today') === 0, '"Hôm nay" bật; không tô hôm nay ở tháng khác');
  ok(await page.evaluate(() => document.activeElement.id) === 'skCalNext', 'tiêu điểm bàn phím giữ ở nút vừa bấm');
  const dim = new Date(n.getFullYear(), n.getMonth() + 2, 0).getDate();
  ok(await q('.sk-cal__day') === dim, 'số ô ngày đúng tháng sau (' + dim + ')');
  await page.click('#skCalNext'); await w(250);
  ok(await tit() === tt(2) && (await evs()).join() === 'Hai tháng sau Z', 'tiến tiếp → ' + tt(2));
  await page.click('#skCalToday'); await w(250);
  ok(await tit() === tt(0) && await page.isDisabled('#skCalToday') && await page.evaluate(() => document.activeElement.id) === 'skCalNext', 'bấm Hôm nay → về ' + tt(0) + ', tiêu điểm chuyển sang nút Tháng sau (nút Hôm nay vừa tắt)');
  await page.click('#skCalPrev'); await w(250);
  ok(await tit() === tt(-1) && (await evs()).join() === 'Tháng trước X', 'bấm Tháng trước → ' + tt(-1));
  /* qua năm */
  for (let i = 0; i < 12; i++) await page.click('#skCalPrev');
  await w(250);
  ok(await tit() === tt(-13), 'lùi 12 tháng nữa (qua năm) → ' + tt(-13) + ' · thấy: ' + await tit());
  await page.click('#skCalToday'); await w(250);
  /* bàn phím */
  await page.focus('#skCalNext'); await page.keyboard.press('Enter'); await w(250);
  ok(await tit() === tt(1), 'Enter trên nút Tháng sau → ' + tt(1));
  await page.keyboard.press('Space'); await w(250);
  ok(await tit() === tt(2), 'Space trên nút Tháng sau → ' + tt(2));
  /* chi tiết rồi quay lại: giữ tháng? (quay lại vẽ lại danh sách) */
  await page.locator('.sk-cal__ev').first().click(); await w(900);
  ok(await q('#skBtnBack') === 1, 'chip ở tháng khác vẫn mở được chi tiết'); await page.click('#skBtnBack'); await w(900);
  ok(await q('#skListBody .sk-cal') === 1 && await q('#skCalPrev') === 1, 'quay lại: vẫn dạng lịch có nút chuyển tháng');
  /* lọc áp lên mọi tháng */
  await page.click('#skCalToday'); await w(200); await page.click('#skCalNext'); await w(250);
  await page.fill('#skFilterQ', 'zzz-khong-co'); await w(300);
  ok((await evs()).length === 0 && await tit() === tt(1), 'lọc không khớp: tháng sau không còn chip, vẫn ở ' + tt(1));
  await page.fill('#skFilterQ', ''); await w(300);
  /* tắt rồi bật lại lịch → về tháng hiện tại */
  await page.click('#skBtnCalToggle'); await w(300); await page.click('#skBtnCalToggle'); await w(300);
  ok(await tit() === tt(0), 'tắt/bật dạng lịch → về tháng hiện tại');
  /* 900 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skListView'); return [e.scrollWidth, e.clientWidth]; });
  ok(l[0] <= l[1] + 1, '900px: không tràn ngang ' + l);
  const bx = await page.evaluate(() => ['skCalPrev', 'skCalNext', 'skCalToday'].map(i => { const r = document.getElementById(i).getBoundingClientRect(); return [Math.round(r.width), Math.round(r.height)]; }));
  ok(bx.every(b => b[1] >= 28 && b[0] >= 28), 'nút đủ lớn để bấm: ' + JSON.stringify(bx));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => ({ b: getComputedStyle(document.getElementById('skCalToday')).backgroundColor, t: getComputedStyle(document.querySelector('.sk-cal__title')).color }));
  ok(d.t !== 'rgb(30, 58, 138)', 'chế độ tối: tiêu đề tháng đổi màu ' + JSON.stringify(d));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(500);
  const en = await page.evaluate(() => ({ p: document.getElementById('skCalPrev').getAttribute('aria-label'), nx: document.getElementById('skCalNext').getAttribute('aria-label'), td: document.getElementById('skCalToday').textContent.trim(), ti: document.querySelector('.sk-cal__title').textContent.trim() }));
  ok(en.p === 'Previous month' && en.nx === 'Next month' && en.td === 'Today' && /^Month \d+\/\d+$/.test(en.ti), 'English: ' + JSON.stringify(en));
  await page.click('#skCalNext'); await w(300);
  ok(/^Month \d+\/\d+$/.test(await tit()), 'English: sau khi chuyển tháng tiêu đề vẫn dịch ' + await tit());
  await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
