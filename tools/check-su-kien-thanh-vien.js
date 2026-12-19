#!/usr/bin/env node
/* 7.3d1 — Sự Kiện › Thành Viên & Điểm Danh (nhân sự): thanh công cụ, tiến độ, bảng, huy hiệu, điểm danh + tiêu điểm, 900 px, tối, English, rỗng.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-thanh-vien.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const L = (await c.from('giao_ly_lop').insert({ ten_lop: 'Lớp Sáng', nien_khoa: '2026-2027' }).select().single()).data;
    const hv = (await c.from('giao_ly_hoc_vien').insert([{ lop_id: L.id, ho_ten: 'Nguyễn An', full_name: 'Nguyễn An', ten_thanh: 'Phêrô', giao_khu: 'Khu 1' }, { lop_id: L.id, ho_ten: 'Trần Chiều', full_name: 'Trần Chiều' }, { lop_id: L.id, ho_ten: 'Lê Ba', full_name: 'Lê Ba' }]).select()).data;
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', phi_tham_gia: 100000, si_so_du_kien: 10, thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Hoạt Động Trống', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    await c.from('giao_ly_su_kien_thanh_vien').insert([{ su_kien_id: a.id, hoc_vien_id: hv[0].id, phi_da_nop: 100000 }, { su_kien_id: a.id, hoc_vien_id: hv[1].id, phi_da_nop: 0 }, { su_kien_id: a.id, hoc_vien_id: hv[2].id, phi_da_nop: 0 }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(1000);
  ok(await q('#skDetailPane section.sf-card.sk-ro') === 1 && await q('table.sf-table--striped.sf-table--sticky tbody tr[data-tv]') === 3, 'thẻ + bảng 3 hàng');
  for (const id of ['skBtnQR', 'skBtnPrintQR', 'skBtnBulkHt', 'skBtnAddMember', 'skLuotSelect', 'skRosterCkAll', 'skOfflineBadge']) ok(await q('#' + id) === 1, 'giữ #' + id);
  ok(await q('#skBtnAddMember.sf-btn--primary') === 1 && await q('#skBtnQR.sf-btn--secondary') === 1 && await q('#skLuotSelect.sf-select') === 1, 'nút/ô chọn dùng thành phần chung');
  ok(/Đã tải 3\/10 em/.test(await page.textContent('#skRoSum')), 'tóm tắt "Đã tải 3/10 em"');
  ok(await q('#skOfflineBadge.hidden') === 1 && !(await page.isVisible('#skOfflineBadge')), 'dải offline ẩn khi không có hàng đợi');
  const fee = await page.locator('.skBtnThuPhi').evaluateAll(a => a.map(b => b.className.match(/sf-badge--(\w+)/)[1] + ':' + b.textContent.trim()));
  ok(fee[0] === 'success:Đã đóng' && fee[1] === 'danger:Chưa đóng — Thu', 'huy hiệu phí ' + JSON.stringify(fee));
  ok(await q('.skBtnYte.sf-btn') === 3 && await q('.skBtnAssignHT.sf-btn') === 3 && await q('.skBtnCheckin') === 9 && await q('.skBtnBaoThieu') === 3, 'nút từng hàng: 3 Y tế, 3 Gán HT, 9 điểm danh, 3 Báo thiếu');
  const ar = await page.evaluate(() => [document.getElementById('skRosterCkAll').getAttribute('aria-label'), ...[...document.querySelectorAll('.skRosterCk')].map(x => x.getAttribute('aria-label'))].join('|'));
  ok(ar === 'Chọn tất cả|Chọn học viên|Chọn học viên|Chọn học viên', 'ô tick có aria-label');
  /* chọn tất cả */
  await page.check('#skRosterCkAll'); ok(await q('.skRosterCk:checked') === 3, 'Chọn tất cả → 3 ô'); await page.uncheck('#skRosterCkAll');
  /* điểm danh */
  await page.selectOption('#skLuotSelect', 'sang'); await w(900);
  ok(/0\/3 em đã điểm danh lượt Sáng/.test(await page.textContent('#skRoSum')) && await page.getAttribute('.sk-ro .sk-bar', 'aria-valuenow') === '0', 'chọn lượt Sáng: 0/3 và thanh 0%');
  await page.locator('tr[data-tv]').nth(0).locator('[data-st="co_mat"]').click(); await w(1500);
  ok(/1\/3 em đã điểm danh/.test(await page.textContent('#skRoSum')) && await page.getAttribute('.sk-ro .sk-bar', 'aria-valuenow') === '33', 'Có mặt: 1/3, thanh 33%');
  const fo = await page.evaluate(() => { const e = document.activeElement; return e.classList.contains('skBtnCheckin') && e.dataset.st === 'co_mat' && e.closest('tr').querySelector('.sk-ro__name').textContent.includes('Nguyễn An'); });
  ok(fo, 'điểm danh xong tiêu điểm trả về đúng nút');
  const bd = await page.locator('tr[data-tv]').nth(0).locator('.sf-badge').allInnerTexts();
  ok(bd.some(x => /Sáng: co_mat/.test(x)), 'huy hiệu trạng thái lượt ' + JSON.stringify(bd));
  await page.locator('tr[data-tv]').nth(1).locator('[data-st="vang"]').click(); await w(1500);
  ok(/Sáng: vang/.test(await page.locator('tr[data-tv]').nth(1).textContent()) && await q('.sk-ro .sf-badge--danger') >= 1, 'Vắng → huy hiệu đỏ');
  /* hộp vẫn mở được */
  await page.click('.skBtnYte >> nth=0'); await w(500); ok(await q('#skYteModal, [id^="skYte"]') >= 1, 'Xem y tế vẫn mở hộp'); await page.keyboard.press('Escape'); await w(400);
  if (await q('#skYteModal')) await page.click('#skYteModal [data-sk-close]').catch(() => {}); await w(300);
  /* offline */
  await page.evaluate(id => localStorage.setItem('gx_sk_offline_' + id, JSON.stringify([{ id: 'x' }])), await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien').find(e => e.ten === 'Hè Lớn').id));
  await page.click('[data-sk-tab="agenda"]'); await w(500); await page.click('[data-sk-tab="roster"]'); await w(900);
  ok(await page.isVisible('#skOfflineBadge') && /1 lượt điểm danh đang chờ/.test(await page.textContent('#skOfflineBadge')), 'dải offline hiện khi có hàng đợi');
  await page.evaluate(() => localStorage.clear());
  /* bố cục */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const l = await page.evaluate(() => { const e = document.getElementById('skDetailView'), wr = document.querySelector('.sk-ro__wrap'); return { page: e.scrollWidth <= e.clientWidth + 1, scroll: getComputedStyle(wr).overflowX }; });
  ok(l.page && /auto|scroll/.test(l.scroll), '900px: trang không tràn, bảng cuộn trong khung ' + JSON.stringify(l));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ c: getComputedStyle(document.querySelector('.sk-ro')).backgroundColor, th: getComputedStyle(document.querySelector('.sk-ro th')).backgroundColor }));
  ok(dk.c !== 'rgb(255, 255, 255)' && dk.th !== 'rgb(241, 245, 249)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(800);
  const en = await page.evaluate(() => ({ h: document.querySelector('.sk-ro .sf-card__title').textContent.trim(), sum: document.getElementById('skRoSum').textContent, th: [...document.querySelectorAll('.sk-ro th')].map(x => x.textContent.trim()).filter(Boolean), btn: [...document.querySelectorAll('.sk-ro__tools button, .sk-ro tbody tr:first-child button')].map(b => b.textContent.trim()), al: [document.getElementById('skLuotSelect').getAttribute('aria-label'), document.getElementById('skRosterCkAll').getAttribute('aria-label'), document.querySelector('.skRosterCk').getAttribute('aria-label')], names: [...document.querySelectorAll('.sk-ro__name')].map(x => x.textContent) }));
  ok(!/[ăâđêôơư]/i.test(en.h + en.sum + en.th.join() + en.btn.join() + en.al.join()), 'English: tiêu đề, tóm tắt, cột, nút, aria-label ' + JSON.stringify(en));
  ok(en.names.includes('Phêrô Nguyễn An') && en.names.includes('Lê Ba'), 'English: tên học viên giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  /* rỗng */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Hoạt Động Trống' }).click(); await w(1200);
  await page.click('[data-sk-tab="roster"]'); await w(900);
  ok(await q('.sk-ro .sf-state--compact') === 1 && await q('.sk-ro table') === 0 && await q('#skBtnAddMember') === 1, 'rỗng: trạng thái rỗng, vẫn có nút Thêm Học Viên');
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
