#!/usr/bin/env node
/* 7.3f2 — hộp Ghi Khoản Thu/Chi: role/aria, focus, lỗi dưới ô, ghi 1 lần khi bấm dồn, Enter, chứng từ, lỗi lưu, Esc + trả focus, 420 px cao, 600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-ghi-khoan.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => { const c = SFIDES.db.client, t = new Date();
    await c.from('giao_ly_su_kien').insert({ ten: 'Trại Sổ A', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }); SFIDES.db.flush(); });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const rows = () => page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thu_chi').map(x => x.loai + '|' + x.noi_dung + '|' + x.so_tien));
  await page.locator('article.sk-card', { hasText: 'Trại Sổ A' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(900);
  const open = async () => { await page.click('#skTcAdd'); await w(500); };
  await open();
  ok(await q('#skTcModal.sf-modal__box.sf-modal--sm[role=dialog][aria-modal=true]') === 1 && await q('#skTcModal .sf-modal__header') === 1 && await q('#skTcModal .sf-modal__footer') === 1, 'sf-modal cỡ nhỏ, role/aria, đầu + chân');
  ok(await page.evaluate(() => document.activeElement.id === 'skTcLoai') && await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'focus vào ô Loại, khóa cuộn nền');
  ok(await q('#skTcModal .sf-select') === 1 && await q('#skTcModal .sf-input') === 3 && await q('#skTcModal label[for=skTcNoiDung].sf-label--req') === 1 && await q('#skTcModal label[for=skTcSoTien].sf-label--req') === 1, 'thành phần chung + nhãn có dấu *');
  /* lỗi trống */
  await page.click('#skTcModal button[type=submit]'); await w(300);
  ok(await page.isVisible('#skTcNdErr') && await page.isVisible('#skTcStErr') && await page.getAttribute('#skTcNoiDung', 'aria-invalid') === 'true' && await page.evaluate(() => document.activeElement.id) === 'skTcNoiDung', 'bỏ trống → lỗi dưới 2 ô, con trỏ về ô nội dung');
  await page.fill('#skTcNoiDung', 'a'); ok(!(await page.isVisible('#skTcNdErr')) && await page.isVisible('#skTcStErr'), 'gõ vào ô nào thì lỗi ô đó mất');
  await page.fill('#skTcNoiDung', 'Mua nước'); await page.fill('#skTcSoTien', '0'); await page.click('#skTcModal button[type=submit]'); await w(300);
  ok(await page.isVisible('#skTcStErr') && (await rows()).length === 0, 'số tiền 0 bị từ chối, chưa ghi gì');
  /* định dạng + bấm dồn */
  await page.fill('#skTcSoTien', ''); await page.type('#skTcSoTien', '250000'); ok(await page.inputValue('#skTcSoTien') === '250.000', 'số tiền nhóm dấu chấm 250.000');
  await page.selectOption('#skTcLoai', 'chi');
  await page.evaluate(() => { const b = document.querySelector('#skTcModal button[type=submit]'); b.click(); b.click(); b.click(); }); await w(1200);
  ok(JSON.stringify(await rows()) === JSON.stringify(['chi|Mua nước|250000']), 'bấm Lưu 3 lần cùng nhịp chỉ ghi 1 khoản ' + JSON.stringify(await rows()));
  ok(await q('#skTcModal') === 0 && await page.evaluate(() => document.activeElement.id) === 'skTcAdd' && await q('.sk-bd tbody tr') === 1, 'hộp đóng, bảng vẽ lại, tiêu điểm về nút Ghi Khoản');
  /* Enter lưu + chứng từ */
  await open(); await page.selectOption('#skTcLoai', 'thu'); await page.fill('#skTcNoiDung', 'Quyên góp'); await page.fill('#skTcSoTien', '1000000');
  await page.setInputFiles('#skTcFile', { name: 'ct.png', mimeType: 'image/png', buffer: Buffer.from('iVBORw0KGgo=', 'base64') });
  await page.press('#skTcSoTien', 'Enter'); await w(1500);
  const rs = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thu_chi').map(x => [x.noi_dung, !!x.chung_tu_url]));
  ok(rs.length === 2 && rs.find(r => r[0] === 'Quyên góp')[1] === true && await q('.skTcReceipt') === 1, 'Enter trong ô lưu; có chứng từ đính kèm ' + JSON.stringify(rs));
  /* Esc / Huỷ / ✕ / nền mờ */
  await open(); await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skTcModal') === 0 && await page.evaluate(() => document.activeElement.id) === 'skTcAdd', 'Esc đóng + trả tiêu điểm');
  await open(); await page.mouse.click(5, 5); await w(300); ok(await q('#skTcModal') === 1, 'bấm nền mờ không đóng (tránh mất dữ liệu)');
  await page.click('#skTcModal footer [data-sk-close]'); await w(300); ok(await q('#skTcModal') === 0, 'Huỷ đóng');
  await open(); await page.click('#skTcModal header [data-sk-close]'); await w(300); ok(await q('#skTcModal') === 0, '✕ đóng');
  await open(); await page.click('#skTcAdd', { force: true }).catch(() => {}); await w(200); ok(await q('#skTcModal') <= 1, 'không mở hai hộp');
  await page.keyboard.press('Escape'); await w(300);
  /* Tab giữ trong hộp */
  await open(); let inside = true; for (let i = 0; i < 9; i++) { await page.keyboard.press('Tab'); if (!await page.evaluate(() => !!document.activeElement.closest('#skTcModal'))) inside = false; } ok(inside, 'Tab xoay vòng trong hộp'); await page.keyboard.press('Escape'); await w(300);
  /* lỗi lưu */
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thu_chi') x.insert = () => Promise.resolve({ error: { message: 'sổ lỗi giả' } }); return x; }; });
  await open(); await page.fill('#skTcNoiDung', 'X'); await page.fill('#skTcSoTien', '5000'); await page.click('#skTcModal button[type=submit]'); await w(600);
  ok(await q('#skTcModal') === 1 && /sổ lỗi giả/.test(await page.textContent('#skTcErr')) && await page.isVisible('#skTcErr') && !(await page.isDisabled('#skTcModal button[type=submit]')), 'lỗi lưu → báo trong hộp, hộp còn, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = () => { throw new Error('ngoại lệ giả'); }; });
  await page.click('#skTcModal button[type=submit]'); await w(600);
  ok(/ngoại lệ giả/.test(await page.textContent('#skTcErr')) && !(await page.isDisabled('#skTcModal button[type=submit]')), 'ngoại lệ bất ngờ → báo trong hộp, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  /* kích thước, tối, English */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  ok(await page.evaluate(() => { const f = document.querySelector('#skTcModal .sf-modal__footer').getBoundingClientRect(); return f.bottom <= innerHeight + 1 && f.top >= 0; }), '420 px cao: chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const b = document.getElementById('skTcModal').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; }), '600 px: hộp không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await open();
  const dk = await page.evaluate(() => getComputedStyle(document.getElementById('skTcModal')).backgroundColor);
  ok(dk !== 'rgb(255, 255, 255)', 'chế độ tối đổi nền hộp ' + dk);
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); await open();
  await page.click('#skTcModal button[type=submit]'); await w(300);
  const en = await page.evaluate(() => ({ t: document.getElementById('skTcTitle').textContent, l: [...document.querySelectorAll('#skTcModal label')].map(e => e.textContent.trim()), o: [...document.querySelectorAll('#skTcLoai option')].map(e => e.textContent), e: [...document.querySelectorAll('#skTcModal .sf-field__error:not([hidden])')].map(e => e.textContent), b: [...document.querySelectorAll('#skTcModal footer button')].map(e => e.textContent.trim()) }));
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(JSON.stringify(en)), 'English: tiêu đề, nhãn, lựa chọn, lỗi, nút ' + JSON.stringify(en));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
