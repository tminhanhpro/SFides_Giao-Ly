#!/usr/bin/env node
/* 7.3f4b — Sự Kiện › hộp Tạo/Sửa Khảo Sát (#skSurveyBuildModal): role/aria, focus, nhãn thật, lỗi trong hộp, thêm/xoá câu hỏi, lưu 1 lần khi bấm dồn,
 * sửa giữ id câu hỏi + câu trả lời cũ, Esc/Huỷ/✕/nền mờ/Tab, lỗi lưu + ngoại lệ, 420 px cao, 600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-khao-sat-hop.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    await c.from('giao_ly_su_kien').insert({ ten: 'Trại Trống N', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() });
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Có M', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    const s = (await c.from('giao_ly_su_kien_khao_sat').insert({ su_kien_id: a.id, ten: 'Góp ý cũ', active: true }).select().single()).data;
    const qs = (await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert([
      { khao_sat_id: s.id, noi_dung: 'Chấm mấy sao?', loai: 'sao', thu_tu: 0 },
      { khao_sat_id: s.id, noi_dung: 'Món nào ngon?', loai: 'trac_nghiem_don', lua_chon: ['Phở', 'Cơm'], thu_tu: 1 }]).select()).data;
    await c.from('giao_ly_su_kien_khao_sat_tra_loi').insert({ cau_hoi_id: qs[0].id, su_kien_id: a.id, an_danh: true, nguoi_tra_loi_id: null, gia_tri: '5' });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const M = '#skSurveyBuildModal';
  const db = t => page.evaluate(x => SFIDES.db.table(x), t);
  const vao = async ten => { await page.locator('article.sk-card', { hasText: ten }).click(); await w(1200); await page.click('[data-sk-tab="budget"]'); await w(900); };
  const mo = async id => { await page.click(id); await w(500); };
  /* ===== Tạo mới ===== */
  await vao('Trại Trống N');
  await mo('#skSurveyCreate');
  ok(await q(M + '.sf-modal__box.sf-modal--md[role=dialog][aria-modal=true]') === 1 && await q(M + ' .sf-modal__header') === 1 && await q(M + ' .sf-modal__footer') === 1 && /Tạo Khảo Sát/.test(await page.textContent('#skSbTitle')), 'sf-modal cỡ vừa, role/aria, đầu + chân, tiêu đề Tạo');
  ok(await page.evaluate(() => document.activeElement.id === 'skSbTen' && document.documentElement.classList.contains('sf-modal-open')), 'focus vào ô Tên, khóa cuộn nền');
  ok(await q(M + ' label[for=skSbTen].sf-label') === 1 && await q(M + ' .skSbQRow') === 1 && await q(M + ' .skSbQRow label.sf-label') === 3 && await q(M + ' select.skSbQType.sf-select') === 1 && await q(M + ' input.sf-input') === 3, 'nhãn thật + thành phần chung (1 tên + 1 câu hỏi: nội dung, loại, lựa chọn)');
  ok(await page.evaluate(() => [...document.querySelectorAll('#skSurveyBuildModal label[for]')].every(l => document.getElementById(l.htmlFor))) && await q(M + ' .skSbQRemove[aria-label]') === 1, 'mọi nhãn trỏ đúng ô; nút ✕ có aria-label');
  ok(await page.textContent(M + ' .sk-sb__n') === 'Câu hỏi 1', 'đầu câu: "Câu hỏi 1"');
  /* lưu trống */
  await page.click(M + ' button[type=submit]'); await w(300);
  ok(await page.isVisible('#skSbQErr') && await page.getAttribute(M + ' .skSbQText', 'aria-invalid') === 'true' && await page.evaluate(() => document.activeElement.classList.contains('skSbQText')) && (await db('giao_ly_su_kien_khao_sat')).length === 1, 'bỏ trống → lỗi trong hộp, focus ô câu hỏi, chưa ghi gì');
  await page.fill(M + ' .skSbQText', 'a'); ok(!(await page.isVisible('#skSbQErr')), 'gõ vào ô câu hỏi → lỗi mất');
  /* thêm / xoá */
  await page.fill(M + ' .skSbQText', 'Bạn chấm mấy sao?');
  await page.click('#skSbAddQ'); await w(200);
  ok(await q(M + ' .skSbQRow') === 2 && await page.evaluate(() => document.activeElement === document.querySelectorAll('.skSbQText')[1]) && await page.textContent(M + ' .skSbQRow:nth-child(2) .sk-sb__n') === 'Câu hỏi 2', 'Thêm câu hỏi → hàng mới, focus vào ô nội dung, đánh số 2');
  ok(await page.evaluate(() => { const ids = [...document.querySelectorAll('#skSurveyBuildModal [id]')].map(e => e.id); return ids.length === new Set(ids).size; }), 'id các ô không trùng');
  await page.fill(M + ' .skSbQRow:nth-child(2) .skSbQText', 'Món nào ngon?'); await page.selectOption(M + ' .skSbQRow:nth-child(2) .skSbQType', 'trac_nghiem_don'); await page.fill(M + ' .skSbQRow:nth-child(2) .skSbQOpts', 'Phở, Cơm, ');
  await page.click('#skSbAddQ'); await w(200); /* hàng thứ 3 để trống → bị bỏ */
  await page.click(M + ' .skSbQRow:nth-child(3) .skSbQRemove'); await w(200);
  ok(await q(M + ' .skSbQRow') === 2 && await page.evaluate(() => document.activeElement.classList.contains('skSbQText')), 'xoá hàng → còn 2, tiêu điểm chuyển sang ô câu hỏi liền kề');
  await page.click('#skSbAddQ'); await w(200);
  await page.fill('#skSbTen', '');
  await page.evaluate(() => { const b = document.querySelector('#skSurveyBuildModal button[type=submit]'); b.click(); b.click(); b.click(); }); await w(1500);
  const sv = await db('giao_ly_su_kien_khao_sat'), qs = await db('giao_ly_su_kien_khao_sat_cau_hoi');
  const moi = sv.find(x => x.ten === 'Khảo sát: Trại Trống N');
  ok(sv.length === 2 && !!moi && moi.active === true, 'bấm Lưu 3 lần cùng nhịp chỉ tạo 1 khảo sát (tên mặc định) ' + sv.length);
  const qm = qs.filter(x => moi && x.khao_sat_id === moi.id).sort((a, b) => a.thu_tu - b.thu_tu);
  ok(qm.length === 2 && qm[0].loai === 'sao' && qm[1].loai === 'trac_nghiem_don' && JSON.stringify(qm[1].lua_chon) === '["Phở","Cơm"]' && qm[1].lua_chon.length === 2, 'ghi đúng 2 câu (bỏ hàng trống), lựa chọn tách dấu phẩy ' + JSON.stringify(qm.map(x => [x.loai, x.lua_chon])));
  ok(await q(M) === 0 && await page.evaluate(() => document.activeElement.id) === 'skSurveyEdit' && await q('#skSurveyForm .skSurveyAns') > 0, 'hộp đóng, thẻ vẽ lại có biểu mẫu, tiêu điểm về nút Sửa');
  /* ===== Sửa ===== */
  await page.click('#skBtnBack'); await w(600); await vao('Trại Có M');
  const truoc = await db('giao_ly_su_kien_khao_sat_cau_hoi'); const ten0 = truoc.find(x => x.noi_dung === 'Chấm mấy sao?'), ten1 = truoc.find(x => x.noi_dung === 'Món nào ngon?');
  await mo('#skSurveyEdit');
  ok(/Sửa Khảo Sát/.test(await page.textContent('#skSbTitle')) && await page.inputValue('#skSbTen') === 'Góp ý cũ' && await q(M + ' .skSbQRow[data-qid]') === 2 && /Lưu Thay Đổi/.test(await page.textContent('#skSbSave')), 'Sửa: tiêu đề, tên cũ, 2 câu có data-qid, nút Lưu Thay Đổi');
  ok(await page.inputValue(M + ' .skSbQRow:nth-child(2) .skSbQType') === 'trac_nghiem_don' && await page.inputValue(M + ' .skSbQRow:nth-child(2) .skSbQOpts') === 'Phở, Cơm', 'loại + lựa chọn cũ được nạp');
  await page.fill('#skSbTen', 'Góp ý mới'); await page.fill(M + ' .skSbQRow:nth-child(1) .skSbQText', 'Chấm mấy sao (mới)?');
  await page.click(M + ' .skSbQRow:nth-child(2) .skSbQRemove'); await w(200);
  await page.click('#skSbAddQ'); await w(200); await page.fill(M + ' .skSbQRow:nth-child(2) .skSbQText', 'Góp ý thêm'); await page.selectOption(M + ' .skSbQRow:nth-child(2) .skSbQType', 'mo');
  await page.press('#skSbTen', 'Enter'); await w(1500);
  const sv2 = (await db('giao_ly_su_kien_khao_sat')).find(x => x.ten === 'Góp ý mới'), q2 = (await db('giao_ly_su_kien_khao_sat_cau_hoi')).filter(x => sv2 && x.khao_sat_id === sv2.id).sort((a, b) => a.thu_tu - b.thu_tu);
  ok(!!sv2 && q2.length === 2 && q2[0].id === ten0.id && q2[0].noi_dung === 'Chấm mấy sao (mới)?' && q2[1].noi_dung === 'Góp ý thêm' && q2[1].id !== ten1.id && !(await db('giao_ly_su_kien_khao_sat_cau_hoi')).some(x => x.id === ten1.id), 'Enter lưu: đổi tên, câu cũ giữ id, câu bị xoá mất, câu mới thêm');
  ok((await db('giao_ly_su_kien_khao_sat_tra_loi')).some(x => x.cau_hoi_id === ten0.id), 'câu trả lời cũ của câu không đổi id vẫn còn');
  ok(await q(M) === 0 && await page.evaluate(() => document.activeElement.id) === 'skSurveyEdit', 'đóng + tiêu điểm về nút Sửa');
  /* ===== Đóng hộp ===== */
  await mo('#skSurveyEdit'); await page.keyboard.press('Escape'); await w(300);
  ok(await q(M) === 0 && await page.evaluate(() => document.activeElement.id) === 'skSurveyEdit', 'Esc đóng + trả tiêu điểm');
  await mo('#skSurveyEdit'); await page.mouse.click(5, 5); await w(300); ok(await q(M) === 1, 'bấm nền mờ không đóng (tránh mất dữ liệu)');
  await page.click(M + ' footer [data-sk-close]'); await w(300); ok(await q(M) === 0, 'Huỷ đóng, không ghi gì thêm');
  await mo('#skSurveyEdit'); await page.click(M + ' header [data-sk-close]'); await w(300); ok(await q(M) === 0, '✕ đóng');
  await mo('#skSurveyEdit'); let inside = true; for (let i = 0; i < 12; i++) { await page.keyboard.press('Tab'); if (!await page.evaluate(() => !!document.activeElement.closest('#skSurveyBuildModal'))) inside = false; } ok(inside, 'Tab xoay vòng trong hộp');
  /* xoá hết câu rồi lưu */
  while (await q(M + ' .skSbQRemove')) await page.locator(M + ' .skSbQRemove').first().click();
  ok(await q(M + ' .skSbQRow') === 0 && await page.evaluate(() => document.activeElement.id) === 'skSbAddQ', 'xoá hết hàng → tiêu điểm về nút Thêm câu hỏi');
  await page.click(M + ' button[type=submit]'); await w(300);
  ok(await page.isVisible('#skSbQErr') && await page.evaluate(() => document.activeElement.id) === 'skSbAddQ' && (await db('giao_ly_su_kien_khao_sat_cau_hoi')).length === 2 + 2, 'không còn câu nào → báo lỗi, không ghi, tiêu điểm ở nút Thêm');
  /* lỗi lưu */
  await page.fill(M + ' .skSbQText', 'x').catch(() => {}); await page.click('#skSbAddQ'); await page.fill(M + ' .skSbQText', 'Câu thử');
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_khao_sat') x.update = () => ({ eq: () => Promise.resolve({ error: { message: 'khảo sát lỗi giả' } }) }); return x; }; });
  await page.click(M + ' button[type=submit]'); await w(600);
  ok(await q(M) === 1 && /khảo sát lỗi giả/.test(await page.textContent('#skSbErr')) && await page.isVisible('#skSbErr') && !(await page.isDisabled(M + ' button[type=submit]')), 'lỗi lưu → báo trong hộp, hộp còn, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = () => { throw new Error('ngoại lệ giả'); }; });
  await page.click(M + ' button[type=submit]'); await w(600);
  ok(/ngoại lệ giả/.test(await page.textContent('#skSbErr')) && !(await page.isDisabled(M + ' button[type=submit]')), 'ngoại lệ bất ngờ → báo trong hộp, nút bật lại');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  /* kích thước */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  ok(await page.evaluate(() => { const f = document.querySelector('#skSurveyBuildModal .sf-modal__footer').getBoundingClientRect(); return f.bottom <= innerHeight + 1 && f.top >= 0; }), '420 px cao: chân hộp vẫn thấy');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const b = document.getElementById('skSurveyBuildModal').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; }), '600 px: hộp không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  await page.keyboard.press('Escape'); await w(300);
  /* tối */
  await page.click('[data-theme-now]'); await w(400); await mo('#skSurveyEdit');
  const dk = await page.evaluate(() => ({ b: getComputedStyle(document.getElementById('skSurveyBuildModal')).backgroundColor, q: getComputedStyle(document.querySelector('.sk-sb__q')).backgroundColor }));
  ok(dk.b !== 'rgb(255, 255, 255)' && dk.q !== 'rgb(255, 255, 255)', 'chế độ tối đổi nền hộp + khối câu hỏi ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  /* English (hộp Tạo: không có chữ người nhập) */
  await page.click('#skBtnBack'); await w(600); await vao('Trại Trống N');
  await page.click('[data-shell-lang]'); await w(700);
  await page.click('#skBtnBack'); await w(600); await vao('Trại Trống N');
  await page.evaluate(async () => { const c = SFIDES.db.client; const s = (await c.from('giao_ly_su_kien_khao_sat').select('*')).data.find(x => x.ten === 'Khảo sát: Trại Trống N'); await c.from('giao_ly_su_kien_khao_sat').update({ active: false }).eq('id', s.id); });
  await page.click('#skBtnBack'); await w(600); await vao('Trại Trống N').catch(() => {});
  if (await q('#skSurveyCreate')) { await mo('#skSurveyCreate'); await page.click(M + ' button[type=submit]'); await w(300); }
  else { await mo('#skSurveyEdit'); await page.evaluate(() => document.querySelectorAll('.skSbQText').forEach(e => e.value = '')); await page.click(M + ' button[type=submit]'); await w(300); }
  const en = await page.evaluate(() => { const m = document.getElementById('skSurveyBuildModal'); return { t: document.getElementById('skSbTitle').textContent.trim(), l: [...m.querySelectorAll('label')].map(e => e.textContent.trim()), o: [...m.querySelectorAll('.skSbQType option')].map(e => e.textContent.trim()), n: m.querySelector('.sk-sb__n').textContent, h: m.querySelector('.sf-field__hint').textContent, p: m.querySelector('.skSbQOpts').placeholder, e: document.getElementById('skSbQErr').textContent, a: [...m.querySelectorAll('[aria-label]')].map(e => e.getAttribute('aria-label')), b: [...m.querySelectorAll('footer button,#skSbAddQ')].map(e => e.textContent.trim()) }; });
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(JSON.stringify(en)) && en.n === 'Question 1', 'English: tiêu đề, nhãn, loại, gợi ý, lỗi, nút ' + JSON.stringify(en));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-shell-lang]'); await w(400);
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
