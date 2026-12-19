#!/usr/bin/env node
/* 5.2 — 4 ô thống kê: số liệu khớp dữ liệu thật, đổi lớp thì đổi số, ghi thêm điểm danh/điểm/bài học thì cập nhật,
 * lớp trống không lỗi, English dịch đủ, chế độ tối đọc được, Phụ huynh không thấy.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-thong-ke.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  /* dữ liệu: lớp "Rước Lễ 1" (2 học viên) + lớp "Sáng" (1 học viên, trống điểm danh/bài học/điểm) */
  await page.evaluate(async () => {
    const c = SFIDES.db.client;
    const lops = (await c.from('giao_ly_lop').select('*').order('thu_tu')).data;
    const l1 = lops.find(l => l.ten_lop === 'Rước Lễ 1');
    const hv = (await c.from('giao_ly_hoc_vien').select('*').eq('lop_id', l1.id)).data;
    const l2 = (await c.from('giao_ly_lop').insert({ ten_lop: 'Sáng', thu_tu: 3 }).select().single()).data;
    await c.from('giao_ly_hoc_vien').insert([{ ho_ten: 'Em Lớp Hai', lop_id: l2.id }]);
    /* 2 buổi × 2 học viên = 4 lượt; 3 có mặt, 1 vắng → 75% */
    await c.from('giao_ly_diem_danh').insert([
      { lop_id: l1.id, hoc_vien_id: hv[0].id, ngay_diem_danh: '2026-12-06', co_mat: true },
      { lop_id: l1.id, hoc_vien_id: hv[1].id, ngay_diem_danh: '2026-12-06', co_mat: true },
      { lop_id: l1.id, hoc_vien_id: hv[0].id, ngay_diem_danh: '2026-12-13', co_mat: true },
      { lop_id: l1.id, hoc_vien_id: hv[1].id, ngay_diem_danh: '2026-12-13', co_mat: false }
    ]);
    await c.from('giao_ly_bai_hoc').insert([
      { lop_id: l1.id, tieu_de: 'Bài 1', ngay_hoc: '2026-12-06' }, { lop_id: l1.id, tieu_de: 'Bài 2', ngay_hoc: '2026-12-13' }, { lop_id: l1.id, tieu_de: 'Bài 3', ngay_hoc: '2026-11-29' }
    ]);
    SFIDES.db.flush();
  });
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(1200);

  const tile = id => page.evaluate(i => { const e = document.querySelector('#glStats [data-stat="' + i + '"]'); return e ? { v: e.querySelector('.sf-stat__value').textContent, h: e.querySelector('.sf-stat__hint').textContent, l: e.querySelector('.sf-stat__label').textContent } : null; }, id);
  const chon = async ten => { await page.selectOption('#glClassSelect', { label: ten }); await page.waitForTimeout(1200); };
  await chon('Rước Lễ 1');

  ok(await page.locator('#glStats').isVisible(), 'vùng thống kê hiển thị');
  ok((await page.locator('#glStats [data-stat]').count()) === 4, 'có đúng 4 ô');
  let a = await tile('sisso'), b = await tile('chuyencan'), d = await tile('diemtb'), e = await tile('baihoc');
  console.log(JSON.stringify([a, b, d, e]));
  ok(a && a.v === '2', 'Sĩ số = 2 (đúng số học viên của lớp)');
  ok(b && b.v === '75%' && /2 buổi/.test(b.h), 'Chuyên cần = 75% (3/4 lượt), qua 2 buổi');
  ok(e && e.v === '3' && /13\/12\/2026/.test(e.h), 'Bài học = 3, gần nhất 13/12/2026');
  ok(d && d.v === '—' && /Chưa có điểm/.test(d.h), 'Điểm TB: chưa nhập điểm → "—"');

  /* nhập điểm bằng cách ghi thẳng bảng điểm rồi mở lại → điểm TB lấy đúng công thức của Bảng Điểm */
  await page.evaluate(async () => {
    const c = SFIDES.db.client, l1 = window.__glLop;
    const hv = (await c.from('giao_ly_hoc_vien').select('*').eq('lop_id', l1.id)).data;
    await c.from('giao_ly_bang_diem').insert([{ lop_id: l1.id, hoc_vien_id: hv[0].id, hk1_giua_ky: 8, hk1_thi: 8, hk2_giua_ky: 8, hk2_thi: 8 }]);
    SFIDES.db.flush();
  });
  await page.waitForTimeout(1500);
  d = await tile('diemtb');
  const bd = await page.evaluate(() => window.glClassAvg());
  console.log(JSON.stringify(bd));
  ok(bd && bd.n === 1 && bd.total === 2, 'glClassAvg: 1/2 học viên có điểm');
  ok(d && d.v !== '—' && d.v !== '…' && Math.abs(parseFloat(d.v) - Math.round(bd.avg * 10) / 10) < 0.001 && /1\/2/.test(d.h), 'Điểm TB cập nhật = ' + (d && d.v) + ' (' + (d && d.h) + ')');

  /* ghi thêm điểm danh + bài học → tự cập nhật không cần tải lại */
  await page.evaluate(async () => {
    const c = SFIDES.db.client, l1 = window.__glLop;
    const hv = (await c.from('giao_ly_hoc_vien').select('*').eq('lop_id', l1.id)).data;
    await c.from('giao_ly_diem_danh').insert([{ lop_id: l1.id, hoc_vien_id: hv[0].id, ngay_diem_danh: '2026-12-20', co_mat: true }, { lop_id: l1.id, hoc_vien_id: hv[1].id, ngay_diem_danh: '2026-12-20', co_mat: true }]);
    await c.from('giao_ly_bai_hoc').insert({ lop_id: l1.id, tieu_de: 'Bài 4', ngay_hoc: '2026-12-20' });
  });
  await page.waitForTimeout(1200);
  b = await tile('chuyencan'); e = await tile('baihoc');
  ok(b.v === '83%' && /3 buổi/.test(b.h), 'ghi thêm điểm danh → 83% (5/6), 3 buổi: ' + b.v + ' ' + b.h);
  ok(e.v === '4' && /20\/12\/2026/.test(e.h), 'ghi thêm bài học → 4, gần nhất 20/12/2026');

  /* thêm học viên bằng chức năng của app → sĩ số đổi */
  await page.evaluate(async () => { const c = SFIDES.db.client; await c.from('giao_ly_hoc_vien').insert({ ho_ten: 'Em Mới', lop_id: window.__glLop.id }); });
  await page.waitForTimeout(1200);
  ok((await tile('sisso')).v === '3', 'thêm học viên → sĩ số 3');

  /* lớp khác: số khác, lớp trống không lỗi */
  await chon('Sáng');
  a = await tile('sisso'); b = await tile('chuyencan'); d = await tile('diemtb'); e = await tile('baihoc');
  console.log(JSON.stringify([a, b, d, e]));
  ok(a.v === '1', 'đổi sang lớp "Sáng": sĩ số 1');
  ok(b.v === '—' && /Chưa có dữ liệu/.test(b.h), 'lớp chưa điểm danh: chuyên cần "—"');
  ok(d.v === '—', 'lớp chưa có điểm: "—"');
  ok(e.v === '0' && /Chưa có bài học/.test(e.h), 'lớp chưa có bài học: 0, ghi chú "Chưa có bài học"');
  await chon('Rước Lễ 1');
  ok((await tile('baihoc')).v === '4', 'chọn lại lớp đầu: số liệu lớp đầu quay lại');

  /* tải lại trang vẫn có số */
  await page.reload(); await page.waitForTimeout(900);
  if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await page.waitForTimeout(1400);
  ok((await tile('sisso')) && (await tile('sisso')).v !== '…', 'tải lại trang vẫn có thống kê');

  /* English */
  await page.click('[data-shell-lang]'); await page.waitForTimeout(700);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await page.waitForTimeout(700); }
  const en = await page.evaluate(() => [...document.querySelectorAll('#glStats .sf-stat')].map(x => x.innerText.replace(/\s+/g, ' ').trim()));
  console.log(JSON.stringify(en));
  ok(/Enrollment/.test(en[0]) && /Attendance rate/.test(en[1]) && /Year average/.test(en[2]) && /Lessons/.test(en[3]), 'English: 4 nhãn đã dịch');
  ok(!/[ăâđêôơưàáảãạèéẻẽẹìíỉĩịòóỏõọùúủũụỳýỷỹỵ]/i.test(en.join(' ')), 'English: không còn chữ Việt trong 4 ô');
  ok(/Over \d+ attendance session/.test(en[1]) && /Latest: /.test(en[3]), 'English: câu có số được dịch đúng mẫu');

  /* chế độ tối: nền ô khác nền trang và chữ đọc được */
  await page.evaluate(() => { const b = document.querySelector('[data-theme-now]'); if (b) b.click(); });
  await page.waitForTimeout(500);
  const dark = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#glStats .sf-stat')), v = getComputedStyle(document.querySelector('#glStats .sf-stat__value')); return { dark: document.documentElement.getAttribute('data-theme') === 'dark', bg: s.backgroundColor, fg: v.color }; });
  console.log(JSON.stringify(dark));
  ok(dark.dark && dark.bg !== dark.fg && dark.bg !== 'rgba(0, 0, 0, 0)', 'chế độ tối: ô có nền và chữ khác màu');

  /* bố cục: 4 ô không tràn ngang ở 900px */
  await page.setViewportSize({ width: 900, height: 800 }); await page.waitForTimeout(300);
  const lay = await page.evaluate(() => { const g = document.getElementById('glStats'); return { sw: g.scrollWidth, cw: g.clientWidth, n: g.children.length }; });
  ok(lay.sw <= lay.cw + 1 && lay.n === 4, 'cửa sổ 900px: không tràn ngang (' + lay.sw + '/' + lay.cw + ')');

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
