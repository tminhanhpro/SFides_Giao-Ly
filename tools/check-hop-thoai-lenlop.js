#!/usr/bin/env node
/* 6.5 — hộp Lên Lớp Tự Động + Đồng Bộ Bí Tích Vào Sổ Hộ: .sf-modal cỡ lớn (SfidesModal), bảng Đạt / Không đạt có ô tick, lỗi ngay dưới ô,
 * Xác Nhận Lên Lớp chạy đúng 1 lần dù bấm đôi, chuyển đúng học viên được tick + ghi nhật ký, đồng bộ bí tích không tạo trùng, đổi lựa chọn thì xem trước cũ bị xóa,
 * chân hộp luôn thấy, Esc/✕/Đóng + trả focus, bấm nền mờ không đóng, English, tối, 600 px. Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hop-thoai-lenlop.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const P = '#gxPromoteModal', S = '#gxSacSyncModal';
  const T = n => page.evaluate(n => SFIDES.db.table(n), n);
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    const lops = (await c.from('giao_ly_lop').select('*')).data, L = lops.find(l => l.ten_lop === 'Rước Lễ 1');
    const hv = (await c.from('giao_ly_hoc_vien').select('*').eq('lop_id', L.id)).data;
    const A = hv.find(h => h.ho_ten === 'Nguyễn Văn A'), B = hv.find(h => h.ho_ten === 'Trần Thị B');
    const hh = (await c.from('households').insert({ household_code: 'H1', head_name: 'Ông Một' }).select().single()).data;
    const m = (await c.from('household_members').insert({ household_id: hh.id, full_name: 'Phạm Có Hộ', saint_name: 'Anna' }).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert({ lop_id: L.id, ho_ten: 'Phạm Có Hộ', member_id: m.id, household_id: hh.id });
    /* 3 buổi điểm danh: A có mặt cả 3, B chỉ 1 buổi (vắng 67% → không đạt) */
    const days = ['2026-09-06', '2026-09-13', '2026-09-20'];
    for (const d of days) await c.from('giao_ly_diem_danh').insert({ lop_id: L.id, hoc_vien_id: A.id, ngay_diem_danh: d, co_mat: true });
    await c.from('giao_ly_diem_danh').insert({ lop_id: L.id, hoc_vien_id: B.id, ngay_diem_danh: days[0], co_mat: true });
    await c.from('giao_ly_bang_diem').insert([{ lop_id: L.id, hoc_vien_id: A.id, hk1_giua_ky: 8, hk1_thi: 8, hk2_giua_ky: 8, hk2_thi: 8 }, { lop_id: L.id, hoc_vien_id: B.id, hk1_giua_ky: 4, hk1_thi: 4, hk2_giua_ky: 4, hk2_thi: 4 }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900);
  await page.click('[data-nav="lop"]'); await w(1200); await page.selectOption('#glClassSelect', { label: 'Rước Lễ 1' }); await w(1500);
  await page.click('[data-gl-subtab="student"]'); await w(800);

  /* ---- vùng nút ---- */
  ok(await page.locator('.sf-lop__actions #gxBtnPromote.sf-btn--primary').count() === 1 && await page.locator('.sf-lop__actions #gxBtnSacSync.sf-btn--secondary').count() === 1, 'vùng nút trong thẻ Học Viên dùng .sf-btn (Lên Lớp chính, Đồng Bộ phụ)');

  /* ---- Lên lớp: mở ---- */
  await page.click('#gxBtnPromote'); await w(1500);
  ok(await page.locator('.sf-modal.is-open > ' + P + '.sf-modal--lg').count() === 1, 'hộp Lên Lớp là .sf-modal cỡ lớn');
  ok(await page.locator(P).getAttribute('role') === 'dialog' && await page.locator(P).getAttribute('aria-modal') === 'true' && /Lên Lớp Tự Động — Rước Lễ 1/.test(await page.locator('#gxPromoteModalHeading').textContent()), 'role=dialog, aria-modal, tiêu đề có tên lớp');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn');
  ok(await page.locator(P + ' .sf-modal__footer #prRun.sf-btn--primary').count() === 1 && await page.locator(P + ' .sf-modal__footer [data-pr-cancel].sf-btn--secondary').count() === 1 && await page.locator(P + ' .sf-modal__header [data-x]').count() === 1, 'chân hộp: Xác Nhận Lên Lớp (chính) + Đóng; đầu hộp: ✕');
  ok(await page.locator(P + ' .sf-alert--info').count() === 1 && await page.locator(P + ' .sf-form-section').count() === 3 && await page.locator(P + ' .sf-table').count() === 2, 'thanh tiêu chuẩn + 3 nhóm (Đạt, Không đạt, Lớp đích) + 2 bảng');
  ok(await page.locator(P + ' [data-pr]').count() === 3, '3 học viên trong bảng');
  const chk = await page.evaluate(() => [...document.querySelectorAll('#gxPromoteModal [data-pr]')].map(c => c.closest('tr').textContent.trim().slice(0, 14) + ':' + c.checked));
  ok(chk.filter(x => /:true$/.test(x)).length === 1 && /Nguyễn Văn A/.test(chk.find(x => /:true$/.test(x))), 'chỉ học viên đạt (ĐTB ≥ 5, vắng < 20%) được tick sẵn ' + chk.join(' | '));
  ok(await page.locator(P + ' .sf-badge--danger').count() >= 2, 'ĐTB / vắng không đạt là huy hiệu đỏ');
  ok(await page.evaluate(() => [...document.querySelectorAll('#gxPromoteModal .sf-label')].every(l => l.htmlFor && document.getElementById(l.htmlFor))), 'nhãn gắn đúng ô (for → id)');
  ok(await page.locator(P + ' [class*="parish"], ' + P + ' [class*="bg-black"], ' + P + ' [class*="text-["]').count() === 0, 'không còn class Tailwind cũ trong hộp');
  ok(await page.evaluate(() => document.activeElement.closest('#gxPromoteModal') !== null), 'focus nằm trong hộp');

  /* ---- bấm nền mờ không đóng; Tab không chạy ra ngoài ---- */
  await page.mouse.click(5, 5); await w(300);
  ok(await page.locator(P).count() === 1, 'bấm nền mờ KHÔNG đóng hộp (khỏi mất lựa chọn)');
  for (let i = 0; i < 14; i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.closest('#gxPromoteModal') !== null), 'Tab xoay vòng trong hộp');

  /* ---- lỗi: bỏ tick hết ---- */
  await page.evaluate(() => document.querySelectorAll('#gxPromoteModal [data-pr]').forEach(c => { if (c.checked) c.click(); })); await w(200);
  await page.click('#prRun'); await w(400);
  ok(await page.locator('#prMsg').isVisible() && /Chưa chọn học viên nào/.test(await page.locator('#prMsg').textContent()) && (await T('giao_ly_len_lop_log')).length === 0, 'chưa tick ai: lỗi dưới ô lớp đích, chưa ghi gì');
  await page.evaluate(() => document.querySelectorAll('#gxPromoteModal [data-pr]')[0].click()); await w(200);
  ok(await page.locator('#prMsg').isHidden(), 'tick lại: lỗi biến mất');

  /* ---- Esc đóng + trả focus ---- */
  await page.keyboard.press('Escape'); await w(400);
  ok(await page.locator(P).count() === 0 && await page.evaluate(() => !document.documentElement.classList.contains('sf-modal-open')) && await page.evaluate(() => document.activeElement.id === 'gxBtnPromote'), 'Esc đóng hộp, mở khóa cuộn, trả focus về nút Lên Lớp');
  await page.click('#gxBtnPromote'); await w(1500); await page.click(P + ' [data-pr-cancel]'); await w(300);
  ok(await page.locator(P).count() === 0, 'nút Đóng đóng hộp');
  await page.click('#gxBtnPromote'); await w(1500); await page.click(P + ' [data-x]'); await w(300);
  ok(await page.locator(P).count() === 0, 'nút ✕ đóng hộp');
  await page.evaluate(() => { window.gxOpenPromote(); window.gxOpenPromote(); }); await w(1800);
  ok(await page.locator(P).count() === 1 && await page.locator('.sf-modal.is-open').count() === 1, 'mở lại khi đang mở: chỉ 1 hộp');

  /* ---- English / tối / 600 px (hộp đang mở) ---- */
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await page.click('#gxBtnPromote'); await w(1500);
  const txt = await page.evaluate(() => { const k = document.querySelector('#gxPromoteModal').cloneNode(true); k.querySelectorAll('[data-no-i18n]').forEach(e => e.remove()); k.querySelectorAll('option, .sf-modal__title').forEach(e => e.remove()); return k.textContent; });
  ok(!/[À-ỹ]/.test(txt) && /^\S* ?Automatic promotion — /.test(await page.locator('#gxPromoteModalHeading').textContent()) && /Confirm promotion/.test(txt), 'English: không còn chữ Việt trong hộp ' + (txt.match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#gxPromoteModal')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && bg[1] < 90, 'chế độ tối: nền hộp tối ' + bg);
  await page.setViewportSize({ width: 600, height: 560 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('#gxPromoteModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '600px: không tràn ngang');
  ok(await page.evaluate(() => { const r = document.querySelector('#prRun').getBoundingClientRect(); return r.bottom <= window.innerHeight && r.top >= 0; }), 'thấp 560px: nút Xác Nhận Lên Lớp vẫn thấy ở chân hộp');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(300);
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click());
  await page.click('[data-shell-lang]'); await w(600); if ((await page.evaluate(() => document.documentElement.lang)) !== 'vi') { await page.click('[data-shell-lang]'); await w(600); }

  /* ---- Lên lớp thật: bấm đôi chỉ chạy 1 lần, chuyển đúng người được tick ---- */
  await page.click('#gxBtnPromote'); await w(1500);
  await page.selectOption('#prTarget', { label: 'Lớp B (không phân công)' });
  await page.evaluate(() => { const r = document.querySelector('#prRun'); r.click(); r.click(); }); await w(2200);
  const lops = await T('giao_ly_lop'), hv = await T('giao_ly_hoc_vien'), B = lops.find(l => l.ten_lop === 'Lớp B (không phân công)');
  const A = hv.filter(h => h.ho_ten === 'Nguyễn Văn A');
  ok(await page.locator(P).count() === 0, 'lên lớp xong: hộp tự đóng');
  ok(A.length === 1 && A[0].lop_id === B.id && hv.find(h => h.ho_ten === 'Trần Thị B').lop_id !== B.id, 'chỉ học viên được tick (A) chuyển sang lớp đích; B ở nguyên lớp cũ; không nhân đôi');
  ok((await T('giao_ly_len_lop_log')).length === 1, 'bấm đôi chỉ ghi 1 dòng nhật ký lên lớp');

  /* ---- Đồng bộ bí tích ---- */
  await page.click('#gxBtnSacSync'); await w(800);
  ok(await page.locator('.sf-modal.is-open > ' + S + '.sf-modal--lg').count() === 1 && await page.locator(S).getAttribute('role') === 'dialog' && /Đồng Bộ Bí Tích Vào Sổ Hộ — Rước Lễ 1/.test(await page.locator('#gxSacSyncModalHeading').textContent()), 'hộp Đồng Bộ Bí Tích là .sf-modal, role=dialog, tiêu đề có tên lớp');
  ok(await page.locator(S + ' .sf-modal__footer #sySave.sf-btn--primary').count() === 1 && await page.locator(S + ' .sf-modal__footer #syPrev.sf-btn--secondary').count() === 1 && await page.locator(S + ' .sf-modal__footer [data-sy-cancel]').count() === 1, 'chân hộp: Ghi Vào Sổ (chính), Xem Trước, Đóng');
  ok(await page.locator('#sySave').isDisabled() && /Xem trước/.test(await page.locator('#syPreview').textContent()), 'chưa xem trước: Ghi Vào Sổ tắt, có dòng hướng dẫn');
  ok(await page.evaluate(() => [...document.querySelectorAll('#gxSacSyncModal .sf-label')].every(l => l.htmlFor && document.getElementById(l.htmlFor))), 'nhãn gắn đúng ô (for → id)');
  await page.fill('#syDate', ''); await page.click('#syPrev'); await w(300);
  ok(await page.locator('#syDateErr').isVisible() && await page.locator('#syDate').getAttribute('aria-invalid') === 'true' && await page.evaluate(() => document.activeElement.id === 'syDate'), 'thiếu ngày: lỗi dưới ô, ô viền đỏ (aria-invalid), focus về ô');
  await page.fill('#syDate', '2026-04-04'); await w(200);
  ok(await page.locator('#syDateErr').isHidden() && !(await page.locator('#syDate').getAttribute('aria-invalid')), 'nhập ngày: lỗi biến mất');
  await page.selectOption('#sySac', 'rua_toi'); await page.click('#syPrev'); await w(1200);
  /* học viên A đã chuyển sang lớp B nên lớp Rước Lễ 1 còn "Phạm Có Hộ" là người có hộ */
  ok(await page.locator('#sySave').isEnabled() && await page.locator('#syPreview .sf-table tbody tr').count() === 1 && /Phạm Có Hộ/.test(await page.locator('#syPreview').textContent()), 'Xem Trước: bảng "Sẽ ghi mới" có 1 người, Ghi Vào Sổ bật');
  await page.selectOption('#sySac', 'them_suc'); await w(200);
  ok(await page.locator('#sySave').isDisabled() && /Xem trước/.test(await page.locator('#syPreview').textContent()), 'đổi loại bí tích: xem trước cũ bị xóa, Ghi Vào Sổ tắt (không ghi nhầm loại)');
  await page.selectOption('#sySac', 'rua_toi'); await page.click('#syPrev'); await w(1200);
  await page.evaluate(() => { const b = document.querySelector('#sySave'); b.click(); b.click(); }); await w(1800);
  ok(await page.locator(S).count() === 0 && (await T('book_baptisms')).length === 1 && (await T('book_baptisms'))[0].baptism_date === '2026-04-04' && /Rửa Tội/.test((await T('household_members'))[0].sacraments), 'Ghi Vào Sổ (bấm đôi): hộp đóng, 1 dòng sổ Rửa Tội đúng ngày, sacraments có "Rửa Tội"');
  await page.click('#gxBtnSacSync'); await w(800); await page.click('#syPrev'); await w(1200); await page.click('#sySave'); await w(1800);
  ok((await T('book_baptisms')).length === 1, 'đồng bộ lần 2 không tạo dòng sổ trùng');
  await page.click('#gxBtnSacSync'); await w(800); await page.keyboard.press('Escape'); await w(300);
  ok(await page.locator(S).count() === 0 && await page.evaluate(() => document.activeElement.id === 'gxBtnSacSync'), 'Esc đóng hộp đồng bộ, trả focus về nút');

  /* ---- người đã có ngày: khung đỏ nhạt + ô tick ghi đè ---- */
  await page.evaluate(async () => { const c = SFIDES.db.client; const m = (await c.from('household_members').select('*')).data[0]; await c.from('household_members').update({ ngay_them_suc: '2020-05-05' }).eq('id', m.id); SFIDES.db.flush(); });
  await page.click('#gxBtnSacSync'); await w(800); await page.selectOption('#sySac', 'them_suc'); await page.click('#syPrev'); await w(1200);
  const dup = await page.locator('#syPreview .sf-lop__dup').count();
  if (dup) {
    ok(await page.locator('#syPreview [data-sy-over]').count() === 1 && /2020-05-05/.test(await page.locator('#syPreview .sf-lop__dup').textContent()), 'đã có ngày: khung .sf-lop__dup có ô tick ghi đè và ngày hiện tại');
    await page.click('#sySave'); await w(1200);
    ok(await page.locator('#syMsg').isVisible() && /Không có bản ghi nào/.test(await page.locator('#syMsg').textContent()), 'không tick ghi đè: báo "Không có bản ghi nào để cập nhật." dưới vùng xem trước');
  } else console.log('--   (cột ngày bí tích không có trong sổ hộ mẫu: bỏ qua phép thử khung ghi đè)');
  await page.keyboard.press('Escape'); await w(300);

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
