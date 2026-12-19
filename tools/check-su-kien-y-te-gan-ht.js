#!/usr/bin/env node
/* 7.3d3a — Sự Kiện › hộp Y Tế Khẩn Cấp + Gán Huynh Trưởng (một em).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-y-te-gan-ht.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert([{ lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An' }, { lop_id: L.id, ho_ten: 'Trần Bình', full_name: 'Trần Bình' }]).select()).data;
    await c.from('profiles').insert([{ id: 'ht-1', full_name: 'Sáng Huynh Trưởng', role: 'huynh_truong' }, { id: 'ht-2', full_name: 'Lê Hai', role: 'huynh_truong' }]);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien_thanh_vien').insert(hv.map(h => ({ su_kien_id: a.id, hoc_vien_id: h.id })));
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);

  /* ===== Y TẾ ===== */
  await page.locator('.skBtnYte').nth(0).click(); await w(600);
  ok(await q('.sf-modal.is-open > #skYteModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1, 'Y tế: .sf-modal có role=dialog, aria-modal');
  ok(await q('#skYteModal .sf-modal__header #skYteTitle') === 1 && await q('#skYteModal .sf-modal__footer') === 1 && await q('#skYteForm.sf-modal__body') === 1, 'Y tế: đầu / thân (form) / chân');
  ok(await page.evaluate(() => ['skYteDiUng', 'skYteBenhLy', 'skYteThuoc', 'skYteSdt'].every(i => document.getElementById(i).classList.contains('sf-input') && !!document.querySelector('label[for="' + i + '"]'))), 'Y tế: 4 ô sf-input, đều có nhãn');
  ok(await act() === 'skYteDiUng', 'Y tế: focus vào ô đầu');
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skYteModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('skBtnYte')), 'Y tế: Esc đóng, focus về nút Y tế');
  await page.locator('.skBtnYte').nth(0).click(); await w(600);
  await page.fill('#skYteDiUng', 'Hải sản'); await page.fill('#skYteBenhLy', 'Hen'); await page.fill('#skYteThuoc', 'Ventolin'); await page.fill('#skYteSdt', '0901, 0902 ,');
  await page.evaluate(() => { const b = document.querySelector('#skYteModal button[type=submit]'); b.click(); b.click(); }); await w(1200);
  const yt = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_y_te').map(y => y.thong_tin_y_te));
  ok(yt.length === 1 && yt[0].di_ung === 'Hải sản' && yt[0].benh_ly === 'Hen' && yt[0].thuoc_dang_dung === 'Ventolin' && JSON.stringify(yt[0].sdt_khan_cap) === '["0901","0902"]', 'Y tế: lưu đúng, bấm đôi chỉ 1 bản ghi ' + JSON.stringify(yt));
  ok(await q('#skYteModal') === 0, 'Y tế: lưu xong đóng hộp');
  await page.locator('.skBtnYte').nth(0).click(); await w(600);
  ok(await page.inputValue('#skYteDiUng') === 'Hải sản' && await page.inputValue('#skYteSdt') === '0901, 0902', 'Y tế: mở lại thấy dữ liệu đã lưu');
  await page.fill('#skYteDiUng', 'Phấn hoa'); await page.keyboard.press('Enter'); await w(900);
  ok(await q('#skYteModal') === 0 && (await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_y_te')[0].thong_tin_y_te.di_ung)) === 'Phấn hoa', 'Y tế: Enter trong ô cũng lưu (cập nhật, không nhân đôi)');
  /* lỗi lưu giả lập */
  await page.locator('.skBtnYte').nth(1).click(); await w(600);
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_y_te') x.upsert = () => Promise.resolve({ error: { message: 'lỗi giả' } }); return x; }; });
  await page.fill('#skYteDiUng', 'X'); await page.locator('#skYteModal button[type=submit]').click(); await w(600);
  ok(await q('#skYteModal') === 1 && await page.isVisible('#skYteErr') && /Lưu thất bại: lỗi giả/.test(await page.textContent('#skYteErr')) && await page.locator('#skYteModal button[type=submit]').isEnabled(), 'Y tế: lỗi lưu hiện ở chân hộp, hộp còn, nút Lưu bật lại');
  await page.fill('#skYteDiUng', 'Y'); await w(100); ok(!(await page.isVisible('#skYteErr')), 'Y tế: gõ lại thì lỗi mất');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  await page.locator('#skYteModal button[type=submit]').click(); await w(1000);
  ok(await q('#skYteModal') === 0 && await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_y_te').length) === 2, 'Y tế: bỏ lỗi giả lập, lưu được');

  /* ===== GÁN HT ===== */
  await page.locator('.skBtnAssignHT').first().click(); await w(600);
  ok(await q('.sf-modal.is-open > #skHtModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1 && await q('#skHtModal #skHtTitle') === 1, 'Gán HT: .sf-modal có role/aria + tiêu đề');
  ok(await q('#skHtSelect.sf-select') === 1 && await q('label[for="skHtSelect"].sf-label--req') === 1 && await act() === 'skHtSelect', 'Gán HT: sf-select có nhãn, focus vào ô chọn');
  ok((await page.locator('#skHtSelect option').allTextContents()).length === 3, 'Gán HT: placeholder + 2 huynh trưởng');
  await page.click('#skHtSave'); await w(300);
  ok(await page.isVisible('#skHtErr') && await page.getAttribute('#skHtSelect', 'aria-invalid') === 'true' && await act() === 'skHtSelect' && await q('#skHtModal') === 1, 'Gán HT: chưa chọn → lỗi dưới ô + aria-invalid, hộp còn');
  await page.selectOption('#skHtSelect', { index: 2 }); await w(100);
  ok(!(await page.isVisible('#skHtErr')) && !(await page.getAttribute('#skHtSelect', 'aria-invalid')), 'Gán HT: chọn thì lỗi mất');
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skHtModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('skBtnAssignHT')), 'Gán HT: Esc đóng, focus về nút Gán HT');
  await page.locator('.skBtnAssignHT').first().click(); await w(600);
  await page.selectOption('#skHtSelect', { index: 2 }); await page.evaluate(() => { const b = document.getElementById('skHtSave'); b.click(); b.click(); }); await w(1500);
  const as = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien').filter(x => x.huynh_truong_phu_trach_id).map(x => x.huynh_truong_phu_trach_id));
  ok(as.length === 1 && q && await q('#skHtModal') === 0, 'Gán HT: gán đúng 1 em ' + JSON.stringify(as));
  ok(await q('.skBtnAssignHT') === 1 && await q('tr[data-tv] .sf-badge--success') >= 1, 'Gán HT: bảng vẽ lại, em đã gán có huy hiệu');
  ok(await page.evaluate(() => document.activeElement.classList.contains('skRosterCk')), 'Gán HT: xong, tiêu điểm về hàng vừa gán');
  /* lỗi gán */
  await page.locator('.skBtnAssignHT').first().click(); await w(600);
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thanh_vien') x.update = () => ({ eq: () => Promise.resolve({ error: { message: 'lỗi giả' } }) }); return x; }; });
  await page.selectOption('#skHtSelect', { index: 1 }); await page.click('#skHtSave'); await w(600);
  ok(await q('#skHtModal') === 1 && /Gán thất bại: lỗi giả/.test(await page.textContent('#skHtErr')) && await page.locator('#skHtSave').isEnabled(), 'Gán HT: lỗi gán hiện dưới ô, hộp còn, nút Lưu bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  await page.keyboard.press('Escape'); await w(300);

  /* bố cục / tối / English */
  await page.locator('.skBtnYte').nth(0).click(); await w(500);
  await page.setViewportSize({ width: 1280, height: 400 }); await w(300);
  ok(await page.evaluate(() => { const b = document.getElementById('skYteModal').getBoundingClientRect(), f = document.querySelector('#skYteModal .sf-modal__footer').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), 'Y tế: cao 400 px chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => document.getElementById('skYteModal').getBoundingClientRect().right <= innerWidth + 1), 'Y tế: 600 px không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await page.locator('.skBtnYte').nth(0).click(); await w(500);
  const dk = await page.evaluate(() => [getComputedStyle(document.getElementById('skYteModal')).backgroundColor, getComputedStyle(document.getElementById('skYteDiUng')).backgroundColor]);
  ok(dk[0] !== 'rgb(255, 255, 255)' && dk[1] !== 'rgb(255, 255, 255)', 'Y tế: chế độ tối ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(800);
  await page.locator('.skBtnYte').nth(0).click(); await w(500);
  const e1 = await page.evaluate(() => document.getElementById('skYteModal').innerText);
  ok(/Emergency medical/i.test(e1) && /Allerg/i.test(e1) && !/[ăâđêôơư]/i.test(e1.replace(/🚑/g, '')), 'English: hộp Y tế ' + JSON.stringify(e1));
  await page.keyboard.press('Escape'); await w(300);
  await page.locator('.skBtnAssignHT').first().click(); await w(500);
  const e2 = await page.evaluate(() => document.getElementById('skHtModal').innerText + '|' + [...document.querySelectorAll('#skHtSelect option')].map(o => o.textContent).join('|'));
  ok(!/[ăâđêôơư]/i.test(e2.replace(/Sáng Huynh Trưởng|Lê Hai/g, '')) && /Sáng Huynh Trưởng/.test(e2), 'English: hộp Gán HT, tên HT "Sáng…" giữ nguyên ' + JSON.stringify(e2));
  await page.click('#skHtSave'); await w(300);
  ok(/Please choose|choose a youth leader|Select/i.test(await page.textContent('#skHtErr')), 'English: lỗi dưới ô ' + await page.textContent('#skHtErr'));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
