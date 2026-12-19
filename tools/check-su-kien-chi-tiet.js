#!/usr/bin/env node
/* 7.3a — Sự Kiện: đầu trang chi tiết + thanh tab: huy hiệu, vạch màu, nút, 5 tab (chuột/bàn phím/aria), tối, English, 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-chi-tiet.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    await c.from('giao_ly_su_kien').insert({ ten: 'Cắm trại hè', loai: 'cam_trai', trang_thai: 'dang_dien_ra', dia_diem: 'Núi Dinh', thoi_gian_bat_dau: t.toISOString() });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  await page.locator('article.sk-card', { hasText: 'Cắm trại hè' }).click(); await w(1200);
  const q = s => page.locator(s).count(), tx = s => page.textContent(s).then(t => t.trim());
  ok(await q('#skDetailView header.sk-dhead') === 1 && await q('#skBtnBack.sf-btn') === 1, 'có đầu trang .sk-dhead + nút Quay lại (sf-btn)');
  const bd = await page.evaluate(() => [...document.querySelectorAll('.sk-dhead .sf-badge')].map(b => b.className.replace('sf-badge ', '') + ':' + b.textContent.trim()));
  ok(bd.length === 2 && /warning:Cắm Trại/.test(bd[0]) && /dot/.test(bd[1]) && /Đang Diễn Ra/.test(bd[1]), 'huy hiệu loại + trạng thái ' + JSON.stringify(bd));
  ok(await q('h1[data-no-i18n].sk-dhead__title') === 1 && await tx('.sk-dhead__title') === 'Cắm trại hè', 'tên hoạt động trong h1');
  ok(/Núi Dinh/.test(await tx('#skDetailMeta')), 'dòng meta có địa điểm');
  const st = await page.evaluate(() => { const h = document.querySelector('.sk-dhead'), s = getComputedStyle(h), t = getComputedStyle(h.querySelector('.sk-dhead__title')); return { bl: s.borderLeftWidth, blc: s.borderLeftColor, bg: s.backgroundColor, fs: t.fontSize, col: t.color }; });
  ok(st.bl === '4px' && parseFloat(st.fs) >= 24 && st.bg === 'rgb(255, 255, 255)', 'vạch trái 4px, tên ≥24px, nền thẻ ' + JSON.stringify(st));
  ok(await q('#skBtnEditCore.sf-btn--secondary') === 1, 'nút Sửa (sf-btn) hiện với quản trị');
  /* tab */
  ok(await q('#skDetailTabs.sf-tabs[role=tablist] button.sf-tab[role=tab]') === 5, '5 tab dạng sf-tab');
  ok(await page.getAttribute('[data-sk-tab="overview"]', 'aria-selected') === 'true' && await q('[data-sk-tab][aria-selected="true"]') === 1, 'Tổng Quan đang chọn, chỉ 1 tab chọn');
  ok(await q('[data-sk-tab][tabindex="0"]') === 1 && await q('[data-sk-tab][tabindex="-1"]') === 4, 'tabindex xoay vòng (1 tab 0, 4 tab -1)');
  ok(await page.getAttribute('#skDetailPane', 'role') === 'tabpanel', 'vùng nội dung role=tabpanel');
  const keys = await page.locator('[data-sk-tab]').evaluateAll(a => a.map(x => x.dataset.skTab));
  ok(keys.join() === 'overview,agenda,roster,kanban,budget', 'đủ 5 khóa tab cũ ' + keys);
  for (const k of keys.slice(1)) { await page.click('[data-sk-tab="' + k + '"]'); await w(700); ok(await page.getAttribute('[data-sk-tab="' + k + '"]', 'aria-selected') === 'true' && await page.evaluate(() => document.activeElement.dataset.skTab) === k, 'bấm tab ' + k + ': chọn + giữ tiêu điểm'); }
  const empty = await page.evaluate(() => document.getElementById('skDetailPane').innerText.trim().length);
  ok(empty > 5, 'tab cuối có nội dung');
  /* bàn phím */
  await page.keyboard.press('ArrowRight'); await w(500);
  ok(await page.evaluate(() => document.activeElement.dataset.skTab) === 'overview', '→ ở tab cuối: quay vòng về Tổng Quan');
  await page.keyboard.press('ArrowLeft'); await w(500);
  ok(await page.evaluate(() => document.activeElement.dataset.skTab) === 'budget', '← ở tab đầu: quay vòng về tab cuối');
  await page.keyboard.press('Home'); await w(500);
  ok(await page.evaluate(() => document.activeElement.dataset.skTab) === 'overview', 'Home → tab đầu');
  await page.keyboard.press('End'); await w(500);
  ok(await page.evaluate(() => document.activeElement.dataset.skTab) === 'budget', 'End → tab cuối');
  await page.click('[data-sk-tab="overview"]'); await w(600);
  /* sticky */
  ok(await page.evaluate(() => getComputedStyle(document.getElementById('skDetailTabs')).position) === 'sticky', 'thanh tab dính đầu khi cuộn');
  /* sửa vẫn mở form */
  await page.click('#skBtnEditCore'); await w(500);
  ok(await q('#skEventModal') === 1, 'nút Sửa vẫn mở hộp thoại sửa'); await page.click('#skEventModal [data-sk-close]'); await w(300);
  /* 900 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return [e.scrollWidth, e.clientWidth]; });
  ok(l[0] <= l[1] + 1, '900px: không tràn ngang ' + l);
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => ({ bg: getComputedStyle(document.querySelector('.sk-dhead')).backgroundColor, t: getComputedStyle(document.querySelector('.sk-dhead__title')).color, tb: getComputedStyle(document.getElementById('skDetailTabs')).backgroundColor }));
  ok(d.bg !== 'rgb(255, 255, 255)' && d.t !== 'rgb(30, 41, 59)' && d.tb !== 'rgb(241, 245, 249)', 'chế độ tối: đầu trang, tên, thanh tab đổi màu ' + JSON.stringify(d));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(600);
  const en = await page.evaluate(() => ({ back: document.getElementById('skBtnBack').textContent.trim(), edit: document.getElementById('skBtnEditCore').textContent.trim(), tabs: [...document.querySelectorAll('[data-sk-tab]')].map(b => b.textContent.trim()), bd: [...document.querySelectorAll('.sk-dhead .sf-badge')].map(b => b.textContent.trim()), h1: document.querySelector('.sk-dhead__title').textContent.trim(), al: document.getElementById('skDetailTabs').getAttribute('aria-label') }));
  ok(!/[ăâđêôơư]/i.test(en.back + en.edit + en.tabs.join() + en.bd.join() + en.al), 'English: nút, tab, huy hiệu, aria-label không còn chữ Việt ' + JSON.stringify(en));
  ok(en.h1 === 'Cắm trại hè', 'English: tên hoạt động giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  await page.click('#skBtnBack'); await w(900);
  ok(await q('#skListBody article.sk-card') >= 1, 'Quay lại → về danh sách');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
