#!/usr/bin/env node
/* 7.3c — Sự Kiện › tab Chương Trình: thẻ + dòng thời gian, nút biểu tượng, dời mục (kể cả bấm dồn), sửa/xóa/thêm, 600 px, tối, English, rỗng.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-chuong-trinh.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Có chương trình', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Chưa có CT', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    const h = (hh, mm) => { const d = new Date(t); d.setHours(hh, mm); return d.toISOString(); };
    await c.from('giao_ly_su_kien_chuong_trinh').insert([
      { su_kien_id: a.id, gio_bat_dau: h(8, 0), gio_ket_thuc: h(9, 30), noi_dung: 'Khai mạc <i>Sáng</i>', thu_tu: 0 },
      { su_kien_id: a.id, gio_bat_dau: h(10, 0), noi_dung: 'Trò chơi lớn', thu_tu: 1 },
      { su_kien_id: a.id, noi_dung: 'Mục chưa có giờ', thu_tu: 2 }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const texts = () => page.locator('.sk-ag__text').allInnerTexts();
  await page.locator('article.sk-card', { hasText: 'Có chương trình' }).click(); await w(1200);
  await page.click('[data-sk-tab="agenda"]'); await w(900);
  ok(await q('#skDetailPane section.sf-card.sk-agc') === 1 && await q('ol.sk-ag > li.sk-ag__row') === 3, 'thẻ + danh sách 3 mục');
  ok(await q('#skAgendaAdd.sf-btn--primary') === 1, 'nút + Thêm Mục dùng sf-btn');
  const st = await page.locator('.sk-ag__start').allInnerTexts();
  ok(/^08:00/.test(st[0]) && /09:30/.test(st[0]) && /^10:00/.test(st[1]) && st[2].trim() === '—', 'giờ hiện đúng, mục chưa có giờ hiện — ' + JSON.stringify(st));
  ok(await q('.sk-ag__row:nth-child(3) .sk-ag__date') === 0, 'mục chưa có giờ không có ngày');
  const t0 = await texts();
  ok(t0[0] === 'Khai mạc <i>Sáng</i>' && await q('.sk-ag__text i') === 0, 'nội dung không chèn HTML');
  ok(await q('.skAgUp') === 2 && await q('.skAgDown') === 2 && await q('.skAgEdit') === 3 && await q('.skAgDel') === 3, 'đủ nút: 2 Lên, 2 Xuống, 3 Sửa, 3 Xoá (mục đầu không Lên, mục cuối không Xuống)');
  const al = await page.evaluate(() => [...document.querySelectorAll('.sk-ag__acts button')].every(b => b.getAttribute('aria-label') && b.getAttribute('aria-label') === b.title && b.classList.contains('sf-btn--icon')));
  ok(al, 'mọi nút biểu tượng có aria-label + title');
  const sz = await page.evaluate(() => { const r = document.querySelector('.skAgEdit').getBoundingClientRect(); return [r.width, r.height]; });
  ok(sz[0] >= 28 && sz[1] >= 28, 'nút biểu tượng ≥28 px ' + sz);
  /* dời */
  await page.click('.skAgDown[data-i="0"]'); await w(800);
  let t1 = await texts();
  ok(t1[0] === 'Trò chơi lớn' && t1[1] === 'Khai mạc <i>Sáng</i>', 'Xuống: đổi chỗ mục 1 và 2');
  ok(await page.evaluate(() => document.activeElement.className.includes('skAgDown') && document.activeElement.dataset.i === '1'), 'tiêu điểm theo mục vừa dời');
  await page.evaluate(() => { const b = document.querySelector('.skAgUp[data-i="1"]'); b.click(); b.click(); }); await w(1000);
  t1 = await texts();
  ok(t1[0] === 'Khai mạc <i>Sáng</i>' && t1[1] === 'Trò chơi lớn', 'bấm Lên hai lần dồn: chỉ dời 1 lần (không đổi chỗ rồi lại về) ' + JSON.stringify(t1));
  /* sửa */
  await page.click('.skAgEdit[data-i="1"]'); await w(500);
  ok(await q('#skAgendaModal') === 1 && await page.inputValue('#skAgND') === 'Trò chơi lớn', 'Sửa mở hộp thoại đúng mục');
  await page.fill('#skAgND', 'Trò chơi nhỏ'); await page.click('#skAgendaForm button[type=submit]'); await w(900);
  ok((await texts())[1] === 'Trò chơi nhỏ', 'lưu sửa → danh sách cập nhật');
  /* thêm */
  await page.click('#skAgendaAdd'); await w(400); await page.fill('#skAgND', 'Bế mạc'); await page.click('#skAgendaForm button[type=submit]'); await w(900);
  ok(await q('.sk-ag__row') === 4 && (await texts())[3] === 'Bế mạc', 'Thêm mục mới xuống cuối');
  /* xóa */
  await page.evaluate(() => { window.confirm = () => true; });
  await page.click('.skAgDel[data-i="3"]'); await w(900);
  ok(await q('.sk-ag__row') === 3, 'Xoá mục (xác nhận) → còn 3');
  /* 600 px */
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); const r = document.querySelector('.sk-ag__row'); return { sw: e.scrollWidth <= e.clientWidth + 1, wrap: getComputedStyle(r).flexWrap }; });
  ok(l.sw && l.wrap === 'wrap', '600px: không tràn ngang, mục xuống dòng ' + JSON.stringify(l));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ r: getComputedStyle(document.querySelector('.sk-ag__row')).backgroundColor, t: getComputedStyle(document.querySelector('.sk-ag__text')).color, s: getComputedStyle(document.querySelector('.sk-ag__start')).color }));
  ok(dk.r !== 'rgb(248, 250, 252)' && dk.t !== 'rgb(30, 41, 59)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ h: document.querySelector('.sk-agc .sf-card__title').textContent.trim(), add: document.getElementById('skAgendaAdd').textContent.trim(), al: [...new Set([...document.querySelectorAll('.sk-ag__acts button')].map(b => b.getAttribute('aria-label')))], tx: [...document.querySelectorAll('.sk-ag__text')].map(e => e.textContent) }));
  ok(!/[ăâđêôơư]/i.test(en.h + en.add + en.al.join()) && en.al.includes('Move item up') && en.al.includes('Delete item'), 'English: tiêu đề, nút, aria-label ' + JSON.stringify(en.al));
  ok(en.tx.includes('Khai mạc <i>Sáng</i>'), 'English: nội dung mục người nhập giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  /* rỗng */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Chưa có CT' }).click(); await w(1200);
  await page.click('[data-sk-tab="agenda"]'); await w(800);
  ok(await q('.sk-agc .sf-state--compact') === 1 && /Chưa có chương trình chi tiết/.test(await page.textContent('.sk-agc')), 'trạng thái rỗng');
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
