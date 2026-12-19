#!/usr/bin/env node
/* 7.1c — Sự Kiện: thanh tiến độ trên thẻ: tỉ lệ đúng, đổi màu đầy/vượt, ẩn khi mẫu số 0, aria, tối, English, 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-tien-do.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(23, 59, 0, 0); const iso = t.toISOString();
    const hv = []; for (let i = 0; i < 5; i++) hv.push((await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'HV ' + i }).select().single()).data.id);
    const sk = async (ten, tt, si) => (await c.from('giao_ly_su_kien').insert({ ten, loai: 'khac', trang_thai: tt, thoi_gian_bat_dau: iso, si_so_du_kien: si }).select().single()).data.id;
    const tv = async (id, n, comat) => { for (let i = 0; i < n; i++) await c.from('giao_ly_su_kien_thanh_vien').insert({ su_kien_id: id, hoc_vien_id: hv[i], trang_thai: i < comat ? 'co_mat' : 'dang_ky' }); };
    await tv(await sk('KH 3 trên 4', 'lap_ke_hoach', 4), 3, 0);      // 75 %
    await tv(await sk('DK vượt', 'mo_dang_ky', 4), 5, 0);            // 125 %
    await tv(await sk('DK đầy', 'mo_dang_ky', 5), 5, 0);             // 100 %
    await tv(await sk('Đang 2 trên 4', 'dang_dien_ra', null), 4, 2); // 50 %
    await sk('Đang trống', 'dang_dien_ra', null);                    // mẫu số 0
    await sk('KH không sĩ số', 'lap_ke_hoach', null);                // mẫu số 0
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const tin = ten => page.evaluate(t => { const a = [...document.querySelectorAll('#skListBody article.sk-card')].find(x => x.querySelector('.sk-card__title').textContent.trim() === t); if (!a) return null; const b = a.querySelector('.sk-bar'); return { co: !!b, pct: b && b.dataset.pct, now: b && b.getAttribute('aria-valuenow'), w: b && a.querySelector('.sk-bar__fill').style.width, cls: b && b.className, lab: b && document.getElementById(b.getAttribute('aria-labelledby')).textContent.trim(), txt: b && a.querySelector('.sk-card__pct').textContent.trim() }; }, ten);
  const a = await tin('KH 3 trên 4'), v = await tin('DK vượt'), d = await tin('DK đầy'), g = await tin('Đang 2 trên 4'), tr = await tin('Đang trống'), ks = await tin('KH không sĩ số');
  ok(a && a.co && a.pct === '75' && a.w === '75%' && a.txt === '75%', 'Kế hoạch 3/4 → 75 % ' + JSON.stringify(a));
  ok(v && v.pct === '125' && v.w === '100%' && v.now === '100' && /sk-bar--over/.test(v.cls) && v.txt === '125%', 'Vượt sĩ số 5/4 → 125 %, thanh dừng 100 %, màu cam ' + JSON.stringify(v));
  ok(d && d.pct === '100' && /sk-bar--full/.test(d.cls), 'Đủ 5/5 → 100 %, màu xanh lá');
  ok(g && g.pct === '50' && /Đã điểm danh: 2\/4 em/.test(g.lab), 'Đang diễn ra: điểm danh 2/4 → 50 % ' + JSON.stringify(g));
  ok(tr && !tr.co && ks && !ks.co, 'Mẫu số 0 (không ai / không có sĩ số dự kiến) → không vẽ thanh');
  ok(a.lab === 'Sĩ số: 3/4 em', 'thanh được gắn nhãn bằng dòng chân thẻ: ' + a.lab);
  const sz = await page.evaluate(() => { const b = document.querySelector('.sk-bar'), r = b.getBoundingClientRect(), s = getComputedStyle(b); return { h: r.height, br: s.borderRadius, ov: s.overflow, rl: b.getAttribute('role') }; });
  ok(sz.h === 8 && sz.rl === 'progressbar' && sz.ov === 'hidden', 'thanh cao 8px, bo tròn, role=progressbar ' + JSON.stringify(sz));
  const mau = await page.evaluate(() => { const f = n => getComputedStyle(document.querySelector('.sk-bar' + n + ' .sk-bar__fill')).backgroundColor; return { mac: f(':not(.sk-bar--full):not(.sk-bar--over)'), full: f('.sk-bar--full'), over: f('.sk-bar--over') }; });
  ok(new Set(Object.values(mau)).size === 3, '3 màu khác nhau: thường / đầy / vượt ' + JSON.stringify(mau));
  ok(await page.evaluate(() => [...document.querySelectorAll('article.sk-card')].every(x => x.querySelector('.sk-card__foot').getBoundingClientRect().bottom <= x.getBoundingClientRect().bottom + 1)), 'chân thẻ không bị đẩy ra ngoài thẻ');
  /* thẻ vẫn mở được */
  await page.locator('article.sk-card').first().click(); await w(900);
  ok(await page.locator('#skBtnBack').count() === 1, 'bấm thẻ có thanh → vẫn mở chi tiết'); await page.click('#skBtnBack'); await w(800);
  /* 900 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skListView'); return [e.scrollWidth, e.clientWidth]; });
  ok(l[0] <= l[1] + 1, '900px: không tràn ngang ' + l); await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const tk = await page.evaluate(() => { const b = document.querySelector('.sk-bar'); return [getComputedStyle(b).backgroundColor, getComputedStyle(b.firstElementChild).backgroundColor]; });
  ok(tk[0] !== 'rgb(241, 245, 249)' && tk[0] !== tk[1], 'chế độ tối: nền thanh và phần đầy đổi màu và khác nhau ' + tk);
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(500);
  const en = await page.evaluate(() => { const b = document.querySelector('.sk-bar'); return { lab: document.getElementById(b.getAttribute('aria-labelledby')).textContent.trim(), txt: [...document.querySelectorAll('.sk-card__pct')].map(x => x.textContent.trim()) }; });
  ok(/^(Size: \d+\/\d+|Checked in: \d+\/\d+|Registered: \d+)$/.test(en.lab), 'English: nhãn thanh đã dịch → ' + en.lab);
  ok(en.txt.length === 4 && en.txt.every(x => /^\d+%$/.test(x)), 'English: phần trăm giữ nguyên ' + en.txt);
  await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
