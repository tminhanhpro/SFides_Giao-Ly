#!/usr/bin/env node
/* 7.3f1 — Sự Kiện › tab Kết Quả & Thu Chi: ô tổng, Sổ Thu Chi (bảng, huy hiệu, số tiền), thêm khoản, xoá (kể cả bấm dồn), rỗng, lỗi tải, 900/600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-so-thu-chi.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, t = new Date(); t.setHours(8, 0, 0, 0);
    const a = (await c.from('giao_ly_su_kien').insert({ ten: 'Trại Sổ A', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }).select().single()).data;
    await c.from('giao_ly_su_kien').insert({ ten: 'Lễ Trống B', loai: 'khac', trang_thai: 'lap_ke_hoach', thoi_gian_bat_dau: t.toISOString() });
    await c.from('giao_ly_su_kien_thu_chi').insert([
      { su_kien_id: a.id, loai: 'thu', noi_dung: 'Phí trại <b>Sáng</b>', so_tien: 1500000 },
      { su_kien_id: a.id, loai: 'chi', noi_dung: 'Mua lều', so_tien: 400000 },
      { su_kien_id: a.id, loai: 'chi', noi_dung: 'Thức ăn', so_tien: 300000, chung_tu_url: 'thu-chi/a.png' }]);
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count();
  const stat = k => page.locator('[data-stat="' + k + '"] .sf-stat__value').innerText();
  await page.locator('article.sk-card', { hasText: 'Trại Sổ A' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(1000);
  ok(await q('#skDetailPane .sf-stats .sf-stat') === 3 && await q('#skDetailPane section.sf-card.sk-bd') === 1, 'ba ô tổng + thẻ Sổ Thu Chi');
  ok(await q('#skTcAdd.sf-btn--primary') === 1 && await q('#skTcPdf.sf-btn') === 1 && await q('#skTcXlsx.sf-btn') === 1, 'id nút cũ còn, dùng sf-btn');
  const digits = s => s.replace(/\D/g, '');
  ok(digits(await stat('thu')) === '1500000' && digits(await stat('chi')) === '700000' && digits(await stat('quy')) === '800000', 'tổng đúng: thu 1.500.000, chi 700.000, quỹ 800.000');
  ok(await q('.sk-bd tbody tr') === 3 && await q('.sk-bd .sf-badge--success') === 1 && await q('.sk-bd .sf-badge--danger') === 2, '3 dòng, 1 huy hiệu Thu, 2 huy hiệu Chi');
  const bt = await page.locator('.sk-bd tbody .sf-badge').allInnerTexts();
  ok(bt.every(x => /^(Thu|Chi)$/.test(x.trim())), 'huy hiệu luôn có chữ ' + JSON.stringify(bt));
  const tx = await page.locator('.sk-bd__text').allInnerTexts();
  ok(tx.includes('Phí trại <b>Sáng</b>') && await q('.sk-bd__text b') === 0, 'nội dung không chèn HTML');
  const al = await page.evaluate(() => { const c = e => getComputedStyle(e).textAlign; const a = document.querySelector('.sk-bd__amt'); return { amt: c(a), th: c(document.querySelector('.sk-bd th.sf-num')) }; });
  ok(al.amt === 'right' && al.th === 'right', 'cột Số tiền căn phải ' + JSON.stringify(al));
  ok(await q('.skTcReceipt') === 1 && await q('.skTcDel') === 3, '1 chứng từ, 3 nút xoá (quản trị)');
  ok(await page.evaluate(() => [...document.querySelectorAll('.skTcDel')].every(b => b.getAttribute('aria-label') === 'Xoá dòng này' && b.classList.contains('sf-btn--icon'))), 'nút xoá có aria-label');
  const sz = await page.evaluate(() => { const r = document.querySelector('.skTcDel').getBoundingClientRect(); return [r.width, r.height]; });
  ok(sz[0] >= 28 && sz[1] >= 28, 'nút xoá ≥28 px ' + sz);
  ok(await page.evaluate(() => document.getElementById('skDetailPane').textContent.includes('Thư Viện') || document.getElementById('skDetailPane').children.length >= 3), 'khối ảnh + khảo sát vẫn nằm dưới sổ');
  /* thêm khoản (hộp cũ chưa đổi — 7.3f2) */
  await page.click('#skTcAdd'); await w(500);
  await page.selectOption('#skTcLoai', 'thu'); await page.fill('#skTcNoiDung', 'Quyên góp'); await page.fill('#skTcSoTien', '200000');
  await page.click('#skTcModal button[type=submit]'); await w(1000);
  ok(await q('.sk-bd tbody tr') === 4 && digits(await stat('thu')) === '1700000' && digits(await stat('quy')) === '1000000', 'thêm khoản → 4 dòng, tổng cập nhật');
  /* xoá, kể cả bấm dồn */
  await page.evaluate(() => { window.__conf = 0; window.confirm = () => { window.__conf++; return true; }; });
  await page.evaluate(() => { const b = document.querySelector('.skTcDel'); b.click(); b.click(); b.click(); }); await w(1200);
  ok(await q('.sk-bd tbody tr') === 3 && await page.evaluate(() => window.__conf) === 1, 'bấm xoá 3 lần cùng nhịp: hỏi 1 lần, xoá 1 dòng');
  ok(await page.evaluate(() => document.activeElement && document.activeElement.id === 'skTcAdd'), 'xoá xong tiêu điểm về nút Ghi Khoản');
  await page.evaluate(() => { window.confirm = () => false; });
  await page.click('.skTcDel'); await w(500);
  ok(await q('.sk-bd tbody tr') === 3, 'Huỷ ở hộp xác nhận → không xoá');
  /* lỗi RPC */
  await page.evaluate(() => { window.confirm = () => true; const c = SFIDES.db.client, o = c.rpc; window.__rpc = o; c.rpc = function (n) { if (n === 'delete_sukien_budget_entry') return Promise.resolve({ error: { message: 'rpc giả lỗi' } }); return o.apply(c, arguments); }; });
  await page.click('.skTcDel'); await w(700);
  ok(await q('.sk-bd tbody tr') === 3 && /rpc giả lỗi/.test(await page.locator('.sf-toast, #toastHost, body').first().innerText()), 'lỗi RPC → báo lỗi, dòng còn');
  await page.evaluate(() => { window.confirm = () => true; SFIDES.db.client.rpc = function () { return Promise.reject(new Error('ngoại lệ giả')); }; });
  await page.click('.skTcDel'); await w(700);
  ok(await q('.sk-bd tbody tr') === 3, 'ngoại lệ bất ngờ không làm hỏng giao diện, nút xoá vẫn dùng được');
  await page.evaluate(() => { SFIDES.db.client.rpc = window.__rpc; });
  /* 900 / 600 px */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  let l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); return { sw: e.scrollWidth <= e.clientWidth + 1, cols: getComputedStyle(document.querySelector('.sk-bd__stats')).gridTemplateColumns.split(' ').length }; });
  ok(l.sw && l.cols >= 2, '900px: không tràn ngang, ô tổng tự chia cột ' + JSON.stringify(l));
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  l = await page.evaluate(() => { const e = document.getElementById('skDetailView'); const wrap = document.querySelector('.sk-bd__wrap'); return { sw: e.scrollWidth <= e.clientWidth + 1, ov: getComputedStyle(wrap).overflowX }; });
  ok(l.sw && /auto|scroll/.test(l.ov), '600px: trang không tràn ngang, bảng cuộn trong khung ' + JSON.stringify(l));
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const g = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-bd__stats')).gridTemplateColumns); ok(g.split(' ').filter(x => parseFloat(x) > 0).length === 3, '1280px: 3 ô tổng một hàng ' + g);
  /* tối */
  await page.click('[data-theme-now]'); await w(400);
  const dk = await page.evaluate(() => ({ s: getComputedStyle(document.querySelector('.sf-stat')).backgroundColor, a: getComputedStyle(document.querySelector('.sk-bd__amt--chi')).color, bg: getComputedStyle(document.querySelector('.sk-bd')).backgroundColor }));
  ok(dk.s !== 'rgb(255, 255, 255)' && dk.bg !== 'rgb(255, 255, 255)' && dk.a !== 'rgb(185, 28, 28)', 'chế độ tối đổi màu ' + JSON.stringify(dk));
  await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ h: document.querySelector('.sk-bd .sf-card__title').textContent.trim(), b: ['skTcAdd', 'skTcPdf', 'skTcXlsx'].map(i => document.getElementById(i).textContent.trim()), al: document.querySelector('.skTcDel').getAttribute('aria-label'), lab: [...document.querySelectorAll('.sf-stat__label')].map(e => e.textContent.trim()), th: [...document.querySelectorAll('.sk-bd th')].map(e => e.textContent.trim()), tx: [...document.querySelectorAll('.sk-bd__text')].map(e => e.textContent) }));
  ok(!/[ăâđêôơưáàạảãéèẹẻẽíìịỉĩóòọỏõúùụủũýỳỵỷỹ]/i.test(en.h + en.b.join() + en.al + en.lab.join() + en.th.join()) && en.al === 'Delete this row', 'English: tiêu đề, nút, nhãn, cột ' + JSON.stringify([en.h, en.b, en.lab, en.th]));
  ok(en.tx.includes('Phí trại <b>Sáng</b>'), 'English: nội dung khoản người nhập giữ nguyên');
  await page.click('[data-shell-lang]'); await w(400);
  /* rỗng */
  await page.click('#skBtnBack'); await w(900);
  await page.locator('article.sk-card', { hasText: 'Lễ Trống B' }).click(); await w(1200);
  await page.click('[data-sk-tab="budget"]'); await w(900);
  ok(await q('.sk-bd .sf-state--compact') === 1 && /Chưa có khoản thu chi nào/.test(await page.textContent('.sk-bd')) && await q('.sk-bd table') === 0, 'trạng thái rỗng, không vẽ bảng');
  ok(digits(await stat('thu')) === '0' && digits(await stat('quy')) === '0' && await q('#skTcAdd') === 1, 'tổng 0đ, vẫn còn nút Ghi Khoản');
  /* lỗi tải */
  await page.evaluate(() => { const c = SFIDES.db.client, o = c.from; window.__from = o; c.from = function (t) { const x = o.apply(c, arguments); if (t === 'giao_ly_su_kien_thu_chi') { const s = x.select; x.select = function () { const y = s.apply(x, arguments); y.eq = () => ({ order: () => Promise.resolve({ error: { message: 'mạng giả lỗi' } }) }); return y; }; } return x; }; });
  await page.click('[data-sk-tab="overview"]'); await w(500); await page.click('[data-sk-tab="budget"]'); await w(800);
  ok(await q('#skDetailPane .sf-state--error[role=alert]') === 1 && /mạng giả lỗi/.test(await page.textContent('#skDetailPane')) && await q('#skDetailPane .sf-stats') === 0, 'lỗi tải → sf-state--error, không vẽ ô tổng 0đ sai');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
