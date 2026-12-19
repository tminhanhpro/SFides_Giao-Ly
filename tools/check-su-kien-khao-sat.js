#!/usr/bin/env node
/* 7.3f4a — Sự Kiện › khối Khảo Sát: thẻ, 4 loại câu hỏi, nhãn/legend, gửi (kể cả chống gửi trùng), ngưng (lỗi + ngoại lệ), rỗng, lỗi tải, 900/600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-khao-sat.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Khảo A', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Lễ Trống B', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    const s = (await c.from('giao_ly_su_kien_khao_sat').insert({ su_kien_id: a.id, ten: 'Góp ý trại', active: true }).select().single()).data;
    await c.from('giao_ly_su_kien_khao_sat_cau_hoi').insert([
      { khao_sat_id: s.id, noi_dung: 'Bạn chấm <b>mấy</b> sao?', loai: 'sao', thu_tu: 0 },
      { khao_sat_id: s.id, noi_dung: 'Món ăn nào ngon?', loai: 'trac_nghiem_don', lua_chon: ['Phở', 'Cơm'], thu_tu: 1 },
      { khao_sat_id: s.id, noi_dung: 'Hoạt động nào vui?', loai: 'trac_nghiem_da', lua_chon: ['Lửa trại', 'Trò chơi', 'Ca hát'], thu_tu: 2 },
      { khao_sat_id: s.id, noi_dung: 'Góp ý thêm', loai: 'mo', thu_tu: 3 }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const toast = () => page.locator('body').innerText();
  await page.locator('article.sk-card', { hasText: 'Trại Khảo A' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(1000);
  ok(await q('#skDetailPane section.sf-card.sk-sv') === 1 && /Khảo Sát Sau Hoạt Động/.test(await page.textContent('.sk-sv .sf-card__title')), 'thẻ Khảo Sát');
  ok(await q('#skSurveyEdit.sf-btn') === 1 && await q('#skSurveyStop.sf-btn') === 1 && await q('#skSurveyResults.sf-btn') === 1 && await q('#skSurveyCreate') === 0, 'nút Sửa/Ngưng/Xem Kết Quả dùng sf-btn, không còn nút Tạo');
  ok(await q('#skSurveyForm .skSurveyAns') === 1 + 2 + 3 + 1 && await q('select.skSurveyAns.sf-select') === 1 && await q('textarea.skSurveyAns.sf-textarea') === 1 && await q('input[type=radio].skSurveyAns') === 2 && await q('input[type=checkbox].skSurveyAns') === 3, '4 loại câu hỏi: 1 chọn sao, 2 radio, 3 checkbox, 1 ô mở');
  ok(await q('fieldset.sf-check-group legend') === 2 && await page.evaluate(() => [...document.querySelectorAll('.skSurveyAns')].every(e => e.dataset.q)), '2 nhóm fieldset+legend, mọi ô giữ data-q');
  ok(await page.evaluate(() => { const s = document.querySelector('select.skSurveyAns'), l = document.querySelector('label[for="' + s.id + '"]'); const t = document.querySelector('textarea.skSurveyAns'); return !!l && !!document.querySelector('label[for="' + t.id + '"]'); }), 'ô chọn sao và ô mở có nhãn thật (for/id)');
  ok(await page.locator('.sk-sv label.sf-label').first().innerText() === 'Bạn chấm <b>mấy</b> sao?' && await q('.sk-sv .sf-label b') === 0, 'nội dung câu hỏi không chèn HTML');
  ok(await q('#skSurveyAnDanh.sf-check__input') === 1 && await q('#skSurveyForm button[type=submit].sf-btn--primary') === 1, 'ẩn danh + nút Gửi');
  /* gửi */
  await page.click('#skSurveyForm button[type=submit]'); await w(600);
  ok(/ít nhất 1 câu/.test(await toast()) && await page.evaluate(async () => (await SFIDES.db.client.from('giao_ly_su_kien_khao_sat_tra_loi').select('*')).data.length) === 0, 'gửi trống → nhắc, không ghi');
  await page.selectOption('select.skSurveyAns', '4'); await page.check('input[type=radio][value="Phở"]'); await page.check('input[type=checkbox][value="Lửa trại"]'); await page.check('input[type=checkbox][value="Ca hát"]');
  await page.fill('textarea.skSurveyAns', 'Rất vui'); await page.check('#skSurveyAnDanh');
  await page.evaluate(() => { const f = document.getElementById('skSurveyForm'); f.requestSubmit(); f.requestSubmit(); }); await w(1000);
  const ans = await page.evaluate(async () => (await SFIDES.db.client.from('giao_ly_su_kien_khao_sat_tra_loi').select('*')).data);
  ok(ans.length === 4 && ans.every(a => a.an_danh === true && a.nguoi_tra_loi_id === null), 'gửi 2 lần cùng nhịp → chỉ ghi 4 câu trả lời, ẩn danh ' + ans.length);
  ok(await page.evaluate(() => document.querySelector('select.skSurveyAns').value === '' && !document.querySelector('input[type=radio]:checked') && !document.querySelectorAll('input[type=checkbox]:checked').length && document.querySelector('textarea.skSurveyAns').value === ''), 'gửi xong form được xoá, không gửi trùng được');
  ok(/Cảm ơn/.test(await toast()) && await page.evaluate(() => { const b = document.querySelector('#skSurveyForm button[type=submit]'); return !b.disabled && b.textContent.trim() === 'Gửi Khảo Sát'; }), 'toast cảm ơn, nút Gửi dùng lại được');
  /* 900 / 600 */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  let l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return e.scrollWidth <= e.clientWidth + 1; }); ok(l, '900px: không tràn ngang');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return e.scrollWidth <= e.clientWidth + 1; }); ok(l, '600px: không tràn ngang (nút đầu thẻ tự xuống dòng)');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ c: getComputedStyle(document.querySelector('.sk-sv')).backgroundColor, s: getComputedStyle(document.querySelector('.sk-sv__stop')).color }));
  ok(dk.c !== 'rgb(255, 255, 255)' && dk.s !== 'rgb(185, 28, 28)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ h: document.querySelector('.sk-sv .sf-card__title').textContent.trim(), b: ['skSurveyEdit', 'skSurveyStop', 'skSurveyResults'].map(i => document.getElementById(i).textContent.trim()), a: document.querySelector('.sk-sv__foot').textContent.replace(/\s+/g, ' ').trim(), qs: [...document.querySelectorAll('.sk-sv .sf-label,.sk-sv .sf-check span')].map(e => e.textContent.trim()) }));
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(en.h + en.b.join() + en.a) && /survey/i.test(en.h) && /anonym/i.test(en.a), 'English: tiêu đề, nút, chân biểu mẫu ' + JSON.stringify([en.h, en.b, en.a]));
  ok(en.qs.includes('Món ăn nào ngon?') && en.qs.includes('Phở'), 'English: câu hỏi + lựa chọn người nhập giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  /* ngưng: lỗi, ngoại lệ, thành công */
  await page.evaluate(() => { window.confirm = () => true; const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_khao_sat') x.update = () => ({ eq: () => Promise.resolve({ error: { message: 'ngưng giả lỗi' } }) }); return x; }; });
  await page.click('#skSurveyStop'); await w(700);
  ok(/ngưng giả lỗi/.test(await toast()) && await page.evaluate(() => !document.getElementById('skSurveyStop').disabled), 'lỗi ngưng → báo lỗi, nút dùng lại được');
  await page.evaluate(() => { SFIDES.db.client.from = function (t) { const x = window.__from.apply(SFIDES.db.client, arguments); if (t === 'giao_ly_su_kien_khao_sat') x.update = () => ({ eq: () => Promise.reject(new Error('ngoại lệ giả')) }); return x; }; });
  await page.click('#skSurveyStop'); await w(700);
  ok(await page.evaluate(() => !document.getElementById('skSurveyStop').disabled), 'ngoại lệ khi ngưng → nút không tắt mãi');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.click('#skSurveyStop'); await w(1000);
  ok(await q('#skSurveyCreate.sf-btn--primary') === 1 && await q('#skSurveyForm') === 0 && /Chưa có khảo sát/.test(await page.textContent('.sk-sv')) && await page.evaluate(() => document.activeElement && document.activeElement.id === 'skSurveyCreate'), 'ngưng xong → trạng thái rỗng + nút Tạo, tiêu điểm vào nút Tạo');
  /* rỗng ở hoạt động khác + lỗi tải */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Lễ Trống B' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(900);
  ok(await q('.sk-sv .sf-state--compact') === 1 && await q('#skSurveyCreate') === 1, 'hoạt động chưa có khảo sát: sf-state + nút Tạo');
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_khao_sat') { const s = x.select; x.select = function () { const y = s.apply(x, arguments); y.eq = () => ({ eq: () => ({ maybeSingle: () => Promise.resolve({ error: { message: 'mạng giả lỗi' } }) }) }); return y; }; } return x; }; });
  await page.click('[data-sk-tab="overview"]'); await w(500); await page.click('[data-sk-tab="budget"]'); await w(900);
  ok(await q('.sk-sv .sf-state--error[role=alert]') === 1 && /mạng giả lỗi/.test(await page.textContent('.sk-sv')), 'lỗi tải → sf-state--error');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
