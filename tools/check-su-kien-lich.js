#!/usr/bin/env node
/* 7.2a — Sự Kiện: lịch tháng: hôm nay nổi bật, cuối tuần, chip màu theo loại, mở chi tiết bằng chuột/phím, 900 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-lich.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, n = new Date();
    const at = d => { const t = new Date(n.getFullYear(), n.getMonth(), d, 8, 0, 0); return t.toISOString(); };
    const L = [['Hôm nay', n.getDate(), 'cam_trai'], ['Ngày 2 A', 2, 'van_nghe'], ['Ngày 2 B', 2, 'bac_ai'], ['Ngày 20 dài', 20, 'khac']];
    for (const [ten, d, loai] of L) await c.from('giao_ly_su_kien').insert({ ten, loai, trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: at(d) });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  await page.click('#skBtnCalToggle'); await w(400);
  const q = s => page.locator(s).count();
  ok(await q('#skListBody .sk-cal') === 1 && await q('#skListBody .grid.grid-cols-7') === 1, 'lịch hiện, lưới 7 cột');
  ok(await q('.sk-cal__dow') === 7 && await q('.sk-cal__dow--we') === 2, '7 tên thứ, 2 cột cuối tuần (CN, T7)');
  const n = new Date(), dim = new Date(n.getFullYear(), n.getMonth() + 1, 0).getDate();
  ok(await q('.sk-cal__day') === dim, 'đủ ' + dim + ' ô ngày');
  ok(await q('.sk-cal__day--today') === 1 && await page.locator('.sk-cal__day--today .sk-cal__num').textContent().then(t => +t === n.getDate()), 'đúng 1 ô "hôm nay" ' + n.getDate());
  ok(await page.getAttribute('.sk-cal__day--today', 'aria-current') === 'date', 'ô hôm nay có aria-current=date');
  const nb = await page.evaluate(() => { const t = document.querySelector('.sk-cal__day--today .sk-cal__num'), o = [...document.querySelectorAll('.sk-cal__day:not(.sk-cal__day--today) .sk-cal__num')][0]; return [getComputedStyle(t).backgroundColor, getComputedStyle(o).backgroundColor]; });
  ok(nb[0] !== nb[1] && nb[1] === 'rgba(0, 0, 0, 0)', 'số hôm nay nằm trong vòng tròn tô màu ' + nb);
  const we = await page.evaluate(() => { const d = [...document.querySelectorAll('.sk-cal__day')]; const a = d.find(x => x.classList.contains('sk-cal__day--we')), b = d.find(x => !x.classList.contains('sk-cal__day--we') && !x.classList.contains('sk-cal__day--today')); return [getComputedStyle(a).backgroundColor, getComputedStyle(b).backgroundColor]; });
  ok(we[0] !== we[1], 'ô cuối tuần nền khác ngày thường ' + we);
  ok(await q('#skListBody div.sk-card.sk-cal__ev') === 4 && await q('#skListBody article.sk-card') === 0, '4 chip (div), không lẫn thẻ danh sách');
  const ev = await page.evaluate(() => [...document.querySelectorAll('.sk-cal__ev')].map(e => { const s = getComputedStyle(e); return { t: e.textContent, bg: s.backgroundColor, bl: s.borderLeftWidth, sh: s.boxShadow !== 'none', fs: s.fontSize, ov: s.overflow, ti: e.getAttribute('tabindex') }; }));
  ok(ev.every(e => e.bl === '0px' && e.sh && e.ti === '0' && e.ov === 'hidden' && parseFloat(e.fs) >= 12), 'chip: vạch bằng bóng trong, ≥12px, focus được');
  ok(new Set(ev.map(e => e.bg)).size >= 3, 'chip khác loại khác màu nền: ' + new Set(ev.map(e => e.bg)).size + ' màu');
  ok(await page.locator('.sk-cal__day', { has: page.locator('.sk-cal__ev') }).filter({ hasText: 'Ngày 2 A' }).locator('.sk-cal__ev').count() === 2, 'ngày có 2 hoạt động: xếp chồng 2 chip');
  /* mở chi tiết bằng chuột và bàn phím */
  await page.locator('.sk-cal__ev', { hasText: 'Ngày 20 dài' }).click(); await w(900);
  ok(await q('#skBtnBack') === 1, 'bấm chip → mở chi tiết'); await page.click('#skBtnBack'); await w(900);
  ok(await q('#skListBody .sk-cal') === 1, 'quay lại: vẫn dạng lịch');
  await page.locator('.sk-cal__ev', { hasText: 'Hôm nay' }).focus(); await page.keyboard.press('Enter'); await w(900);
  ok(await q('#skBtnBack') === 1, 'Enter trên chip → mở chi tiết'); await page.click('#skBtnBack'); await w(900);
  /* 900 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skListView'); return [e.scrollWidth, e.clientWidth]; });
  ok(l[0] <= l[1] + 1, '900px: không tràn ngang ' + l);
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => ({ cal: getComputedStyle(document.querySelector('.sk-cal')).backgroundColor, day: getComputedStyle(document.querySelector('.sk-cal__day')).backgroundColor, tx: getComputedStyle(document.querySelector('.sk-cal__ev')).color }));
  ok(d.cal !== 'rgb(255, 255, 255)' && d.day !== 'rgb(255, 255, 255)' && d.tx !== 'rgb(30, 41, 59)', 'chế độ tối: nền lịch, ô ngày, chữ chip đổi màu ' + JSON.stringify(d));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(500);
  const en = await page.evaluate(() => ({ ti: document.querySelector('.sk-cal__title').textContent.trim(), ev: [...document.querySelectorAll('.sk-cal__ev')].map(e => e.textContent), dow: [...document.querySelectorAll('.sk-cal__dow')].map(e => e.textContent) }));
  ok(/^Month \d+\/\d+$/.test(en.ti), 'English: tiêu đề "' + en.ti + '"');
  ok(en.ev.includes('Hôm nay') && en.ev.includes('Ngày 20 dài'), 'English: tên hoạt động giữ nguyên');
  ok(en.dow.join(' ') === 'Sun Mon Tue Wed Thu Fri Sat', 'English: tên thứ → ' + en.dow.join(' '));
  await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
