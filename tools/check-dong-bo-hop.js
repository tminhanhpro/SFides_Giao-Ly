#!/usr/bin/env node
/* 7.7a — Đồng bộ: hộp #sfSync: role/aria, tiêu điểm, khóa cuộn, cảnh báo, nút xuất (toàn bộ / phần đã đổi, bấm đôi chỉ tải 1 gói), Esc/✕/Đóng + trả tiêu điểm,
 * không nhân đôi, nền mờ không đóng, phần Nhập gói còn dùng được, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dong-bo-hop.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfSync', NAV = '[data-nav="dongbo"]';
  let dl = 0; page.on('download', () => { dl++; });
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); }; });
  await page.focus(NAV); await page.click(NAV); await w(400);
  ok(await q('.sf-modal.is-open ' + M + '.sf-modal__box.sf-modal--lg') === 1 && await ev(() => { const b = document.getElementById('sfSync'); return b.getAttribute('role') === 'dialog' && b.getAttribute('aria-modal') === 'true' && document.getElementById(b.getAttribute('aria-labelledby')).textContent.trim() === 'Đồng bộ thủ công'; }), 'hộp: .sf-modal__box --lg trong .sf-modal, role dialog, aria-modal, tiêu đề');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.hasAttribute('data-full')), 'khóa cuộn nền; tiêu điểm vào nút Xuất toàn bộ');
  ok(await q(M + ' .sf-alert--warning[role=note]') === 1 && /\.sfides/.test(await page.textContent(M + ' .sf-alert')), 'cảnh báo gói .sfides dùng .sf-alert--warning');
  ok(await q(M + ' [data-full].sf-btn--primary') === 1 && await q(M + ' [data-part].sf-btn--secondary') === 1 && await q(M + ' [data-x]') === 2 && await q(M + ' [data-more]') === 1, 'nút xuất + ✕ / Đóng + vùng [data-more] còn đủ');
  ok(await q(M + ' [data-imp]') === 1 && await q(M + ' [data-file]') === 1, 'phần Nhập gói còn trong [data-more]');
  ok(await ev(() => { const f = document.querySelector('#sfSync .sf-modal__footer').getBoundingClientRect(), b = document.getElementById('sfSync').getBoundingClientRect(); return Math.abs(f.bottom - b.bottom) < 2; }), 'chân hộp cố định ở đáy');
  /* xuất */
  await page.click(M + ' [data-full]'); await w(800);
  ok(dl === 1 && (await ev(() => window.__t)).some(t => /^Đã tạo gói: \d+ bản ghi/.test(t)) && await ev(() => !document.querySelector('#sfSync [data-full]').disabled && !document.getElementById('sfSync').hasAttribute('aria-busy')), 'Xuất toàn bộ: tải 1 gói, có thông báo, nút bật lại');
  await page.click(M + ' [data-part]'); await w(600);
  ok(dl === 1 && (await ev(() => window.__t)).includes('Không có gì thay đổi từ lần xuất trước.'), 'Xuất phần đã đổi ngay sau đó: không tạo gói, báo không có gì thay đổi');
  await ev(() => { const b = document.querySelector('#sfSync [data-full]'); b.click(); b.click(); b.click(); });
  ok(await ev(() => document.getElementById('sfSync').getAttribute('aria-busy') === 'true' && document.querySelector('#sfSync [data-full]').disabled && document.querySelector('#sfSync [data-part]').disabled), 'đang tạo gói: aria-busy, hai nút xuất bị khóa');
  await w(900);
  ok(dl === 2, 'bấm 3 lần cùng nhịp chỉ tải 1 gói (tổng ' + dl + ')');
  await ev(() => { const o = SfidesSync.build; SfidesSync.build = function () { throw new Error('lỗi giả'); }; window.__ob = o; });
  await page.click(M + ' [data-full]'); await w(400);
  ok((await ev(() => window.__t)).includes('Không xuất được: lỗi giả') && await ev(() => !document.querySelector('#sfSync [data-full]').disabled), 'lỗi khi xuất: có thông báo, nút bật lại');
  await ev(() => { SfidesSync.build = window.__ob; });
  /* đóng */
  await ev(() => document.querySelector('.sf-modal').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))); await w(100);
  ok(await q(M) === 1, 'bấm nền mờ: không đóng');
  await ev(() => window.SfidesSyncUI.open()); await w(100);
  ok(await q(M) === 1 && await q('.sf-modal') === 1, 'mở hai lần không nhân đôi hộp');
  await page.keyboard.press('Escape'); await w(200);
  ok(await q(M) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.matches('[data-nav="dongbo"]')), 'Esc: đóng gọn, mở khóa cuộn, trả tiêu điểm về mục menu');
  await page.click(NAV); await w(300); await page.click(M + ' header [data-x]'); await w(150);
  ok(await q(M) === 0, '✕ đóng');
  await page.click(NAV); await w(300); await page.click(M + ' footer [data-x]'); await w(150);
  ok(await q(M) === 0, 'Đóng (chân hộp) đóng');
  await page.click(NAV); await w(300);
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
  ok(await ev(() => document.getElementById('sfSync').contains(document.activeElement)), 'Tab không ra khỏi hộp');
  /* kích thước */
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfSync').getBoundingClientRect(), f = document.querySelector('#sfSync .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), '900×420: hộp vừa màn hình, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfSync .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && document.getElementById('sfSync').getBoundingClientRect().width <= innerWidth; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* tối */
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfSync .sf-alert')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click(NAV); await w(300);
  const toi = await ev(() => getComputedStyle(document.querySelector('#sfSync .sf-alert')).backgroundColor);
  ok(sang !== toi, 'tối: nền cảnh báo đổi ' + sang + ' → ' + toi);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await page.click(NAV); await w(400);
  const vi = await ev(() => [...document.querySelectorAll('#sfSync h2, #sfSync button, #sfSync .sf-alert, #sfSync [data-more] p')].map(x => x.textContent.trim()).filter(t => /[à-ỹ]/i.test(t)));
  ok(vi.length === 0, 'English: không còn chữ Việt trong hộp ' + JSON.stringify(vi));
  ok(/Manual sync/.test(await page.textContent('#sfSyncTitle')) && /Export everything/.test(await page.textContent(M + ' [data-full]')), 'English: tiêu đề và nút xuất');
  await page.keyboard.press('Escape'); await w(200); await page.click('[data-shell-lang]'); await w(400);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
