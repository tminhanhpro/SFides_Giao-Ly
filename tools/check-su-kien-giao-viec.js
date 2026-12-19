#!/usr/bin/env node
/* 7.3e2 — Sự Kiện › tab Phân Công: hộp Giao Việc / Chi Tiết Công Việc.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-giao-viec.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  let dlg = 'dismiss';
  page.removeAllListeners('dialog'); page.on('dialog', d => dlg === 'accept' ? d.accept() : d.dismiss());
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    await c.from('profiles').insert([{ id: 'ht-1', full_name: 'Sáng Huynh Trưởng', role: 'huynh_truong' }, { id: 'glv-1', full_name: 'Lan Giáo Viên', role: 'giao_ly_vien' }]);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Hè Lớn', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    const mk = async o => (await c.from('giao_ly_su_kien_task').insert(Object.assign({ su_kien_id: a.id }, o)).select().single()).data;
    const t1 = await mk({ ten: 'Dựng lều', do_uu_tien: 'khan', trang_thai: 'chua_nhan', ghi_chu: 'Cần 4 người' });
    await mk({ ten: 'Việc nhỏ', do_uu_tien: 'trung_binh', trang_thai: 'chua_nhan', task_cha_id: t1.id });
    await mk({ ten: 'Mua dây', do_uu_tien: 'thap', trang_thai: 'dang_lam' });
    const t4 = await mk({ ten: 'Sáng', do_uu_tien: 'cao', trang_thai: 'dang_lam' });
    await mk({ ten: 'Tối', do_uu_tien: 'thap', trang_thai: 'chua_nhan', task_cha_id: t4.id });
    await c.from('giao_ly_su_kien_task_nguoi_nhan').insert({ task_id: t1.id, profile_id: 'ht-1', la_truong_nhom: true });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  await page.locator('article.sk-card', { hasText: 'Hè Lớn' }).click(); await w(1200);
  await page.click('[data-sk-tab="kanban"]'); await w(1000);
  const act = () => page.evaluate(() => document.activeElement.id || document.activeElement.className);
  const tasks = () => page.evaluate(() => SFIDES.db.table('giao_ly_su_kien_task').map(t => ({ id: t.id, ten: t.ten, tt: t.trang_thai, pri: t.do_uu_tien, cha: t.task_cha_id, note: t.ghi_chu, han: t.han_chot })));
  const asg = name => page.evaluate(n => { const T = SFIDES.db.table('giao_ly_su_kien_task').find(x => x.ten === n); return T ? SFIDES.db.table('giao_ly_su_kien_task_nguoi_nhan').filter(x => x.task_id === T.id).map(x => x.profile_id + (x.la_truong_nhom ? '*' : '')) : null; }, name);
  const card = n => page.locator('.sk-task-card').filter({ has: page.locator('.sk-task__name', { hasText: new RegExp('^' + n + '$') }) }).first();

  /* ===== GIAO VIỆC MỚI ===== */
  await page.click('#skTaskAdd'); await w(700);
  ok(await q('.sf-modal.is-open > #skTaskModal.sf-modal__box.sf-modal--md[role="dialog"][aria-modal="true"]') === 1 && await page.getAttribute('#skTaskModal', 'aria-labelledby') === 'skTkTitle', 'mở: .sf-modal có role=dialog, aria-modal, aria-labelledby');
  ok(await page.textContent('#skTkTitle') === 'Giao Việc Mới' && await q('#skTaskModal .sf-modal__header') === 1 && await q('#skTaskForm.sf-modal__body') === 1 && await q('#skTaskModal .sf-modal__footer') === 1, 'tiêu đề "Giao Việc Mới", đầu / thân (form) / chân');
  ok(await act() === 'skTkTen' && await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'focus vào ô Tên việc, khóa cuộn nền');
  ok(await page.evaluate(() => ['skTkTen', 'skTkHan'].every(i => document.getElementById(i).classList.contains('sf-input')) && document.getElementById('skTkPri').classList.contains('sf-select') && document.getElementById('skTkTt').classList.contains('sf-select') && document.getElementById('skTkNote').classList.contains('sf-textarea') && ['skTkTen', 'skTkPri', 'skTkHan', 'skTkTt', 'skTkNote'].every(i => !!document.querySelector('label[for="' + i + '"]'))), 'ô dùng thành phần chung, nhãn gắn bằng for/id');
  ok(await q('#skTaskModal label[for="skTkTen"].sf-label--req') === 1 && await q('#skTaskAddSub') === 0 && await q('#skTaskDel') === 0, 'dấu * ở Tên việc; việc mới chưa có + Việc con / Xoá');
  const opts = await page.evaluate(() => [...document.querySelectorAll('#skTkTt option')].map(o => o.value + ':' + o.textContent));
  ok(opts.join('|') === 'chua_nhan:Chưa Nhận|da_nhan:Đã Nhận|dang_lam:Đang Làm|cho_duyet:Chờ Duyệt|hoan_thanh:Hoàn Thành', 'ô trạng thái hiện nhãn, giá trị vẫn là mã cũ ' + JSON.stringify(opts));
  await page.waitForSelector('.skTkAssigneeCk'); 
  ok(await q('.skTkAssigneeCk.sf-check__input') === 2 && await page.getAttribute('#skTkAssignees', 'role') === 'group' && await page.getAttribute('#skTkAssignees', 'aria-busy') === null, 'danh sách phụ trách: 2 ô tick sf-check, hết trạng thái bận');
  /* tên trống */
  await page.click('#skTaskModal button[type=submit]'); await w(300);
  ok(await page.isVisible('#skTkTenErr') && await page.getAttribute('#skTkTen', 'aria-invalid') === 'true' && await act() === 'skTkTen' && (await tasks()).length === 5, 'tên trống: lỗi dưới ô, viền đỏ, focus về ô, chưa ghi gì');
  await page.fill('#skTkTen', 'Dựng bếp'); await w(100);
  ok(!(await page.isVisible('#skTkTenErr')) && await page.getAttribute('#skTkTen', 'aria-invalid') === null, 'gõ lại thì lỗi mất');
  await page.selectOption('#skTkPri', 'cao'); await page.fill('#skTkHan', '2026-12-25T09:30'); await page.fill('#skTkNote', 'Mang bếp gas');
  await page.locator('.skTkAssigneeCk').nth(0).check(); await page.locator('.skTkAssigneeCk').nth(1).check();
  await page.evaluate(() => { const b = document.querySelector('#skTaskModal button[type=submit]'), f = document.getElementById('skTaskForm'); b.click(); b.click(); f.requestSubmit(); }); await w(1200);
  const T1 = (await tasks()).filter(t => t.ten === 'Dựng bếp');
  ok(T1.length === 1 && T1[0].pri === 'cao' && T1[0].note === 'Mang bếp gas' && /^2026-12-25/.test(T1[0].han || '') && T1[0].tt === 'chua_nhan', 'lưu thật; bấm Lưu 3 lần cùng nhịp (2 click + requestSubmit) chỉ tạo 1 việc');
  ok((await asg('Dựng bếp')).length === 2 && (await asg('Dựng bếp'))[0].endsWith('*'), 'người phụ trách 2 người, người đầu là trưởng nhóm');
  ok(await q('#skTaskModal') === 0 && await q('.sf-modal') === 0 && !(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open'))), 'đóng hộp, mở khóa cuộn');
  const fa = await page.evaluate(() => { const e = document.activeElement; return [e.tagName, e.id, e.className, (e.textContent || '').slice(0, 40)]; });
  ok(fa[2].includes('sk-task-card') && /Dựng bếp/.test(fa[3]), 'focus về thẻ việc vừa tạo ' + JSON.stringify(fa));
  ok(await page.textContent('.sk-kb-col[data-col="chua_nhan"] .sk-kb__title .sf-badge') === '2', 'bảng vẽ lại: cột Chưa Nhận có 2 việc (không tính việc con)');

  /* ===== CHI TIẾT / SỬA ===== */
  await card('Dựng lều').click(); await w(700);
  ok(await page.textContent('#skTkTitle') === 'Chi Tiết Công Việc' && await page.inputValue('#skTkTen') === 'Dựng lều' && await page.inputValue('#skTkPri') === 'khan' && await page.inputValue('#skTkTt') === 'chua_nhan' && await page.inputValue('#skTkNote') === 'Cần 4 người', 'mở chi tiết: dữ liệu đúng');
  await page.waitForSelector('.skTkAssigneeCk');
  ok(await page.evaluate(() => [...document.querySelectorAll('.skTkAssigneeCk')].filter(e => e.checked).map(e => e.value).join()) === 'ht-1', 'người phụ trách đang chọn được đánh dấu');
  const subs = await page.evaluate(() => [...document.querySelectorAll('#skTaskModal .sk-tk__sub')].map(e => e.textContent.trim()));
  ok(subs.length === 1 && /Việc nhỏ/.test(subs[0]) && /Chưa Nhận/.test(subs[0]) && await q('#skTaskModal .sk-tk__sub [data-no-i18n]') === 1, 'danh sách việc con: tên + nhãn trạng thái (không hiện mã thô) ' + JSON.stringify(subs));
  ok(await q('#skTaskAddSub.sf-btn--secondary') === 1 && await q('#skTaskDel.sf-btn--danger-soft') === 1, 'có + Việc con và Xoá');
  await page.selectOption('#skTkTt', 'dang_lam'); await page.fill('#skTkNote', 'Đã có lều'); await page.click('#skTaskModal button[type=submit]'); await w(1000);
  const D1 = (await tasks()).find(t => t.ten === 'Dựng lều');
  ok(D1.tt === 'dang_lam' && D1.note === 'Đã có lều' && D1.pri === 'khan' && (await asg('Dựng lều')).join() === 'ht-1*', 'sửa: trạng thái + ghi chú đổi, người phụ trách giữ nguyên');
  ok(await q('#skTaskModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('sk-task-card') && /Dựng lều/.test(document.activeElement.textContent)), 'lưu xong đóng hộp, focus về thẻ');
  /* bỏ chọn người phụ trách rồi lưu */
  await card('Dựng lều').click(); await w(600); await page.waitForSelector('.skTkAssigneeCk');
  await page.locator('.skTkAssigneeCk').nth(0).check(); await page.locator('.skTkAssigneeCk').nth(1).uncheck();
  await page.click('#skTaskModal button[type=submit]'); await w(900);
  ok((await asg('Dựng lều')).join() === 'glv-1*', 'đổi người phụ trách: ht-1 bỏ, glv-1 thêm');

  /* ===== LỖI TẢI DANH SÁCH: không được xoá mất người phụ trách ===== */
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'profiles') x.select = () => ({ in: () => ({ order: () => Promise.resolve({ error: { message: 'mất mạng' } }) }) }); return x; }; });
  await card('Dựng lều').click(); await w(700);
  ok(await page.isVisible('#skTkAssignees [role="alert"]') && /Tải danh sách thất bại: mất mạng/.test(await page.textContent('#skTkAssignees')) && await q('.skTkAssigneeCk') === 0, 'tải danh sách lỗi: báo trong hộp, không có ô tick');
  await page.fill('#skTkNote', 'ghi chú mới'); await page.click('#skTaskModal button[type=submit]'); await w(900);
  ok((await tasks()).find(t => t.ten === 'Dựng lều').note === 'ghi chú mới' && (await asg('Dựng lều')).join() === 'glv-1*', 'lưu khi danh sách chưa tải được: ghi chú đổi, người phụ trách KHÔNG bị xoá');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });

  /* ===== LỖI LƯU ===== */
  await card('Mua dây').click(); await w(600);
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__o = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_task') x.update = () => ({ eq: () => Promise.resolve({ error: { message: 'lỗi giả' } }) }); return x; }; });
  await page.selectOption('#skTkTt', 'cho_duyet'); await page.click('#skTaskModal button[type=submit]'); await w(700);
  ok(await q('#skTaskModal') === 1 && await page.isVisible('#skTkErr') && /Lưu thất bại: lỗi giả/.test(await page.textContent('#skTkErr')) && await page.isEnabled('#skTaskModal button[type=submit]') && await page.getAttribute('#skTaskModal', 'aria-busy') === null, 'lỗi lưu: báo ở chân hộp, hộp còn, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__o; });
  await page.click('#skTaskModal button[type=submit]'); await w(900);
  ok((await tasks()).find(t => t.ten === 'Mua dây').tt === 'cho_duyet' && await q('#skTaskModal') === 0, 'hết lỗi: lưu lại được');

  /* ===== VIỆC CON ===== */
  await card('Dựng lều').click(); await w(600); await page.waitForSelector('.skTkAssigneeCk');
  await page.click('#skTaskAddSub'); await w(600);
  ok(await q('#skTaskModal') === 1 && await q('.sf-modal') === 1 && await page.textContent('#skTkTitle') === 'Giao Việc Mới' && /Việc con của:\s*Dựng lều/.test(await page.textContent('#skTaskModal .sk-tk__parent')), '+ Việc con: chỉ còn 1 hộp mới, có dòng "Việc con của: Dựng lều"');
  await page.fill('#skTkTen', 'Cắm cọc'); await page.click('#skTaskModal button[type=submit]'); await w(900);
  const sc = (await tasks()).find(t => t.ten === 'Cắm cọc'), pa = (await tasks()).find(t => t.ten === 'Dựng lều');
  ok(sc && sc.cha === pa.id && await q('.sk-kb-col[data-col="chua_nhan"] .sk-task-card:has-text("Cắm cọc")') === 0 && /2 việc con/.test(await card('Dựng lều').textContent()), 'việc con lưu đúng task_cha_id, không hiện như việc riêng, thẻ cha báo "2 việc con"');

  /* ===== XOÁ ===== */
  const nBefore = (await tasks()).length;
  await card('Mua dây').click(); await w(600); dlg = 'dismiss';
  await page.click('#skTaskDel'); await w(500);
  ok(await q('#skTaskModal') === 1 && (await tasks()).length === nBefore, 'Xoá → Hủy hộp xác nhận: không xoá, hộp còn');
  dlg = 'accept'; await page.click('#skTaskDel'); await w(900);
  ok(await q('#skTaskModal') === 0 && (await tasks()).length === nBefore - 1 && !(await tasks()).some(t => t.ten === 'Mua dây') && await act() === 'skTaskAdd', 'Xoá → đồng ý: xoá thật, đóng hộp, focus về nút Giao Việc Mới');
  dlg = 'dismiss';

  /* ===== BÀN PHÍM / ĐÓNG ===== */
  await card('Dựng bếp').click(); await w(600);
  await page.keyboard.press('Escape'); await w(300);
  ok(await q('#skTaskModal') === 0 && await page.evaluate(() => document.activeElement.classList.contains('sk-task-card')), 'Esc đóng, focus về thẻ đã mở');
  await card('Dựng bếp').click(); await w(500);
  await page.mouse.click(5, 5); await w(300);
  ok(await q('#skTaskModal') === 1, 'bấm nền mờ không đóng (khỏi mất dữ liệu đang nhập)');
  for (let i = 0; i < 25; i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.getElementById('skTaskModal').contains(document.activeElement)), 'Tab giữ trong hộp');
  await page.click('#skTaskModal header [data-sk-close]'); await w(300);
  ok(await q('#skTaskModal') === 0, 'nút ✕ đóng');
  await card('Dựng bếp').click(); await w(500); await page.click('#skTaskModal footer [data-sk-close]'); await w(300);
  ok(await q('#skTaskModal') === 0, 'nút Đóng đóng');

  /* ===== BỐ CỤC ===== */
  await card('Dựng bếp').click(); await w(500);
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  const ft = await page.evaluate(() => { const f = document.querySelector('#skTaskModal .sf-modal__footer').getBoundingClientRect(); return [Math.round(f.bottom), innerHeight]; });
  ok(ft[0] <= ft[1], 'cửa sổ cao 420 px: chân hộp (Lưu/Xoá) vẫn thấy ' + JSON.stringify(ft));
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const a = document.getElementById('skTkPri').getBoundingClientRect(), b = document.getElementById('skTkHan').getBoundingClientRect(); return b.top > a.top; }) && await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth + 1), '480 px: Độ ưu tiên / Hạn chót xếp dọc, không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(300);
  await page.click('#skTaskModal footer [data-sk-close]'); await w(200);

  /* ===== TỐI ===== */
  await page.click('[data-theme-now]'); await w(400);
  await card('Dựng bếp').click(); await w(500);
  const dk = await page.evaluate(() => { const b = document.querySelector('#skTaskModal'), i = document.getElementById('skTkTen'); return [getComputedStyle(b).backgroundColor, getComputedStyle(i).backgroundColor, getComputedStyle(document.getElementById('skTkTen')).color]; });
  ok(dk[0] !== 'rgb(255, 255, 255)' && dk[1] !== 'rgb(255, 255, 255)' && dk[2] !== dk[1], 'chế độ tối: hộp và ô nhập đổi màu ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(200); await page.click('[data-theme-now]'); await w(300);

  /* ===== ENGLISH (tên việc "Sáng" / "Tối" trùng từ điển phải giữ nguyên) ===== */
  await page.click('[data-shell-lang]'); await w(900);
  await card('Sáng').click(); await w(700);
  const en = await page.evaluate(() => document.getElementById('skTaskModal').innerText + ' || ' + [...document.querySelectorAll('#skTkTt option')].map(o => o.textContent).join(','));
  ok(/Task details|Task detail/i.test(en) && /Task name/.test(en) && /Priority/.test(en) && /Deadline/.test(en) && /Status/.test(en) && /Subtask/i.test(en), 'English: tiêu đề và nhãn ' + JSON.stringify(en.slice(0, 200)));
  ok(/Not started,Accepted,In progress,Awaiting review,Completed/.test(en) && !/[ăâđêôơưáàảãạ]/i.test(en.replace(/Sáng Huynh Trưởng|Lan Giáo Viên|Sáng|Tối/g, '')), 'English: nhãn trạng thái, không còn chữ Việt ngoài tên dữ liệu ' + JSON.stringify(en.slice(180)));
  ok(await page.evaluate(() => [...document.querySelectorAll('#skTaskModal .sk-tk__subname')].map(e => e.textContent).join()) === 'Tối', 'English: việc con tên "Tối" giữ nguyên');
  await page.keyboard.press('Escape'); await w(200);
  await page.click('#skTaskAdd'); await w(600); await page.click('#skTaskModal button[type=submit]'); await w(300);
  ok(/Please enter the task name/.test(await page.textContent('#skTkTenErr')), 'English: lỗi dưới ô tên việc');
  await page.keyboard.press('Escape'); await w(200);
  await page.click('[data-shell-lang]'); await w(500);

  /* ===== KHÔNG PHẢI QUẢN LÝ ===== */
  await page.evaluate(() => { window.currentUser = { id: 'glv-1', role: 'giao_ly_vien', roles: ['giao_ly_vien'], full_name: 'Lan Giáo Viên' }; });
  await page.click('[data-sk-tab="roster"]'); await w(500); await page.click('[data-sk-tab="kanban"]'); await w(900);
  await card('Dựng lều').click(); await w(700);
  ok(await page.getAttribute('#skTkTen', 'readonly') !== null && await page.isDisabled('#skTkPri') && await page.isDisabled('#skTkHan') && await q('#skTkAssignees') === 0 && await q('#skTaskAddSub') === 0 && await q('#skTaskDel') === 0 && await q('#skTaskModal label.sf-label--req') === 0, 'GLV: tên chỉ đọc, ưu tiên/hạn chót khóa, không có danh sách phụ trách / + Việc con / Xoá / dấu *');
  ok(await act() === 'skTkTt', 'GLV: focus vào ô Trạng thái');
  await page.evaluate(() => document.getElementById('skTkTen').removeAttribute('readonly')); await page.fill('#skTkTen', 'ĐỔI TÊN TRÁI PHÉP'); await page.selectOption('#skTkTt', 'hoan_thanh');
  await page.click('#skTaskModal button[type=submit]'); await w(900);
  const g = (await tasks()).find(t => t.id === pa.id);
  ok(g.ten === 'Dựng lều' && g.tt === 'hoan_thanh' && (await asg('Dựng lều')).join() === 'glv-1*', 'GLV: đổi được trạng thái, KHÔNG đổi được tên, người phụ trách giữ nguyên');

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
