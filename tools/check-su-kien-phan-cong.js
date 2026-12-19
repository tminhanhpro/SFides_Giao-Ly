#!/usr/bin/env node
/* 7.3e1 — Sự Kiện › tab Phân Công: bảng kanban dùng thành phần chung (thẻ việc, huy hiệu, cột trống, kéo-thả, bàn phím).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-phan-cong.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    await c.from('profiles').insert([{ id: 'ht-1', full_name: 'Sáng Huynh Trưởng', role: 'huynh_truong' }]);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    const past = new Date(Date.now() - 3 * 86400e3).toISOString(), fut = new Date(Date.now() + 5 * 86400e3).toISOString();
    const mk = async (o) => (await c.from('giao_ly_su_kien_task').insert(Object.assign({ su_kien_id: a.id }, o)).select().single()).data;
    const t1 = await mk({ ten: 'Dựng lều', do_uu_tien: 'khan', trang_thai: 'chua_nhan', han_chot: past });
    await mk({ ten: 'Mua dây', do_uu_tien: 'thap', trang_thai: 'dang_lam', han_chot: fut });
    await mk({ ten: 'Soạn lịch', do_uu_tien: 'cao', trang_thai: 'da_nhan' });
    await mk({ ten: 'Việc nhỏ', do_uu_tien: 'trung_binh', trang_thai: 'chua_nhan', task_cha_id: t1.id });
    await c.from('giao_ly_su_kien_task_nguoi_nhan').insert({ task_id: t1.id, profile_id: 'ht-1', la_truong_nhom: true });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="kanban"]'); await w(1000);
  const cnt = k => page.textContent('.sk-kb-col[data-col="' + k + '"] .sk-kb__title .sf-badge');

  ok(await q('.sk-kb__bar #skTaskAdd.sf-btn--primary') === 1 && await q('.sk-kb > section.sk-kb-col') === 4, 'thanh trên có nút Giao Việc Mới (sf-btn), 4 cột');
  ok(await cnt('chua_nhan') === '1' && await cnt('dang_lam') === '2' && await cnt('cho_duyet') === '0' && await cnt('hoan_thanh') === '0', 'sĩ số từng cột đúng (việc con không tính, da_nhan gộp Đang Làm)');
  ok(await q('.sk-kb-col[data-col="cho_duyet"] .sf-state--compact') === 1 && await q('.sk-kb-col[data-col="hoan_thanh"] .sk-task-card') === 0, 'cột trống có trạng thái rỗng');
  ok(await q('.sk-task-card.sf-card[role="button"][tabindex="0"]') === 3 && await q('.sk-task__name[data-no-i18n]') === 3, '3 thẻ việc: sf-card, focus được, tên không dịch');
  ok(await q('.sk-task-card .sf-badge--danger') === 1 && await q('.sk-task-card .sf-badge--neutral') === 1 && await q('.sk-task-card .sf-badge--warning') === 1, 'huy hiệu ưu tiên: Khẩn đỏ, Thấp xám, Cao vàng');
  const od = await page.evaluate(() => { const c = document.querySelector('.sk-task-card--overdue'); return c && [c.textContent.includes('Dựng lều'), /Quá hạn/.test(c.textContent), /1 việc con/.test(c.textContent), /Sáng Huynh Trưởng ⭐/.test(c.textContent), getComputedStyle(c).borderTopColor]; });
  ok(od && od[0] && od[1] && od[2] && od[3] && od[4] !== 'rgb(226, 232, 240)', 'thẻ quá hạn: viền đỏ, "(Quá hạn)", "1 việc con", người phụ trách ⭐ ' + JSON.stringify(od));
  ok(await page.getAttribute('.sk-task-card >> nth=0', 'draggable') === 'true', 'quản lý: thẻ kéo được');
  /* bàn phím */
  await page.locator('.sk-task-card', { hasText: 'Mua dây' }).focus(); await page.keyboard.press('Enter'); await w(500);
  ok(await q('#skTaskModal') === 1, 'Enter trên thẻ mở chi tiết việc');
  await page.evaluate(() => document.querySelector('#skTaskModal [data-sk-close]').click()); await w(300);
  /* kéo-thả */
  await page.dragAndDrop('.sk-task-card:has-text("Mua dây")', '.sk-kb-col[data-col="cho_duyet"] .sk-kb__list'); await w(1200);
  const st = await page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_task').find(x => x.ten === 'Mua dây').trang_thai);
  ok(st === 'cho_duyet' && await cnt('cho_duyet') === '1' && await cnt('dang_lam') === '1' && await q('.sk-kb-col[data-col="cho_duyet"] .sf-state') === 0, 'kéo sang Chờ Duyệt: ghi trạng thái, đếm lại, bỏ trạng thái rỗng (' + st + ')');
  ok(await q('.sk-kb-col.is-drop') === 0, 'thả xong: không còn viền kéo');
  /* nhấp thẻ vẫn mở */
  await page.locator('.sk-task-card', { hasText: 'Soạn lịch' }).click(); await w(500);
  ok(await q('#skTaskModal') === 1, 'bấm thẻ mở chi tiết'); await page.evaluate(() => document.querySelector('#skTaskModal [data-sk-close]').click()); await w(300);
  /* bố cục */
  await page.setViewportSize({ width: 1000, height: 800 }); await w(300);
  const cols = () => page.evaluate(() => new Set([...document.querySelectorAll('.sk-kb-col')].map(e => Math.round(e.getBoundingClientRect().top))).size);
  ok(await cols() === 2, '1000 px: lưới 2 cột (2 hàng)');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await cols() === 4 && await page.evaluate(() => [...document.querySelectorAll('.sk-kb-col')].every(e => e.getBoundingClientRect().width > 100)), '600 px: xếp dọc 1 cột');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(300);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => [getComputedStyle(document.querySelector('.sk-kb-col')).backgroundColor, getComputedStyle(document.querySelector('.sk-task-card:not(.sk-task-card--overdue)')).backgroundColor]);
  ok(dk[0] !== 'rgb(248, 250, 252)' && dk[1] !== 'rgb(255, 255, 255)', 'chế độ tối ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* không phải quản lý */
  await page.evaluate(() => { window.currentUser = { id: 'gv-1', role: 'giao_ly_vien', roles: ['giao_ly_vien'], full_name: 'GLV' }; });
  await page.click('[data-sk-tab="roster"]'); await w(500); await page.click('[data-sk-tab="kanban"]'); await w(900);
  ok(await q('#skTaskAdd') === 0 && await page.getAttribute('.sk-task-card >> nth=0', 'draggable') === 'false', 'không phải quản lý: không có nút Giao Việc, thẻ không kéo được');
  /* English */
  await page.click('[data-shell-lang]'); await w(900);
  const e1 = await page.evaluate(() => document.getElementById('skDetailPane').innerText);
  ok(/Work assignments|Task/i.test(e1) && /No tasks yet/.test(e1) && /Assigned to|Owner|In charge/i.test(e1) && !/[ăâđêôơư]/i.test(e1.replace(/Dựng lều|Mua dây|Soạn lịch|Sáng Huynh Trưởng|📋|⭐/g, '')), 'English ' + JSON.stringify(e1.slice(0, 330)));
  await page.click('[data-shell-lang]'); await w(400);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
