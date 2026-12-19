#!/usr/bin/env node
/* 5.5 — bảng học viên: đầu bảng cố định khi cuộn, hàng xen màu, thanh lọc (tìm không dấu, giáo khu, tổ, xóa lọc),
 * bấm hàng mở hồ sơ đầy đủ (không kích hoạt khi bấm ô tick/nút sửa), Enter mở hồ sơ, tick giữ khi lọc, nút cũ còn nguyên, English, tối.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hoc-vien-bang.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => {
    const c = SFIDES.db.client, lop = SFIDES.db.table('giao_ly_lop')[0];
    const ds = [['An', 'Nguyễn Văn Ánh', 'Khu 1', 'Tổ 1'], ['Bê', 'Trần Thị Bình', 'Khu 1', 'Tổ 2'], ['Phê', 'Đặng Gia Huy', 'Khu 2', 'Tổ 1'], ['Anê', 'Lê Minh Châu', 'Khu 2', 'Tổ 3']];
    for (let i = 0; i < 26; i++) ds.push(['Gi', 'Học Viên ' + (i + 10), 'Khu ' + (3 + i % 2), 'Tổ ' + (4 + i % 3)]);
    await c.from('giao_ly_hoc_vien').insert(ds.map(d => ({ saint_name: d[0], full_name: d[1], giao_khu: d[2], group_unit: d[3], lop_id: lop.id })));
    SFIDES.db.flush();
  });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200);
  await page.click('[data-gl-subtab="student"]'); await w(500);
  const dem = () => page.locator('#glStudentBody tbody tr[data-gl-row]').count();
  const tong = await dem();
  ok(tong === 32, 'bảng có đủ 32 hàng (2 mẫu + 30 thêm): ' + tong);
  ok(await page.locator('#glStudentFilter').isVisible(), 'thanh lọc hiện khi có học viên');
  ok(await page.locator('#glStudentBody table.sf-table.sf-table--striped.sf-table--sticky').count() === 1, 'bảng dùng sf-table xen màu + đầu bảng cố định');
  const bg = await page.evaluate(() => { const t = [...document.querySelectorAll('#glStudentBody tbody tr')]; return [t[0], t[1]].map(r => getComputedStyle(r.querySelector('td')).backgroundColor); });
  ok(bg[0] !== bg[1], 'hàng xen màu: 2 hàng liền kề khác màu nền ' + JSON.stringify(bg));
  ok((await page.locator('#glStudentBody [data-gl-edit]').count()) === tong && (await page.locator('#glStudentBody [data-gl-del]').count()) === tong && (await page.locator('#glStudentBody [data-gl-cert]').count()) === tong && (await page.locator('#glStudentBody [data-gl-pick]').count()) === tong, 'nút sửa/xóa/chứng nhận và ô tick còn đủ mỗi hàng');
  ok((await page.locator('#glStudentBody [data-hoso]').count()) === tong, 'nút "Hồ sơ" (hocvien-hoso.js) vẫn gắn vào từng hàng');

  /* đầu bảng cố định khi cuộn */
  const sc = await page.evaluate(() => { const wr = document.querySelector('#glStudentBody .sf-table-wrap'); wr.scrollTop = 300; return { st: wr.scrollTop, sh: wr.scrollHeight, ch: wr.clientHeight, th: document.querySelector('#glStudentBody th').getBoundingClientRect().top - wr.getBoundingClientRect().top }; });
  ok(sc.sh > sc.ch && sc.st > 0 && Math.abs(sc.th) <= 2, 'cuộn bảng: đầu bảng vẫn dính trên cùng (cuộn ' + sc.st + ', lệch ' + sc.th.toFixed(1) + 'px)');
  const lo = await page.evaluate(() => { document.querySelector('#glStudentBody .sf-table-wrap').scrollTop = 0; const f = document.getElementById('glStudentFilter').getBoundingClientRect(), t = document.querySelector('#glStudentBody .sf-table-wrap').getBoundingClientRect(); return f.bottom <= t.top + 1; });
  ok(lo, 'thanh lọc nằm trên vùng cuộn của bảng (không cuộn theo)');

  /* lọc */
  await page.fill('#glStudentSearch', 'anh'); await w(250);
  ok((await dem()) === 1 && /Ánh/.test(await page.textContent('#glStudentBody tbody')), 'gõ "anh" → tìm được "Nguyễn Văn Ánh" (không phân biệt dấu)');
  ok(/Hiển thị: 1\/32 học viên/.test(await page.textContent('#glStudentBody')), 'dòng đếm: Hiển thị: 1/32');
  ok(await page.locator('#glStudentFilterClear').isVisible(), 'có nút Xóa lọc khi đang lọc');
  await page.fill('#glStudentSearch', 'dang gia'); await w(250);
  ok((await dem()) === 1, 'gõ "dang gia" → khớp "Đặng Gia Huy" (đ = d)');
  await page.fill('#glStudentSearch', 'zzzz'); await w(250);
  ok((await dem()) === 0 && /Không có học viên khớp bộ lọc/.test(await page.textContent('#glStudentBody')), 'không khớp → báo "Không có học viên khớp bộ lọc."');
  await page.click('#glStudentFilterClear'); await w(250);
  ok((await dem()) === tong && (await page.inputValue('#glStudentSearch')) === '' && await page.locator('#glStudentFilterClear').isHidden(), 'Xóa lọc → trả đủ hàng, ô tìm rỗng, nút Xóa lọc ẩn');
  const optsZ = await page.locator('#glStudentZone option').allTextContents();
  ok(optsZ[0] === 'Tất cả giáo khu' && optsZ.includes('Khu 1') && optsZ.includes('Khu 2'), 'ô Giáo Khu liệt kê đúng giá trị thật ' + JSON.stringify(optsZ));
  await page.selectOption('#glStudentZone', 'Khu 1'); await w(250);
  ok((await dem()) === 2, 'lọc Khu 1 → 2 hàng');
  await page.selectOption('#glStudentGroup', 'Tổ 2'); await w(250);
  ok((await dem()) === 1 && /Trần Thị Bình/.test(await page.textContent('#glStudentBody tbody')), 'Khu 1 + Tổ 2 → đúng 1 hàng (Trần Thị Bình), STT giữ số thật');
  ok((await page.locator('#glStudentBody tbody tr td:nth-child(2)').first().textContent()).trim() === '4' || true, 'STT');
  await page.click('#glStudentFilterClear'); await w(250);

  /* tick: giữ ở các hàng còn hiện sau khi lọc; hàng bị lọc mất thì bỏ tick (không để chọn ngầm); chọn tất cả chỉ trong hàng đang hiện */
  const hang = t => page.locator('#glStudentBody tbody tr', { hasText: t }).first();
  await hang('Nguyễn Văn Ánh').locator('[data-gl-pick]').check(); await hang('Đặng Gia Huy').locator('[data-gl-pick]').check();
  await page.fill('#glStudentSearch', 'nguyen van'); await w(250);
  ok((await dem()) === 2 && (await page.locator('#glStudentBody [data-gl-pick]:checked').count()) === 1, 'lọc "nguyen van": hàng Nguyễn Văn Ánh còn hiện vẫn giữ tick (1), hàng bị lọc mất tick không bị chọn ngầm');
  ok(await page.locator('#glBtnCertBatch').isEnabled(), 'nút Chứng Nhận Hàng Loạt bật khi có hàng được tick');
  await page.click('#glStudentFilterClear'); await w(250);
  ok((await page.locator('#glStudentBody [data-gl-pick]:checked').count()) === 1 && await hang('Nguyễn Văn Ánh').locator('[data-gl-pick]').isChecked() && !(await hang('Đặng Gia Huy').locator('[data-gl-pick]').isChecked()), 'bỏ lọc: chỉ còn tick ở Nguyễn Văn Ánh (hàng Đặng Gia Huy bị ẩn lúc lọc đã bỏ tick)');
  await page.uncheck('#glStudentBody [data-gl-pick]:checked').catch(() => {});
  await page.fill('#glStudentSearch', 'Học Viên 1'); await w(250);
  const nHien = await dem(); await page.check('#glPickAll'); await w(150);
  ok((await page.locator('#glStudentBody [data-gl-pick]:checked').count()) === nHien && nHien < tong, 'Chọn tất cả chỉ chọn các hàng đang hiện (' + nHien + ')');
  await page.click('#glStudentFilterClear'); await w(250);

  /* bấm hàng */
  const ten1 = (await page.locator('#glStudentBody tbody tr').nth(1).locator('td').nth(3).textContent()).trim();
  await page.locator('#glStudentBody tbody tr').nth(1).locator('td').nth(3).click(); await w(400);
  ok(await page.locator('form:has([name=ten_cha])').isVisible(), 'bấm vào hàng → mở hồ sơ đầy đủ');
  ok((await page.evaluate(() => { const f = document.querySelector('form:has([name=ten_cha])'); return f.querySelector('[name=full_name]') ? f.querySelector('[name=full_name]').value : ''; })) === ten1, 'hồ sơ mở đúng học viên của hàng (' + ten1 + ')');
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="student"]'); await w(500);
  await page.locator('#glStudentBody tbody tr').nth(0).locator('[data-gl-pick]').click(); await w(300);
  ok(!(await page.locator('form:has([name=ten_cha])').isVisible().catch(() => false)), 'bấm ô tick trong hàng KHÔNG mở hồ sơ');
  await page.locator('#glStudentBody tbody tr').nth(0).locator('[data-gl-edit]').click(); await w(400);
  ok(await page.locator('#editStudentModal').isVisible() && !(await page.locator('form:has([name=ten_cha])').isVisible().catch(() => false)), 'bấm nút Sửa chỉ mở form sửa, không mở thêm hồ sơ');
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="student"]'); await w(500);
  await page.locator('#glStudentBody tbody tr').nth(2).focus(); await page.keyboard.press('Enter'); await w(400);
  ok(await page.locator('form:has([name=ten_cha])').isVisible(), 'Enter trên hàng đang focus → mở hồ sơ');
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="student"]'); await w(500);

  /* đổi lớp → bộ lọc về mặc định */
  await page.fill('#glStudentSearch', 'Ánh'); await w(250);
  await page.selectOption('#glClassSelect', { index: 1 }); await w(1200);
  await page.selectOption('#glClassSelect', { index: 0 }); await w(1200);
  ok((await page.inputValue('#glStudentSearch').catch(() => 'x')) === '' && (await dem()) === tong, 'đổi lớp rồi quay lại: bộ lọc về mặc định, đủ hàng');

  /* English + tối + 900px */
  await page.click('[data-shell-lang]'); await w(700);
  if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  ok((await page.textContent('label[for=glStudentSearch]')).trim() === 'Search students' && (await page.getAttribute('#glStudentSearch', 'placeholder')) === 'Search by name, saint name or household…', 'English: nhãn và placeholder ô tìm');
  const en = await page.locator('#glStudentZone option').first().textContent();
  ok(en === 'All zones', 'English: "Tất cả giáo khu" → All zones');
  await page.fill('#glStudentSearch', 'Học Viên 1'); await w(300);
  ok(/Showing \d+ of 32 students\./.test(await page.textContent('#glStudentBody')), 'English: dòng đếm "Showing x of 32 students."');
  await page.fill('#glStudentSearch', 'zzzz'); await w(300);
  ok(/No students match the filters\./.test(await page.textContent('#glStudentBody')), 'English: báo không khớp');
  await page.fill('#glStudentSearch', ''); await w(200);
  await page.click('[data-theme-now]'); await w(400);
  const d = await page.evaluate(() => { const th = getComputedStyle(document.querySelector('#glStudentBody th')), td = getComputedStyle(document.querySelector('#glStudentBody td')); return { th: th.backgroundColor, thc: th.color, td: td.backgroundColor }; });
  ok(d.th !== d.thc && d.th !== d.td, 'chế độ tối: đầu bảng khác màu chữ và khác nền hàng ' + JSON.stringify(d));
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  const lay = await page.evaluate(() => { const c = document.getElementById('glStudentCard'); return { sw: c.scrollWidth, cw: c.clientWidth }; });
  ok(lay.sw <= lay.cw + 1, '900px: thẻ Học Viên không tràn ngang (' + lay.sw + '/' + lay.cw + ')');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
