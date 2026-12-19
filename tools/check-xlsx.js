#!/usr/bin/env node
/* 6.2 — hộp thoại Nhập Excel: .sf-modal lớn, tải mẫu, chọn file → huy hiệu + bảng xem trước (đầu cột cố định), dòng lỗi/trùng,
 * file sai báo dưới ô, Lưu ở đáy cập nhật theo ô "Vẫn lưu cả dòng trùng", lưu thật, Esc, English, tối, 600 px.
 *   NODE_PATH=<playwright+xlsx> node tools/check-xlsx.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js'), X = require('xlsx');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const mk = (f, aoa) => { const wb = X.utils.book_new(); X.utils.book_append_sheet(wb, X.utils.aoa_to_sheet(aoa), 'S'); X.writeFile(wb, f); };
  const rows = [['Họ và tên', 'Ngày sinh', 'Điện thoại mẹ']]; for (let i = 1; i <= 20; i++) rows.push(['Học Sinh ' + i, '01/02/2015', '0901234567']);
  rows.push(['Nguyễn Văn A', '', ''], ['Lỗi Ngày', '31/02/2015', ''], ['Lỗi Điện Thoại', '', 'abc']);
  mk('/tmp/x1.xlsx', rows); mk('/tmp/x2.xlsx', [['Cột khác'], ['x']]);
  await page.click('[data-nav="lop"]'); await w(1200); await page.click('[data-gl-subtab="student"]'); await w(500);
  const M = 'div.sf-modal__box:has(#hxTitle)';
  await page.click('[data-xlsx]'); await w(400);
  ok(await page.locator('.sf-modal.is-open > ' + M + '.sf-modal--lg').count() === 1, 'hộp .sf-modal cỡ lớn đã mở');
  ok(await page.locator(M + ' [data-empty]').isVisible() && await page.locator(M + ' [data-ok]').isDisabled(), 'chưa chọn file: có dòng gợi ý, nút Lưu tắt');
  const d = page.waitForEvent('download'); await page.click(M + ' [data-t]'); ok((await d).suggestedFilename() === 'mau-hoc-vien.xlsx', 'Tải file mẫu');
  await page.setInputFiles(M + ' input[type=file]', '/tmp/x2.xlsx'); await w(500);
  ok((await page.locator(M + ' .sf-field__error[role=alert]').textContent()).includes('Không thấy cột'), 'file sai cột → lỗi hiện trong hộp');
  await page.setInputFiles(M + ' input[type=file]', '/tmp/x1.xlsx'); await w(700);
  ok(/Hợp lệ 21 · Lỗi 2 .* Trùng 1/.test(await page.textContent(M + ' [data-out]')), 'tóm tắt: Hợp lệ 21 · Lỗi 2 · Trùng 1');
  ok(await page.locator(M + ' table.sf-table--sticky tbody tr').count() === 23 && await page.locator(M + ' thead th').count() === 3, 'bảng xem trước 23 dòng, 3 cột có đầu cột');
  ok(await page.locator(M + ' .sf-badge--success').count() === 20 && await page.locator(M + ' .sf-badge--warning').count() === 1 && await page.locator(M + ' tbody .sf-field__error').count() === 2, 'huy hiệu OK ×20, Trùng ×1, lỗi ×2');
  const sc = await page.evaluate(() => { const wr = document.querySelector('#hxTitle').closest('.sf-modal__box').querySelector('.sf-table-wrap'); wr.scrollTop = 200; return { st: wr.scrollTop, th: document.querySelector('.sf-modal__box thead th').getBoundingClientRect().top - wr.getBoundingClientRect().top }; });
  ok(sc.st > 0 && Math.abs(sc.th) <= 2, 'cuộn bảng: đầu cột vẫn dính (' + sc.st + ')');
  ok((await page.locator(M + ' [data-ok]').textContent()) === 'Lưu 20 học viên', 'nút Lưu: 20 học viên (bỏ lỗi, bỏ trùng)');
  await page.evaluate(() => document.querySelector('.sf-modal__box [data-dup]').click()); await w(150);
  ok((await page.locator(M + ' [data-ok]').textContent()) === 'Lưu 21 học viên', 'tick \"Vẫn lưu cả dòng trùng\" → 21');
  await page.evaluate(() => document.querySelector('.sf-modal__box [data-dup]').click()); await w(150);
  await page.click(M + ' [data-ok]'); await w(600);
  ok(/Đã lưu 20 học viên/.test(await page.textContent(M + ' [data-out]')) && await page.locator(M + ' .sf-badge--success').count() === 1, 'lưu thật: báo Đã lưu 20 học viên');
  ok((await page.evaluate(() => SFIDES.db.table('giao_ly_hoc_vien').filter(x => /^Học Sinh/.test(x.full_name)).length)) === 20, 'dữ liệu có 20 học viên mới');
  await page.keyboard.press('Escape'); await w(300);
  ok(!(await page.locator(M).count()) && await page.evaluate(() => document.activeElement.hasAttribute('data-xlsx')), 'Esc đóng hộp, focus về nút Nhập Excel');
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await page.click('[data-xlsx]'); await w(400); await page.setInputFiles(M + ' input[type=file]', '/tmp/x1.xlsx'); await w(700);
  const txt = await page.evaluate(() => { const b = document.querySelector('#hxTitle').closest('.sf-modal__box'); b.querySelectorAll('[data-no-i18n]').forEach(e => e.remove()); return b.innerText; });
  ok(!/[À-ỹ]/.test(txt) && /Valid \d+/.test(txt) && /Row/.test(txt), 'English: không còn chữ Việt trong hộp ' + (txt.match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#hxTitle').closest('.sf-modal__box')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && bg[1] < 90, 'chế độ tối: nền hộp tối ' + bg);
  await page.setViewportSize({ width: 600, height: 700 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('.sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '600px: không tràn ngang');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
