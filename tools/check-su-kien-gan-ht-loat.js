#!/usr/bin/env node
/* 7.3d3c — Sự Kiện › hộp Gán Huynh Trưởng hàng loạt (#skBulkHtModal).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-gan-ht-loat.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert(['An', 'Bình', 'Cường', 'Dung', 'Em'].map(n => ({ lop_id: L.id, ho_ten: 'Nguyễn ' + n, full_name: 'Nguyễn ' + n }))).select()).data;
    await c.from('profiles').insert([{ id: 'ht-1', full_name: 'Sáng Huynh Trưởng', role: 'huynh_truong' }, { id: 'ht-2', full_name: 'Lê Hai', role: 'huynh_truong' }]);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien_thanh_vien').insert(hv.map((h, i) => ({ su_kien_id: a.id, hoc_vien_id: h.id, huynh_truong_phu_trach_id: i === 0 ? 'ht-1' : null })));
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
  const tv = () => page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien').map(x => x.huynh_truong_phu_trach_id || null));
  const open = async () => { await page.click('#skBtnBulkHt'); await w(600); };

  /* cấu trúc */
  await open();
  ok(await q('.sf-modal.is-open > #skBulkHtModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1 && await q('#skBulkHtModal #skBulkHtTitle') === 1, 'role=dialog, aria-modal, tiêu đề');
  ok(await q('#skBulkHtModal .sf-modal__header') === 1 && await q('#skBulkHtModal .sf-modal__body') === 1 && await q('#skBulkHtModal .sf-modal__footer') === 1, 'đầu / thân / chân');
  ok(await q('.skBulkHtCk.sf-check__input') === 2 && await q('input[name="skBulkMode"].sf-check__input') === 2 && await page.isChecked('input[name="skBulkMode"][value="chia_deu"]'), '2 ô tick huynh trưởng, 2 radio, mặc định chia đều');
  ok(/Chưa tick chọn em nào — sẽ áp dụng cho toàn bộ 4 em CHƯA/.test(await page.textContent('.sk-bh__sum')), 'tóm tắt: 4 em chưa có HT');
  ok(await act() === 'skBulkHtCk' || await page.evaluate(() => document.activeElement.classList.contains('skBulkHtCk')), 'focus vào ô tick đầu');
  /* chưa chọn */
  await page.click('#skBulkHtSave'); await w(300);
  ok(await page.isVisible('#skBulkHtErr') && await page.getAttribute('.skBulkHtCk >> nth=0', 'aria-invalid') === 'true' && await q('#skBulkHtModal') === 1, 'chưa chọn HT: lỗi dưới danh sách, hộp còn');
  await page.locator('.skBulkHtCk').nth(0).check(); await w(100);
  ok(!(await page.isVisible('#skBulkHtErr')), 'tick thì lỗi mất');
  /* cung_1 nhưng chọn 2 */
  await page.locator('.skBulkHtCk').nth(1).check(); await page.check('input[name="skBulkMode"][value="cung_1"]'); await page.click('#skBulkHtSave'); await w(300);
  ok(await page.isVisible('#skBulkHtErr') && await q('#skBulkHtModal') === 1 && (await tv()).filter(Boolean).length === 1, 'gán tất cả cho 1 mà chọn 2: báo lỗi, chưa ghi');
  /* Esc */
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skBulkHtModal') === 0 && await act() === 'skBtnBulkHt', 'Esc đóng, focus về nút Gán HT Hàng Loạt');
  /* chia đều, bấm đôi */
  await open(); await page.locator('.skBulkHtCk').nth(0).check(); await page.locator('.skBulkHtCk').nth(1).check();
  await page.evaluate(() => { const b = document.getElementById('skBulkHtSave'); b.click(); b.click(); }); await w(1500);
  const a = await tv();
  ok(await q('#skBulkHtModal') === 0 && a.every(Boolean) && a[0] === 'ht-1', 'chia đều: 4 em chưa có HT được gán, em đã có HT giữ nguyên ' + JSON.stringify(a));
  ok(a.slice(1).filter(x => x === 'ht-1').length === 2 && a.slice(1).filter(x => x === 'ht-2').length === 2, 'chia đều round-robin 2–2 (bấm đôi chỉ chạy một lần)');
  ok(await act() === 'skBtnBulkHt', 'xong: focus về nút Gán HT Hàng Loạt');
  /* tick chọn 2 em → cung_1 */
  await page.locator('.skRosterCk').nth(0).check(); await page.locator('.skRosterCk').nth(1).check(); await open();
  ok(/Áp dụng cho 2 em đã tick chọn/.test(await page.textContent('.sk-bh__sum')), 'tóm tắt: 2 em đã tick');
  await page.locator('.skBulkHtCk[value="ht-2"]').check(); await page.check('input[name="skBulkMode"][value="cung_1"]'); await page.click('#skBulkHtSave'); await w(1200);
  const b = await tv(); ok(b[0] === 'ht-2' && b[1] === 'ht-2', 'gán tất cả cho 1: đúng 2 em tick chọn ' + JSON.stringify(b));
  /* lỗi ghi một phần */
  await page.locator('.skRosterCk').nth(0).check(); await page.locator('.skRosterCk').nth(1).check(); await open();
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; let n = 0; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thanh_vien') { const u = x.update; x.update = function () { const r = u.apply(x, arguments); if (++n === 2) return { eq: () => Promise.resolve({ error: { message: 'lỗi giả' } }) }; return r; }; } return x; }; });
  await page.locator('.skBulkHtCk').nth(0).check(); await page.click('#skBulkHtSave'); await w(1200);
  ok(await q('#skBulkHtModal') === 0 && /1 em lỗi/.test(await page.evaluate(() => document.body.innerText)), 'lỗi một phần: báo "1 em lỗi", hộp đóng');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  /* bố cục / tối / English */
  await open(); await page.setViewportSize({ width: 1280, height: 400 }); await w(300);
  ok(await page.evaluate(() => { const f = document.querySelector('#skBulkHtModal .sf-modal__footer').getBoundingClientRect(); return f.bottom <= innerHeight + 1; }), 'cao 400 px: chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => document.getElementById('skBulkHtModal').getBoundingClientRect().right <= innerWidth + 1), '600 px không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await open();
  const dk = await page.evaluate(() => [getComputedStyle(document.getElementById('skBulkHtModal')).backgroundColor, getComputedStyle(document.querySelector('.sk-bh__list')).backgroundColor]);
  ok(dk[0] !== 'rgb(255, 255, 255)' && dk[1] !== 'rgb(255, 255, 255)', 'chế độ tối ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(800); await open();
  const e = await page.evaluate(() => document.getElementById('skBulkHtModal').innerText);
  ok(/Bulk-assign youth leaders/.test(e) && /Split evenly/.test(e) && !/[ăâđêôơư]/i.test(e.replace(/🎯/g, '').replace(/Sáng Huynh Trưởng|Lê Hai/g, '')) && /Sáng Huynh Trưởng/.test(e), 'English, tên HT "Sáng…" giữ nguyên ' + JSON.stringify(e));
  await page.click('#skBulkHtSave'); await w(300);
  ok(/Please select at least 1 youth leader/.test(await page.textContent('#skBulkHtErr')), 'English: lỗi dưới danh sách ' + await page.textContent('#skBulkHtErr'));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
