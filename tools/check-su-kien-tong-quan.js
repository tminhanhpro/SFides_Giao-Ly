#!/usr/bin/env node
/* 7.3b — Sự Kiện › tab Tổng Quan: thẻ, nhật ký thông báo, bảng tin (gửi, Enter, bấm đôi, lỗi), trạng thái rỗng, 900 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-tong-quan.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Có mô tả', loai: 'cam_trai', trang_thai: 'dang_dien_ra', dia_diem: 'Núi Dinh', mo_ta: 'Dòng 1 <b>không in đậm</b>\nDòng 2 Sáng', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Trống', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    await c.from('giao_ly_su_kien_thong_bao_log').insert([{ su_kien_id: a.id, loai_thong_bao: 'thu_cong', so_luong_nguoi_nhan: 12, gui_luc: new Date().toISOString() }, { su_kien_id: a.id, loai_thong_bao: 'dang_ky_T3', so_luong_nguoi_nhan: 30, gui_luc: new Date(Date.now() - 86400000).toISOString() }]);
    await c.from('giao_ly_su_kien_bang_tin').insert({ su_kien_id: a.id, noi_dung: 'Tin cũ Chiều', created_at: new Date(Date.now() - 3600000).toISOString() });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Có mô tả' }).click(); await w(1200);
  ok(await q('#skDetailPane .sk-ov') === 1 && await q('#skDetailPane section.sf-card') === 3, '3 thẻ sf-card (mô tả, thông báo, bảng tin)');
  ok(await q('#skDetailPane [aria-labelledby]') === 3, 'mỗi thẻ có aria-labelledby');
  ok(await q('#skBtnSendNotice.sf-btn--primary') === 1 && await q('#skNoteSend.sf-btn--primary') === 1 && await q('#skNoteInput.sf-input') === 1, 'nút/ô nhập dùng thành phần chung, giữ id cũ');
  const d = await page.evaluate(() => { const p = document.querySelector('.sk-ov__desc'); return { t: p.innerText, b: p.querySelectorAll('b').length, ws: getComputedStyle(p).whiteSpace }; });
  ok(/Dòng 1 <b>không in đậm<\/b>\nDòng 2 Sáng/.test(d.t) && d.b === 0 && d.ws === 'pre-wrap', 'mô tả giữ xuống dòng, không chèn HTML ' + JSON.stringify(d));
  const rows = await page.locator('.sk-log__row').allInnerTexts();
  ok(rows.length === 2 && /12 người nhận/.test(rows[0]) && /30 người nhận/.test(rows[1]), 'nhật ký 2 dòng, mới nhất trước ' + JSON.stringify(rows));
  ok(await q('.sk-note') === 1 && /Tin cũ Chiều/.test(await page.textContent('.sk-note')), 'bảng tin có 1 tin');
  const lay = await page.evaluate(() => { const a = document.querySelectorAll('.sk-ov__top > .sf-card'); const r = [...a].map(e => e.getBoundingClientRect()); return { same: Math.abs(r[0].top - r[1].top) < 2, gap: r[1].left - r[0].right }; });
  ok(lay.same && lay.gap >= 8, '1280 px: 2 thẻ trên cùng hàng ' + JSON.stringify(lay));
  /* gửi tin */
  await page.fill('#skNoteInput', 'Nhớ mang lều'); await page.press('#skNoteInput', 'Enter'); await w(900);
  ok(await q('.sk-note') === 2 && /Nhớ mang lều/.test(await page.textContent('.sk-notes')), 'Enter gửi tin → 2 tin');
  ok(await page.evaluate(() => document.activeElement.id) === 'skNoteInput' && await page.inputValue('#skNoteInput') === '', 'gửi xong: ô nhập trống và giữ con trỏ');
  await page.fill('#skNoteInput', 'Tin bấm đôi');
  await page.evaluate(() => { const b = document.getElementById('skNoteSend'); b.click(); b.click(); }); await w(1000);
  const cnt = await page.evaluate(async () => (await SFIDES.db.client.from('giao_ly_su_kien_bang_tin').select('*').eq('noi_dung', 'Tin bấm đôi')).data.length);
  ok(cnt === 1, 'bấm Gửi hai lần liên tiếp chỉ lưu 1 tin (' + cnt + ')');
  await page.click('#skNoteSend'); await w(300);
  ok(await q('.sk-note') === 3, 'ô trống bấm Gửi: không thêm tin');
  /* gửi thông báo vẫn mở hộp */
  await page.click('#skBtnSendNotice'); await w(500);
  ok(await q('#skNoticeModal') === 1, 'Gửi Thông Báo vẫn mở hộp thoại'); await page.click('#skNoticeModal [data-sk-close]'); await w(300);
  /* 900 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return [e.scrollWidth, e.clientWidth]; });
  ok(l[0] <= l[1] + 1, '900px: không tràn ngang ' + l);
  await page.setViewportSize({ width: 700, height: 800 }); await w(300);
  const st = await page.evaluate(() => { const a = document.querySelectorAll('.sk-ov__top > .sf-card'); return a[1].getBoundingClientRect().top > a[0].getBoundingClientRect().bottom - 1; });
  ok(st, '700px: 2 thẻ xếp dọc');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ c: getComputedStyle(document.querySelector('.sk-ov__card')).backgroundColor, n: getComputedStyle(document.querySelector('.sk-note')).backgroundColor, t: getComputedStyle(document.querySelector('.sk-ov__desc')).color }));
  ok(dk.c !== 'rgb(255, 255, 255)' && dk.n !== 'rgb(248, 250, 252)' && dk.t !== 'rgb(30, 41, 59)', 'chế độ tối: thẻ, tin, chữ đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ h: [...document.querySelectorAll('#skDetailPane .sf-card__title, .sk-ov__hint, #skBtnSendNotice, #skNoteSend')].map(e => e.textContent.trim()), ph: document.getElementById('skNoteInput').placeholder, al: document.getElementById('skNoteInput').getAttribute('aria-label'), lg: [...document.querySelectorAll('.sk-log__row')].map(e => e.textContent.replace(/\s+/g, ' ').trim()), notes: [...document.querySelectorAll('.sk-note__text')].map(e => e.textContent), desc: document.querySelector('.sk-ov__desc').textContent }));
  ok(!/[ăâđêôơư]/i.test(en.h.join() + en.ph + en.al + en.lg.join()), 'English: tiêu đề, nút, ô nhập, nhật ký không còn chữ Việt ' + JSON.stringify(en));
  ok(en.notes.includes('Tin cũ Chiều') && /Dòng 2 Sáng/.test(en.desc), 'English: tin nhắn và mô tả người nhập giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  /* rỗng */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Trống' }).click(); await w(1200);
  const em = await page.locator('.sk-ov__empty').allInnerTexts();
  ok(em.length === 3 && /Chưa có mô tả/.test(em[0]) && /Chưa gửi thông báo/.test(em[1]) && /Chưa có tin/.test(em[2]), '3 trạng thái rỗng ' + JSON.stringify(em));
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
