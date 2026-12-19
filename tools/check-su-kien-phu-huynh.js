#!/usr/bin/env node
/* 7.3d5 — Sự Kiện › góc nhìn phụ huynh (đăng ký cho con, Ký Đồng Ý, Khai Y Tế) + hộp Đồng Ý (#skConsentModal).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-phu-huynh.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(23, 59, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{ lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An', household_id: 'hh-1' }, { lop_id: L.id, ho_ten: 'Sáng Bình', full_name: 'Sáng Bình', household_id: 'hh-1' }, { lop_id: L.id, ho_ten: 'Khác Nhà', full_name: 'Khác Nhà', household_id: 'hh-2' }]);
    await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'mo_dang_ky', thoi_gian_bat_dau: t.toISOString() });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
  const phuHuynh = async hh => { await page.evaluate(h => { window.__u = window.__u || window.currentUser; window.currentUser = { id: 'ph-1', role: 'phu_huynh', roles: ['phu_huynh'], household_id: h, full_name: 'Phụ Huynh' }; }, hh); await page.click('[data-sk-tab="overview"]').catch(() => {}); await w(500); await page.click('[data-sk-tab="roster"]'); await w(900); };
  await phuHuynh('hh-1');

  ok(await q('#skDetailPane section.sk-pv.sf-card .sf-card__header .sf-card__title') === 1 && await q('.sk-pv__kid') === 2, 'khối .sf-card, 2 em đúng hộ (không thấy em hộ khác)');
  ok(await q('.sk-pv__name[data-no-i18n]') === 2 && await q('.skParentReg.sf-btn--primary') === 2, 'tên em data-no-i18n, 2 nút Đăng Ký (đang mở đăng ký)');
  /* đăng ký em đầu, bấm đôi */
  await page.evaluate(() => { const b = document.querySelector('.skParentReg'); b.click(); b.click(); }); await w(1500);
  ok(await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien').length) === 1, 'Đăng ký: bấm đôi chỉ tạo 1 bản ghi');
  ok(await q('.sk-pv__kid >> nth=0 >> .sf-badge--success') === 1 || await q('.sk-pv__kid .sf-badge--success') === 1, 'Đăng ký: có huy hiệu "Đã đăng ký"');
  ok(await q('.skParentConsent.sf-btn') === 1 && await q('.skParentYte.sf-btn') === 1 && await q('.skParentReg') === 1, 'Đăng ký: hiện nút Ký Đồng Ý + Khai Y Tế, em còn lại vẫn có nút Đăng Ký');
  ok(await act() === 'skParentConsent sf-btn sf-btn--secondary sf-btn--sm', 'Đăng ký xong: tiêu điểm ở nút Ký Đồng Ý của em vừa đăng ký');
  /* hộp Đồng Ý */
  await page.click('.skParentConsent'); await w(600);
  ok(await q('.sf-modal.is-open > #skConsentModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1 && await q('#skConsentModal #skConsentTitle') === 1, 'Đồng Ý: .sf-modal có role/aria + tiêu đề');
  ok(await q('#skConsentModal .sf-modal__header') === 1 && await q('#skConsentModal .sf-modal__footer #skConsentSave') === 1 && await act() === 'skConsentCk', 'Đồng Ý: đầu/thân/chân, focus vào ô tick');
  ok(/"Hè Lớn"/.test(await page.textContent('.sk-cs__text')), 'Đồng Ý: nêu đúng tên hoạt động');
  await page.click('#skConsentSave'); await w(300);
  ok(await page.isVisible('#skConsentErr') && await page.getAttribute('#skConsentCk', 'aria-invalid') === 'true' && await q('#skConsentModal') === 1 && await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_dong_y').length) === 0, 'Đồng Ý: chưa tick → lỗi dưới ô + aria-invalid, hộp còn, chưa ghi');
  await page.check('#skConsentCk'); await w(100);
  ok(!(await page.isVisible('#skConsentErr')), 'Đồng Ý: tick thì lỗi mất');
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skConsentModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('skParentConsent')), 'Đồng Ý: Esc đóng, focus về nút Ký Đồng Ý');
  /* lỗi lưu */
  await page.click('.skParentConsent'); await w(500); await page.check('#skConsentCk');
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_dong_y') x.upsert = () => Promise.resolve({ error: { message: 'lỗi giả' } }); return x; }; });
  await page.click('#skConsentSave'); await w(600);
  ok(await q('#skConsentModal') === 1 && /Lưu thất bại: lỗi giả/.test(await page.textContent('#skConsentErr')) && await page.locator('#skConsentSave').isEnabled(), 'Đồng Ý: lỗi lưu hiện dưới ô, hộp còn, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  /* lưu đúng + bấm đôi */
  await page.evaluate(() => { const b = document.getElementById('skConsentSave'); b.click(); b.click(); }); await w(1200);
  const dy = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_dong_y').map(x => [x.da_ky, x.chu_ky_data]));
  const tt = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thanh_vien')[0].trang_thai);
  ok(await q('#skConsentModal') === 0 && dy.length === 1 && dy[0][0] === true && dy[0][1] === 'tick' && tt === 'da_ky_dong_y', 'Đồng Ý: lưu đúng 1 bản ghi (tick), trạng thái da_ky_dong_y ' + JSON.stringify(dy) + tt);
  /* Y tế vẫn mở được */
  await page.click('.skParentYte'); await w(600);
  ok(await q('#skYteModal') === 1, 'Khai Y Tế: vẫn mở hộp y tế'); await page.keyboard.press('Escape'); await w(300);
  /* chưa mở đăng ký */
  await page.evaluate(async () => { const c = SFIDES.db.client; const ev = SFIDES.db.table('giao_ly_su_kien').find(x => x.ten === 'Hè Lớn'); await c.from('giao_ly_su_kien').update({ trang_thai: 'dang_dien_ra' }).eq('id', ev.id); });
  await page.click('[data-nav="sukien"]'); await w(1000); await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200); await page.click('[data-sk-tab="roster"]'); await w(900);
  ok(await q('.skParentReg') === 0 && await q('.sk-pv__kid .sf-badge--neutral') >= 1, 'Chưa mở đăng ký: huy hiệu xám, không còn nút Đăng Ký');
  /* hộ không có em */
  await phuHuynh('hh-trong');
  ok(await q('.sk-pv .sf-state--compact .sf-state__text') === 1 && await q('.sk-pv__kid') === 0, 'Hộ không có em: trạng thái rỗng');
  await phuHuynh('hh-1');
  /* bố cục / tối / English */
  await page.click('.skParentConsent'); await w(500);
  await page.setViewportSize({ width: 1280, height: 400 }); await w(300);
  ok(await page.evaluate(() => document.querySelector('#skConsentModal .sf-modal__footer').getBoundingClientRect().bottom <= innerHeight + 1), 'Đồng Ý: cao 400 px chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => document.getElementById('skConsentModal').getBoundingClientRect().right <= innerWidth + 1), '600 px: hộp không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => [getComputedStyle(document.querySelector('.sk-pv__kid')).backgroundColor, getComputedStyle(document.querySelector('.sk-pv')).backgroundColor]);
  ok(dk[0] !== 'rgb(248, 250, 252)' && dk[1] !== 'rgb(255, 255, 255)', 'chế độ tối ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(900);
  const e1 = await page.evaluate(() => document.querySelector('.sk-pv').innerText);
  ok(/Register your child/i.test(e1) && /Sáng Bình/.test(e1) && !/[ăâđêôơư]/i.test(e1.replace(/Nguyễn An|Sáng Bình|✍️|🚑/g, '')), 'English: khối phụ huynh, tên em giữ nguyên ' + JSON.stringify(e1));
  await page.click('.skParentConsent'); await w(500);
  const e2 = await page.evaluate(() => document.getElementById('skConsentModal').innerText);
  ok(/Consent|agree/i.test(e2) && !/[ăâđêôơư]/i.test(e2.replace(/✍️/g, '').replace(/Hè Lớn/g, '')), 'English: hộp Đồng Ý ' + JSON.stringify(e2));
  await page.click('#skConsentSave'); await w(300);
  ok(/tick|check|agree/i.test(await page.textContent('#skConsentErr')) && !/[ăâđêôơư]/i.test(await page.textContent('#skConsentErr')), 'English: lỗi dưới ô ' + await page.textContent('#skConsentErr'));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
