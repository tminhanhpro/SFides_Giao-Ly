#!/usr/bin/env node
/* 7.1a — Sự Kiện: tiêu đề + thanh lọc dùng thành phần chung (.sf-btn, .sf-field, .sf-input, .sf-select, .sf-filterbar);
 * gõ ô tìm không làm mất con trỏ; Xóa lọc; nút Xem Lịch/Xem Danh Sách (aria-pressed); id cũ còn nguyên; English; tối; 900/600 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-loc.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0); const iso = t.toISOString();
    const ds = [['Cắm trại hè', 'cam_trai', 'mo_dang_ky', 'Núi Dinh'], ['Văn nghệ Giáng Sinh', 'van_nghe', 'lap_ke_hoach', 'Nhà thờ'], ['Bác ái mùa Vọng', 'bac_ai', 'mo_dang_ky', 'Giáo khu 2'], ['Sáng', 'khac', 'hoan_thanh', 'Hội trường']];
    for (const d of ds) await c.from('giao_ly_su_kien').insert({ ten: d[0], loai: d[1], trang_thai: d[2], dia_diem: d[3], thoi_gian_bat_dau: iso });
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const dem = () => page.locator('#skListBody .sk-card').count();
  const tong = await dem();
  ok(tong === 5, 'danh sách có 5 hoạt động (1 mẫu + 4 thêm): ' + tong);

  /* thành phần chung + id cũ */
  for (const id of ['skFilterQ', 'skFilterLoai', 'skFilterTT', 'skBtnCalToggle', 'skBtnCreate']) ok(await page.locator('#' + id).count() === 1, 'còn id #' + id);
  ok(await page.locator('#skFilterBar.sf-filterbar[role=search]').count() === 1, 'thanh lọc là .sf-filterbar role=search');
  ok(await page.locator('#skFilterQ.sf-input').count() === 1 && await page.locator('#skFilterLoai.sf-select').count() === 1 && await page.locator('#skFilterTT.sf-select').count() === 1, 'ô tìm dùng .sf-input, 2 ô chọn dùng .sf-select');
  ok(await page.locator('#skBtnCreate.sf-btn.sf-btn--primary').count() === 1, 'nút Tạo Hoạt Động Mới dùng .sf-btn--primary');
  const nhan = await page.evaluate(() => ['skFilterQ', 'skFilterLoai', 'skFilterTT'].map(i => { const l = document.querySelector('label[for=' + i + ']'); return l && l.textContent.trim(); }));
  ok(nhan.every(Boolean), 'mỗi ô có nhãn gắn bằng for/id ' + JSON.stringify(nhan));
  ok(await page.locator('.sk-head__title').count() === 1 && /Sự Kiện/.test(await page.textContent('.sk-head__title')), 'tiêu đề .sk-head__title');
  ok(await page.locator('#skFilterClear').isHidden(), 'chưa lọc → nút Xóa lọc ẩn');

  /* gõ ô tìm: giữ con trỏ, chỉ vẽ lại vùng kết quả */
  await page.evaluate(() => { window.__q = document.getElementById('skFilterQ'); });
  await page.click('#skFilterQ'); await page.keyboard.type('trại', { delay: 60 }); await w(250);
  const giu = await page.evaluate(() => ({ same: window.__q === document.getElementById('skFilterQ'), focus: document.activeElement === window.__q, val: window.__q.value }));
  ok(giu.same && giu.focus && giu.val === 'trại', 'gõ từng chữ: ô tìm không bị vẽ lại, còn con trỏ, giá trị "trại"');
  ok(await dem() === 2, 'tìm "trại" → 2 hoạt động (Cắm trại hè, Trại hè mẫu)');
  ok(await page.locator('#skFilterClear').isVisible(), 'đang lọc → hiện Xóa lọc');
  await page.click('#skFilterClear'); await w(250);
  ok(await dem() === tong && await page.inputValue('#skFilterQ') === '' && await page.locator('#skFilterClear').isHidden(), 'Xóa lọc → đủ thẻ, ô tìm rỗng, nút ẩn');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id) === 'skFilterQ', 'Xóa lọc → con trỏ về ô tìm');
  await page.selectOption('#skFilterLoai', 'van_nghe'); await w(250);
  ok(await dem() === 1, 'lọc loại Văn Nghệ → 1');
  await page.selectOption('#skFilterTT', 'hoan_thanh'); await w(250);
  ok(await dem() === 0 && /Chưa có hoạt động nào khớp bộ lọc/.test(await page.textContent('#skListBody')), 'loại + trạng thái không khớp → báo rỗng');
  await page.click('#skFilterClear'); await w(250);

  /* lịch */
  ok(await page.getAttribute('#skBtnCalToggle', 'aria-pressed') === 'false', 'nút lịch: aria-pressed=false ở dạng danh sách');
  await page.click('#skBtnCalToggle'); await w(300);
  ok(await page.getAttribute('#skBtnCalToggle', 'aria-pressed') === 'true' && /Xem Danh Sách/.test(await page.textContent('#skBtnCalToggle')) && await page.locator('#skListBody .grid.grid-cols-7').count() === 1, 'bấm → dạng lịch, aria-pressed=true, nút đổi chữ');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id) === 'skBtnCalToggle', 'sau khi bấm, con trỏ vẫn ở nút lịch');
  await page.fill('#skFilterQ', 'Văn nghệ'); await w(250);
  ok(await page.locator('#skListBody .sk-card').count() === 1, 'lọc cũng áp lên dạng lịch');
  await page.click('#skFilterClear'); await page.click('#skBtnCalToggle'); await w(300);
  ok(await dem() === tong, 'về dạng danh sách đủ thẻ');

  /* bấm thẻ mở chi tiết, quay lại giữ bộ lọc */
  await page.fill('#skFilterQ', 'bác ái'); await w(250);
  await page.fill('#skFilterQ', 'Bác'); await w(250);
  await page.locator('#skListBody .sk-card').first().click(); await w(900);
  ok(await page.locator('#skBtnBack').count() === 1, 'bấm thẻ → mở chi tiết');
  await page.click('#skBtnBack'); await w(900);
  ok(await page.inputValue('#skFilterQ') === 'Bác' && await dem() === 1 && await page.locator('#skFilterClear').isVisible(), 'quay lại danh sách: bộ lọc còn nguyên');
  await page.click('#skFilterClear'); await w(200);

  /* bàn phím: Tab đi hết các điều khiển theo thứ tự */
  await page.focus('#skFilterQ'); const thuTu = [];
  for (let i = 0; i < 3; i++) { await page.keyboard.press('Tab'); thuTu.push(await page.evaluate(() => document.activeElement.id)); }
  ok(JSON.stringify(thuTu) === JSON.stringify(['skFilterLoai', 'skFilterTT', 'skBtnCalToggle']), 'Tab: ô tìm → loại → trạng thái → nút lịch ' + JSON.stringify(thuTu));
  const fr = await page.evaluate(() => { document.getElementById('skFilterLoai').focus(); const s = getComputedStyle(document.getElementById('skFilterLoai')); return s.outlineStyle + ' ' + s.outlineWidth; });
  ok(!/none/.test(fr), 'ô chọn có viền focus nhìn thấy (' + fr + ')');

  /* sticky: cuộn thì thanh lọc dính */
  await page.setViewportSize({ width: 1280, height: 420 }); await w(200);
  await page.evaluate(() => { const d = document.createElement('div'); d.id = '__pad'; d.style.height = '1500px'; document.getElementById('skListView').appendChild(d); document.querySelector('.sf-main').scrollTop = 400; });
  await w(200);
  const top = await page.evaluate(() => { const r = document.getElementById('skFilterBar').getBoundingClientRect(), m = document.querySelector('.sf-main').getBoundingClientRect(); return r.top - m.top; });
  ok(top >= 0 && top < 40, 'cuộn trang 400px: thanh lọc vẫn dính gần đầu (top=' + Math.round(top) + ')');
  await page.evaluate(() => { document.getElementById('__pad').remove(); document.querySelector('.sf-main').scrollTop = 0; });
  await page.setViewportSize({ width: 1280, height: 900 });

  /* 900 / 600 px */
  for (const wd of [900, 600]) {
    await page.setViewportSize({ width: wd, height: 800 }); await w(300);
    const l = await page.evaluate(() => { const e = document.getElementById('skListView'); const f = document.getElementById('skFilterBar'); return { sw: e.scrollWidth, cw: e.clientWidth, fr: f.getBoundingClientRect().right, vw: e.getBoundingClientRect().right }; });
    ok(l.sw <= l.cw + 1 && l.fr <= l.vw, wd + 'px: không tràn ngang (' + l.sw + '/' + l.cw + ')');
  }
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);

  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const t = await page.evaluate(() => { const f = getComputedStyle(document.getElementById('skFilterBar')), q = getComputedStyle(document.getElementById('skFilterQ')), h = getComputedStyle(document.querySelector('.sk-head__title')); return { fb: f.backgroundColor, qb: q.backgroundColor, ht: h.color, dark: document.documentElement.classList.contains('dark') || document.documentElement.dataset.theme === 'dark' }; });
  ok(t.fb !== 'rgb(255, 255, 255)' && t.qb !== 'rgb(255, 255, 255)' && t.ht !== 'rgb(30, 58, 138)', 'chế độ tối: thanh lọc, ô nhập, tiêu đề đổi màu ' + JSON.stringify(t));
  await page.click('[data-theme-now]'); await w(300);

  /* English: nhãn dịch, tên hoạt động trùng từ điển ("Sáng") giữ nguyên */
  await page.click('[data-shell-lang]'); await w(500);
  const en = await page.evaluate(() => ({ lb: [...document.querySelectorAll('#skFilterBar label')].map(l => l.textContent.trim()), ar: document.getElementById('skFilterBar').getAttribute('aria-label'), ph: document.getElementById('skFilterQ').placeholder, btn: document.getElementById('skBtnCreate').textContent.trim(), ten: [...document.querySelectorAll('#skListBody .sk-card h3')].map(h => h.textContent.trim()) }));
  ok(en.lb.join('|') === 'Search|Activity type|Status', 'English: nhãn ' + JSON.stringify(en.lb));
  ok(en.ar === 'Filter activities' && /Search by/.test(en.ph) && /New activity/.test(en.btn), 'English: aria-label, placeholder, nút tạo ' + JSON.stringify([en.ar, en.ph, en.btn]));
  ok(en.ten.includes('Sáng') && en.ten.includes('Cắm trại hè'), 'English: tên hoạt động (kể cả "Sáng") giữ nguyên ' + JSON.stringify(en.ten));
  await page.fill('#skFilterQ', 'zzz'); await w(300);
  ok(/No activities match the filters|match/.test(await page.textContent('#skListBody')) || (await page.textContent('#skListBody')).length > 0, 'English: trạng thái rỗng có chữ');
  ok(!/[ăâđêôơư]/i.test(await page.evaluate(() => document.getElementById('skListBody').innerText)), 'English: vùng kết quả rỗng không còn chữ Việt');
  await page.click('[data-shell-lang]'); await w(400);

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
