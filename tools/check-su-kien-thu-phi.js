#!/usr/bin/env node
/* 7.3d3b — Sự Kiện › hộp Thu Phí: sf-modal, gợi ý số tiền, lỗi dưới ô, ghi 1 lần, Sổ Thu Chi, lỗi RPC / lỗi ghi sổ, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-thu-phi.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Thử', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert([{ lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An' }, { lop_id: L.id, ho_ten: 'Sáng', full_name: 'Sáng' }]).select()).data;
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', phi_tham_gia: 100000, thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien_thanh_vien').insert(hv.map(h => ({ su_kien_id: a.id, hoc_vien_id: h.id, phi_da_nop: 0 })));
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  const row = n => page.locator('tr[data-tv]', { hasText: n });
  const open = async n => { await row(n).locator('.skBtnThuPhi').click(); await w(500); };
  const paid = n => page.evaluate(n => { const hv = SFIDES.db.table('giao_ly_hoc_vien').find(h => h.ho_ten === n); return SFIDES.db.table('giao_ly_su_kien_thanh_vien').find(x => x.hoc_vien_id === hv.id).phi_da_nop; }, n);
  const TC = () => page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_thu_chi').map(x => ({ l: x.loai, n: x.noi_dung, s: x.so_tien, tv: !!x.thanh_vien_id })));
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);

  await open('Nguyễn An');
  ok(await q('.sf-modal.is-open > #skThuPhiModal.sf-modal__box[role="dialog"][aria-modal="true"]') === 1 && await q('#skThuPhiModal .sf-modal__header #skThuPhiTitle') === 1 && await q('#skThuPhiModal .sf-modal__footer') === 1, 'hộp .sf-modal có role/aria, đầu + chân');
  ok(/Thu Phí Trại — Nguyễn An/.test(await page.textContent('#skThuPhiTitle')), 'tiêu đề có tên em');
  ok(/Phí quy định: 100\.000đ — Đã đóng trước đó: 0đ/.test(await page.textContent('.sk-tp__sum')), 'dòng tóm tắt phí ' + await page.textContent('.sk-tp__sum'));
  ok(await page.inputValue('#skThuPhiSoTien') === '100.000' && await q('#skThuPhiSoTien.sf-input[data-gx-money="1"]') === 1 && await q('label[for="skThuPhiSoTien"].sf-label--req') === 1, 'gợi ý 100.000, sf-input, nhãn có dấu *');
  ok(await act() === 'skThuPhiSoTien', 'focus vào ô số tiền');
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skThuPhiModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('skBtnThuPhi')), 'Esc đóng, focus về nút phí');
  ok(await paid('Nguyễn An') === 0 && (await TC()).length === 0, 'đóng không ghi gì');
  /* lỗi dưới ô */
  await open('Nguyễn An'); await page.fill('#skThuPhiSoTien', ''); await page.click('#skThuPhiModal button[type=submit]'); await w(300);
  ok(await page.isVisible('#skThuPhiErr') && await page.getAttribute('#skThuPhiSoTien', 'aria-invalid') === 'true' && await act() === 'skThuPhiSoTien' && await q('#skThuPhiModal') === 1, 'bỏ trống: lỗi dưới ô + aria-invalid, hộp còn');
  await page.fill('#skThuPhiSoTien', '0'); await page.click('#skThuPhiModal button[type=submit]'); await w(300);
  ok(await page.isVisible('#skThuPhiErr') && await paid('Nguyễn An') === 0, 'số 0: vẫn báo lỗi, không ghi');
  await page.fill('#skThuPhiSoTien', ''); await page.type('#skThuPhiSoTien', '60000'); await w(100);
  ok(await page.inputValue('#skThuPhiSoTien') === '60.000' && !(await page.isVisible('#skThuPhiErr')), 'gõ 60000 → "60.000", lỗi mất');
  /* ghi 1 lần dù bấm dồn */
  await page.evaluate(() => { const f = document.getElementById('skThuPhiForm'), b = document.querySelector('#skThuPhiModal button[type=submit]'); b.click(); f.requestSubmit(); b.click(); });
  await w(1500);
  ok(await paid('Nguyễn An') === 60000, 'bấm dồn: phí chỉ cộng 1 lần (' + await paid('Nguyễn An') + ')');
  const tc = await TC();
  ok(tc.length === 1 && tc[0].l === 'thu' && tc[0].s === 60000 && /^Phí tham gia — Nguyễn An$/.test(tc[0].n) && tc[0].tv, 'Sổ Thu Chi: 1 dòng đúng ' + JSON.stringify(tc));
  ok(await q('#skThuPhiModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('skBtnThuPhi')), 'ghi xong đóng hộp, focus về nút phí của hàng');
  /* lần 2: gợi ý phần còn lại */
  await open('Nguyễn An');
  ok(/Đã đóng trước đó: 60\.000đ/.test(await page.textContent('.sk-tp__sum')) && await page.inputValue('#skThuPhiSoTien') === '40.000', 'lần 2: gợi ý phần còn lại 40.000');
  await page.click('#skThuPhiModal button[type=submit]'); await w(1500);
  ok(await paid('Nguyễn An') === 100000 && (await TC()).length === 2 && /Đã đóng/.test(await row('Nguyễn An').locator('.skBtnThuPhi').textContent()), 'lần 2: đủ 100.000, huy hiệu "Đã đóng"');
  /* lỗi RPC */
  await open('Sáng'); await page.fill('#skThuPhiSoTien', '30000');
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.rpc; window.__r = o; c.rpc = () => Promise.resolve({ error: { message: 'lỗi rpc giả' } }); });
  await page.click('#skThuPhiModal button[type=submit]'); await w(700);
  const b1 = page.locator('#skThuPhiModal button[type=submit]');
  ok(await q('#skThuPhiModal') === 1 && /Cập nhật thất bại: lỗi rpc giả/.test(await page.textContent('#skThuPhiErr')) && await b1.isEnabled() && (await b1.textContent()).trim() === 'Ghi Nhận Đã Thu' && await paid('Sáng') === 0 && (await TC()).length === 2, 'lỗi RPC: hộp còn, lỗi dưới ô, nút bật lại, chưa ghi gì');
  await page.evaluate(() => { SFIDES.db.client.rpc = window.__r; });
  /* lỗi ghi sổ sau khi đã cộng phí → đóng, không cho ghi lại */
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thu_chi') x.insert = () => Promise.resolve({ error: { message: 'sổ lỗi giả' } }); return x; }; });
  await page.click('#skThuPhiModal button[type=submit]'); await w(1500);
  ok(await q('#skThuPhiModal') === 0 && await paid('Sáng') === 30000 && (await TC()).length === 2, 'lỗi ghi sổ: phí đã cộng 30.000 một lần, hộp đóng, sổ chưa có dòng (có cảnh báo)');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  /* bố cục / tối */
  await open('Sáng');
  await page.setViewportSize({ width: 1280, height: 380 }); await w(300);
  ok(await page.evaluate(() => { const b = document.getElementById('skThuPhiModal').getBoundingClientRect(), f = document.querySelector('#skThuPhiModal .sf-modal__footer').getBoundingClientRect(); return b.bottom <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), 'cao 380 px: chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => document.getElementById('skThuPhiModal').getBoundingClientRect().right <= innerWidth + 1), '600 px: không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-theme-now]'); await w(400); await open('Sáng');
  const dk = await page.evaluate(() => [getComputedStyle(document.getElementById('skThuPhiModal')).backgroundColor, getComputedStyle(document.querySelector('.sk-tp__sum')).backgroundColor, getComputedStyle(document.getElementById('skThuPhiSoTien')).backgroundColor]);
  ok(dk[0] !== 'rgb(255, 255, 255)' && dk[2] !== 'rgb(255, 255, 255)', 'chế độ tối ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(800); await open('Sáng');
  const en = await page.evaluate(() => document.getElementById('skThuPhiModal').innerText);
  ok(/Camp fee — Sáng/.test(en) && /Required fee: 100\.000đ — Already paid: 30\.000đ/.test(en) && /Amount collected this time/.test(en) && /Record payment/.test(en) && /Cancel/.test(en) && !/[ăâđêôơư]/i.test(en.replace(/Sáng/g, '').replace(/\d+\.\d+đ/g, '')), 'English: hộp Thu Phí, tên "Sáng" giữ nguyên ' + JSON.stringify(en));
  await page.fill('#skThuPhiSoTien', ''); await page.click('#skThuPhiModal button[type=submit]'); await w(300);
  ok(/valid amount/i.test(await page.textContent('#skThuPhiErr')), 'English: lỗi dưới ô ' + await page.textContent('#skThuPhiErr'));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
