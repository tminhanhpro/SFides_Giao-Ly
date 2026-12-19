#!/usr/bin/env node
/* 7.7b2 — Đồng bộ › bản xem trước: thẻ nhóm + huy hiệu, xung đột (bảng, radio, mặc định), cảnh báo, nút dính đáy, khóa khi áp dụng + báo lỗi, Hủy, gói không có gì, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dong-bo-xem-truoc.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfSync', NAV = '[data-nav="dongbo"]', RV = M + ' .sync__rv';
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); }; });
  const mo = async (P) => { await ev(p => { const host = document.querySelector('#sfSync [data-more]'); window.__r = null; SfidesSyncUI.review(host, Object.assign({ add: [], update: [], del: [], conflicts: [], blocked: [], bad: [], unknownTable: 0, files: [], tomb: [], total: 0, createdAt: '2026-12-19T08:30:00Z', secretDiffers: false }, p), { title: 'Từ tệp sfides-abc.sfides', skipLabel: 'Bỏ qua gói này' }).then(v => { window.__r = v; }); }, P); await w(200); };
  await page.click(NAV); await w(400);
  const day = { add: [{ table: 'giao_ly_lop', label: 'Sáng' }, { table: 'giao_ly_lop', label: 'Lớp B' }, { table: 'giao_ly_hoc_vien', label: 'An' }], update: [{ table: 'giao_ly_bai_hoc', label: 'Bài 1' }], del: [{ table: 'profiles', label: 'cu' }],
    conflicts: [{ k: 'giao_ly_hoc_vien|x1', table: 'giao_ly_hoc_vien', label: 'Cao', def: 'remote', localEntry: { t: '2026-12-18T10:00:00Z' }, remote: { t: '2026-12-19T09:00:00Z' }, changes: Array.from({ length: 8 }, (_, i) => ({ col: 'cot' + i, local: i ? 'a' + i : '', remote: 'b' + i })) },
      { k: 'giao_ly_hoc_vien|x2', table: 'giao_ly_hoc_vien', label: 'Tối', def: 'local', noRemote: true, localEntry: { t: '2026-12-18T10:00:00Z' }, remote: { t: '2026-12-19T09:00:00Z' }, changes: [{ col: 'ho_ten', local: 'Tối', remote: 'Sáng' }] }],
    blocked: [{ table: 'profiles', label: 'trung' }], bad: [1, 2], files: [1, 2, 3], secretDiffers: true, total: 6 };
  await mo(day);
  ok(await q(RV + ' .sync__card') === 6 && await q(RV + ' .sf-badge--success') === 1 && await q(RV + ' .sf-badge--info') === 1 && await q(RV + ' .sf-badge--warning') === 1, 'thẻ nhóm: thêm / cập nhật / xóa / tệp / xung đột / bỏ qua + huy hiệu đúng màu');
  ok(/^3$/.test((await page.textContent(RV + ' .sf-badge--success')).trim()) && await q(RV + ' .sf-badge--danger') >= 3, 'huy hiệu ghi đúng số lượng; xóa và bỏ qua màu danger');
  ok(await q(RV + ' .sync__cf') === 2 && await q(RV + ' .sync__cf table.sf-table thead th') === 6 && await q(RV + ' .sync__cf:first-child tbody tr') === 6 && /…và 2 cột khác/.test(await page.textContent(RV)), 'xung đột: bảng 3 cột, tối đa 6 dòng, báo "…và 2 cột khác"');
  ok(await ev(() => document.querySelector('#sfSync input[name=cf0]:checked').value === 'remote' && document.querySelector('#sfSync input[name=cf1]:checked').value === 'local') && await q(RV + ' input[name=cf1]') === 1, 'mặc định đúng (bản sửa sau cùng); noRemote chỉ còn lựa chọn giữ bản máy này');
  ok(await q(RV + ' .sf-alert--error[role=alert]') === 1 && await q(RV + ' .sf-alert--warning[role=note]') === 1, 'cảnh báo bản ghi không hợp lệ (error) và mã QR khác máy (warning)');
  ok(await q(RV + ' [data-go].sf-btn--primary') === 1 && /Bỏ qua gói này/.test(await page.textContent(RV + ' [data-cancel].sf-btn--secondary')), 'nút Áp dụng / nhãn Bỏ qua gói này dùng nút chung');
  await ev(() => document.querySelector('#sfSync .sf-modal__body').scrollTo(0, 0));
  ok(await ev(() => { const a = document.querySelector('#sfSync .sync__rvact').getBoundingClientRect(), b = document.querySelector('#sfSync .sf-modal__body').getBoundingClientRect(); return a.bottom <= b.bottom + 1; }), 'hàng nút dính đáy thân hộp, luôn thấy khi chưa cuộn');
  /* áp dụng: lỗi sao lưu → báo, nút bật lại (không đụng dữ liệu thật) */
  await ev(() => { window.__ob = SFIDES.backup; SFIDES.backup = function () { throw new Error('đầy ổ đĩa'); }; });
  await page.click(RV + ' [data-go]'); await w(500);
  ok((await ev(() => window.__t)).includes('Không nhập được: Không sao lưu được trước khi nhập: đầy ổ đĩa') && await ev(() => !document.querySelector('#sfSync [data-go]').disabled && !document.querySelector('#sfSync [data-cancel]').disabled && !document.querySelector('#sfSync .sync__rv').hasAttribute('aria-busy')), 'áp dụng lỗi: có thông báo, hai nút bật lại, hết aria-busy');
  /* áp dụng thành công (giả lập, chậm 700 ms): khóa nút, bấm đôi chỉ chạy 1 lần */
  await ev(() => { SFIDES.backup = function () {}; window.__oa = SfidesSync.apply; window.__of = SFIDES.db.flush; SFIDES.db.flush = function () {}; window.__n = 0;
    SfidesSync.apply = function () { window.__n++; return new Promise(r => setTimeout(() => r({ add: 0, update: 0, conflictRemote: 0, del: 0, conflictLocal: 0, files: 0 }), 700)); }; });
  await ev(() => { const b = document.querySelector('#sfSync [data-go]'); b.click(); b.click(); });
  ok(await ev(() => document.querySelector('#sfSync .sync__rv').getAttribute('aria-busy') === 'true' && document.querySelector('#sfSync [data-go]').disabled && document.querySelector('#sfSync [data-cancel]').disabled), 'đang áp dụng: aria-busy, khóa Áp dụng và Hủy');
  await w(1000);
  ok(await ev(() => window.__n === 1 && window.__r && window.__r.applied === true) && await q(RV) === 0, 'bấm đôi chỉ áp dụng 1 lần; xong trả applied=true và gỡ bản xem trước');
  await ev(() => { SfidesSync.apply = window.__oa; SFIDES.backup = window.__ob; SFIDES.db.flush = window.__of; });
  /* Hủy */
  await mo({ add: [{ table: 'giao_ly_lop', label: 'X' }], total: 1 }); await page.click(RV + ' [data-cancel]'); await w(150);
  ok(await ev(() => window.__r && window.__r.applied === false) && await q(RV) === 0 && await q(M) === 1, 'Hủy: trả applied=false, gỡ bản xem trước, hộp còn mở');
  /* không có gì */
  await mo({}); 
  ok(await q(RV + ' .sf-alert--info') === 1 && await ev(() => document.querySelector('#sfSync [data-go]').disabled), 'gói không có gì mới: cảnh báo info, nút Áp dụng khóa');
  await page.click(RV + ' [data-cancel]'); await w(100);
  /* kích thước */
  await mo(day);
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfSync').getBoundingClientRect(), f = document.querySelector('#sfSync .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), '900×420: hộp vừa màn hình, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfSync .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfSync .sf-badge--success')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click(NAV); await w(300); await mo(day);
  ok(sang !== await ev(() => getComputedStyle(document.querySelector('#sfSync .sf-badge--success')).backgroundColor), 'tối: màu huy hiệu đổi');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await page.click(NAV); await w(400); await mo(day); await w(400);
  const en = await ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfSync .sync__rv *').forEach(e => { if (e.closest('[data-no-i18n]')) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  ok(!en.length && /Sáng/.test(await page.textContent(RV)), 'English: không còn chữ Việt; tên dữ liệu "Sáng" không bị dịch' + (en.length ? ' ' + JSON.stringify(en) : ''));
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
