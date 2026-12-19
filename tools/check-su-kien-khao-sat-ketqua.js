#!/usr/bin/env node
/* 7.3f4c — Sự Kiện › hộp Kết Quả Khảo Sát (#skSurveyResultModal): role/aria, 4 loại câu, thanh tỷ lệ, không chèn HTML, chưa có trả lời, rỗng, lỗi tải,
 * bấm dồn, Esc/✕/Đóng/nền mờ/Tab + trả tiêu điểm, 420 px cao, 600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-khao-sat-ketqua.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Kết Quả A', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    const s = (await c.from('giao_ly_su_kien_khao_sat').insert({ su_kien_id: a.id, ten: 'Góp ý', active: true }).select().single()).data;
    const qs = (await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert([
      { khao_sat_id: s.id, noi_dung: 'Chấm <b>mấy</b> sao?', loai: 'sao', thu_tu: 0 },
      { khao_sat_id: s.id, noi_dung: 'Món nào ngon?', loai: 'trac_nghiem_don', lua_chon: ['Phở', 'Cơm'], thu_tu: 1 },
      { khao_sat_id: s.id, noi_dung: 'Hoạt động nào vui?', loai: 'trac_nghiem_da', lua_chon: ['Lửa trại', 'Ca hát'], thu_tu: 2 },
      { khao_sat_id: s.id, noi_dung: 'Góp ý thêm', loai: 'mo', thu_tu: 3 },
      { khao_sat_id: s.id, noi_dung: 'Câu chưa ai trả lời', loai: 'mo', thu_tu: 4 }]).select()).data;
    const id = n => qs.find(x => x.thu_tu === n).id, ins = (n, v) => ({ cau_hoi_id: id(n), su_kien_id: a.id, an_danh: true, nguoi_tra_loi_id: null, gia_tri: v });
    await c.from('giao_ly_su_kien_khao_sat_tra_loi').insert([ins(0, '5'), ins(0, '4'), ins(1, 'Phở'), ins(1, 'Phở'), ins(1, 'Cơm'), ins(2, ['Lửa trại', 'Ca hát']), ins(2, ['Lửa trại']), ins(3, 'Rất vui <i>lắm</i>')]);
    const b = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Không Ai Đáp', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    const s2 = (await c.from('giao_ly_su_kien_khao_sat').insert({ su_kien_id: b.id, ten: 'Chưa ai trả lời', active: true }).select().single()).data;
    await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert({ khao_sat_id: s2.id, noi_dung: 'Câu duy nhất', loai: 'sao', thu_tu: 0 });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count(), M = '#skSurveyResultModal';
  const vao = async ten => { await page.locator('article.sk-card', { hasText: ten }).click(); await w(1200); await page.click('[data-sk-tab="budget"]'); await w(900); };
  const mo = async () => { await page.click('#skSurveyResults'); await w(600); };
  await vao('Trại Kết Quả A');
  await mo();
  ok(await q(M + '.sf-modal__box.sf-modal--md[role=dialog][aria-modal=true]') === 1 && await q(M + ' .sf-modal__header') === 1 && await q(M + ' .sf-modal__footer') === 1, 'sf-modal cỡ vừa, role/aria, đầu + chân');
  ok(/Kết Quả Khảo Sát \(8 câu trả lời\)/.test(await page.textContent('#skSrTitle')) && await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'tiêu đề có số câu trả lời (8), khóa cuộn nền');
  ok(await q(M + ' .sk-sr__q') === 5, '5 khối câu hỏi');
  ok(await page.evaluate(() => document.activeElement.closest('footer') !== null), 'focus vào nút Đóng (hộp chỉ để xem)');
  ok(/Trung bình:\s*4\.5 ⭐\s*\(2 đánh giá\)/.test(await page.textContent(M + ' .sk-sr__avg')), 'câu đánh sao: trung bình 4.5, 2 đánh giá');
  const opts = await page.evaluate(() => [...document.querySelectorAll('#skSurveyResultModal .sk-sr__opt')].map(e => [e.querySelector('.sk-sr__name').textContent.trim(), e.querySelector('.sk-sr__bar i').style.width]));
  ok(JSON.stringify(opts) === JSON.stringify([['Phở: 2', '100%'], ['Cơm: 1', '50%'], ['Lửa trại: 2', '100%'], ['Ca hát: 1', '50%']]), 'trắc nghiệm đơn + nhiều: đếm đúng, thanh tỷ lệ ' + JSON.stringify(opts));
  ok(await q(M + ' .sk-sr__bar[aria-hidden=true]') === 4, 'thanh tỷ lệ chỉ để trang trí (số đã có chữ)');
  ok(await page.locator(M + ' .sk-sr__open li').first().innerText() === 'Rất vui <i>lắm</i>' && await q(M + ' .sk-sr__open i') === 0 && await q(M + ' .sk-sr__qt b') === 0, 'chữ người nhập không chèn HTML');
  ok(/Chưa có câu trả lời/.test(await page.locator(M + ' .sk-sr__q').nth(4).innerText()), 'câu chưa ai trả lời → "Chưa có câu trả lời."');
  /* đóng */
  await page.keyboard.press('Escape'); await w(300);
  ok(await q(M) === 0 && await page.evaluate(() => document.activeElement.id) === 'skSurveyResults', 'Esc đóng + trả tiêu điểm về nút Xem Kết Quả');
  await mo(); await page.mouse.click(5, 5); await w(300); ok(await q(M) === 1, 'bấm nền mờ không đóng');
  await page.click(M + ' footer [data-sk-close]'); await w(300); ok(await q(M) === 0, 'Đóng (chân) đóng');
  await mo(); await page.click(M + ' header [data-sk-close]'); await w(300); ok(await q(M) === 0, '✕ đóng');
  await mo(); let inside = true; for (let i = 0; i < 6; i++) { await page.keyboard.press('Tab'); if (!await page.evaluate(() => !!document.activeElement.closest('#skSurveyResultModal'))) inside = false; } ok(inside, 'Tab xoay vòng trong hộp');
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => { const b = document.getElementById('skSurveyResults'); b.click(); b.click(); b.click(); }); await w(900);
  ok(await q(M) === 1, 'bấm Xem Kết Quả 3 lần cùng nhịp chỉ mở 1 hộp');
  /* kích thước */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(300);
  ok(await page.evaluate(() => { const f = document.querySelector('#skSurveyResultModal .sf-modal__footer').getBoundingClientRect(); return f.bottom <= innerHeight + 1 && f.top >= 0; }), '420 px cao: chân hộp vẫn thấy (thân cuộn trong hộp)');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const b = document.getElementById('skSurveyResultModal').getBoundingClientRect(); return b.left >= 0 && b.right <= innerWidth + 1; }), '600 px: hộp không tràn');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200); await page.keyboard.press('Escape'); await w(300);
  /* tối */
  await page.click('[data-theme-now]'); await w(400); await mo();
  const dk = await page.evaluate(() => ({ b: getComputedStyle(document.getElementById('skSurveyResultModal')).backgroundColor, q: getComputedStyle(document.querySelector('.sk-sr__q')).backgroundColor, f: getComputedStyle(document.querySelector('.sk-sr__bar i')).backgroundColor }));
  ok(dk.b !== 'rgb(255, 255, 255)' && dk.q !== 'rgb(255, 255, 255)' && dk.f !== 'rgba(0, 0, 0, 0)', 'chế độ tối đổi nền hộp, khối câu, thanh ' + JSON.stringify(dk));
  await page.keyboard.press('Escape'); await w(300); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await mo();
  const en = await page.evaluate(() => { const m = document.getElementById('skSurveyResultModal'); return { t: document.getElementById('skSrTitle').textContent.trim(), a: m.querySelector('.sk-sr__avg').textContent.replace(/\s+/g, ' ').trim(), h: m.querySelectorAll('.sk-sr__q')[4].textContent.replace(/\s+/g, ' ').trim().replace(/Câu chưa ai trả lời/, ''), x: [...m.querySelectorAll('[aria-label],footer button')].map(e => e.getAttribute('aria-label') || e.textContent.trim()) }; });
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(JSON.stringify(en)) && /Survey results \(8 answers\)/.test(en.t), 'English: tiêu đề, trung bình, rỗng, nút ' + JSON.stringify(en));
  ok(await page.locator(M + ' .sk-sr__qt').first().innerText() === 'Chấm <b>mấy</b> sao?' && await page.locator(M + ' .sk-sr__name').first().innerText() === 'Phở: 2', 'English: câu hỏi + lựa chọn người nhập giữ nguyên');
  await page.keyboard.press('Escape'); await w(300);
  /* rỗng + lỗi tải */
  await page.click('#skBtnBack'); await w(600); await vao('Trại Không Ai Đáp'); await mo();
  ok(/0 (answers|câu trả lời)/.test(await page.textContent('#skSrTitle')) && /No answers yet|Chưa có câu trả lời/.test(await page.textContent(M)), 'khảo sát chưa ai trả lời: 0 câu trả lời + trạng thái "chưa có"');
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_khao_sat_tra_loi') x.select = () => ({ in: () => Promise.resolve({ error: { message: 'tải lỗi giả' } }) }); return x; }; });
  await mo();
  ok(await q(M + ' .sf-state--error[role=alert]') === 1 && /tải lỗi giả/.test(await page.textContent(M + ' .sf-state--error')) && await q(M + ' .sk-sr__q') === 0 && !/câu trả lời|answers/.test(await page.textContent('#skSrTitle')), 'lỗi tải → sf-state--error trong hộp (không hiện "0 câu trả lời" như không có gì)');
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => { SFIDES.db.client.from = () => { throw new Error('ngoại lệ giả'); }; });
  await mo();
  ok(await q(M + ' .sf-state--error') === 1 && /ngoại lệ giả/.test(await page.textContent(M)) && await q(M) === 1, 'ngoại lệ bất ngờ → báo trong hộp');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.keyboard.press('Escape'); await w(300);
  await page.click('[data-shell-lang]'); await w(400); await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
