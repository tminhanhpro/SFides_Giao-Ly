#!/usr/bin/env node
/* 7.8a — Kiểm tra máy: khung hộp #sfDevTest: role/aria, tiêu điểm, khóa cuộn, 5 thẻ bài + huy hiệu, đánh dấu Đạt/Lỗi/Bỏ qua (nhớ sau khi mở lại), Xóa kết quả, Sao chép báo cáo,
 * Esc/✕/Đóng + trả tiêu điểm, đóng thì tắt camera, không nhân đôi, Tab không ra khỏi hộp, mở bản xem trước in nằm trên hộp, 900×420, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-may-test-khung.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), R = '#sfDevTest';
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); }; window.__copied = null; });
  await page.focus('[data-nav="dongbo"]');
  await ev(() => { document.activeElement.setAttribute('data-quay-lai', '1'); SfidesDeviceTest.open(); }); await w(300);
  ok(await q('.sf-modal.is-open ' + R + '.sf-modal__box.sf-modal--lg') === 1 && await ev(() => { const b = document.getElementById('sfDevTest'); return b.getAttribute('role') === 'dialog' && b.getAttribute('aria-modal') === 'true' && document.getElementById(b.getAttribute('aria-labelledby')).textContent.trim() === 'Kiểm tra máy'; }), 'hộp: .sf-modal__box --lg trong .sf-modal, role dialog, aria-modal, tiêu đề');
  ok(await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.classList.contains('sf-modal__body')), 'khóa cuộn nền; tiêu điểm vào thân hộp');
  ok(await q(R + ' .sf-card[data-sec]') === 5 && await q(R + ' .sf-badge--neutral[data-badge]') === 5 && await q(R + ' .sf-card__footer [data-mark]') === 15 && await q(R + ' [data-note][role=status]') === 5, '5 thẻ bài, 5 huy hiệu "Chưa thử", 15 nút kết quả, 5 ghi chú role=status');
  ok(await ev(() => { const f = document.querySelector('#sfDevTest .sf-modal__footer').getBoundingClientRect(), b = document.getElementById('sfDevTest').getBoundingClientRect(); return Math.abs(f.bottom - b.bottom) < 2; }) && await q(R + ' footer [data-copy].sf-btn--primary') === 1 && await q(R + ' footer [data-reset]') === 1 && await q(R + ' [data-close]') === 2, 'chân hộp cố định: Sao chép báo cáo (chính) · Xóa kết quả · Đóng');
  /* đánh dấu */
  await page.click(R + ' [data-mark="camera:ok"]'); await page.click(R + ' [data-mark="drive:fail"]'); await page.click(R + ' [data-mark="print:skip"]');
  ok(await q(R + ' [data-badge=camera].sf-badge--success') === 1 && await q(R + ' [data-badge=drive].sf-badge--danger') === 1 && await q(R + ' [data-badge=print].sf-badge--warning') === 1 && await q(R + ' .dev__card--ok') === 1 && await q(R + ' .dev__card--fail') === 1 && await q(R + ' .dev__card--skip') === 1, 'Đạt / Lỗi / Bỏ qua: huy hiệu xanh · đỏ · vàng, thẻ có vạch màu');
  ok(await ev(() => { const c = (k) => getComputedStyle(document.querySelector('#sfDevTest [data-sec=' + k + ']')).borderLeftColor; return c('camera') !== c('drive') && c('drive') !== c('print') && c('camera') !== c('pdf'); }), 'vạch trái ba màu khác nhau, khác thẻ chưa thử');
  ok(/Đạt/.test(await page.textContent(R + ' [data-badge=camera]')) && /Lỗi/.test(await page.textContent(R + ' [data-badge=drive]')), 'chữ trên huy hiệu đúng');
  await ev(() => SfidesDeviceTest.open()); await w(200);
  ok(await q('.sf-modal') === 1 && await q(R) === 1 && await q(R + ' [data-badge=camera].sf-badge--success') === 1 && await q(R + ' [data-badge=drive].sf-badge--danger') === 1, 'mở lại không nhân đôi hộp; kết quả đã đánh dấu vẫn còn');
  /* báo cáo */
  await ev(() => { Object.defineProperty(navigator, 'clipboard', { value: { writeText: t => { window.__copied = t; return Promise.resolve(); } }, configurable: true }); });
  await page.click(R + ' [data-copy]'); await w(200);
  ok(/Camera thật[^\n]*: Đạt/.test(await ev(() => window.__copied || '')) && (await ev(() => window.__t)).some(t => /Đã sao chép báo cáo/.test(t)), 'Sao chép báo cáo: có nội dung theo kết quả + thông báo');
  await page.click(R + ' [data-reset]'); await w(100);
  ok(await q(R + ' .sf-badge--neutral[data-badge]') === 5 && await q(R + ' .dev__card--ok, ' + R + ' .dev__card--fail, ' + R + ' .dev__card--skip') === 0, 'Xóa kết quả: về "Chưa thử", hết vạch màu');
  /* camera: đóng thì tắt */
  await ev(() => { window.__stop = 0; const md = { enumerateDevices: async () => [], getUserMedia: async () => { const c = document.createElement('canvas'); c.width = 64; c.height = 48; const st = c.captureStream(); st.getTracks().forEach(t => { const o = t.stop.bind(t); t.stop = function () { window.__stop++; return o(); }; }); return st; } };
    Object.defineProperty(navigator, 'mediaDevices', { value: md, configurable: true }); });
  await page.click(R + ' [data-cam-go]'); await w(500);
  ok(await ev(() => !document.querySelector('#sfDevTest [data-cam-video]').classList.contains('hidden')), 'bật camera giả lập: khung video hiện');
  await page.keyboard.press('Escape'); await w(300);
  ok(await ev(() => window.__stop) >= 1 && await q(R) === 0 && await q('.sf-modal') === 0 && !await ev(() => document.documentElement.classList.contains('sf-modal-open')) && await ev(() => document.activeElement.hasAttribute('data-quay-lai')), 'Esc: tắt camera, đóng gọn, mở khóa cuộn, trả tiêu điểm về nút đã mở');
  await ev(() => SfidesDeviceTest.open()); await w(200); await page.click(R + ' header [data-close]'); await w(150);
  ok(await q(R) === 0, '✕ đóng');
  await ev(() => SfidesDeviceTest.open()); await w(200); await page.click(R + ' footer [data-close]'); await w(150);
  ok(await q(R) === 0, 'Đóng (chân hộp) đóng');
  await ev(() => SfidesDeviceTest.open()); await w(200);
  await ev(() => document.querySelector('.sf-modal').dispatchEvent(new MouseEvent('mousedown', { bubbles: true }))); await w(100);
  ok(await q(R) === 1, 'bấm nền mờ: không đóng');
  for (let i = 0; i < 40; i++) await page.keyboard.press('Tab');
  ok(await ev(() => document.getElementById('sfDevTest').contains(document.activeElement)), 'Tab không ra khỏi hộp');
  /* kéo-thả: nút mở bảng thật đóng hộp */
  await page.click(R + ' [data-open-board]'); await w(300);
  ok(await q(R) === 0 && await q('.sf-modal') === 0, 'nút "Mở bảng công việc thật": đóng hộp');
  /* kích thước */
  await ev(() => SfidesDeviceTest.open()); await w(200);
  await page.setViewportSize({ width: 900, height: 420 }); await w(300);
  ok(await ev(() => { const b = document.getElementById('sfDevTest').getBoundingClientRect(), f = document.querySelector('#sfDevTest .sf-modal__footer').getBoundingClientRect(); return b.height <= innerHeight + 1 && f.bottom <= innerHeight + 1; }), '900×420: hộp vừa màn hình, chân hộp luôn thấy');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfDevTest .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1 && document.getElementById('sfDevTest').getBoundingClientRect().width <= innerWidth; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* in: bản xem trước nằm trên hộp */
  await page.click(R + ' [data-print="0"]'); await w(500);
  ok(await ev(() => { const p = document.getElementById('gxPrintView'); if (!p) return false; const e = document.elementFromPoint(innerWidth / 2, innerHeight / 2); return p.contains(e); }), 'bản xem trước in (bài 3) hiện nằm trên hộp Kiểm tra máy');
  await ev(() => { const p = document.getElementById('gxPrintView'); if (p) p.remove(); });
  /* tối */
  await page.click(R + ' [data-mark="camera:ok"]');
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-badge=camera]')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await ev(() => SfidesDeviceTest.open()); await w(300);
  ok(sang !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-badge=camera]')).backgroundColor), 'tối: màu huy hiệu đổi');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* English */
  await page.click('[data-shell-lang]'); await w(700); await ev(() => SfidesDeviceTest.open()); await w(400);
  const en = await ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfDevTest *').forEach(e => { if (e.closest('[data-no-i18n]') || !e.getClientRects().length) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  ok(!en.length, 'English: khung hộp không còn chữ Việt' + (en.length ? ' ' + JSON.stringify(en) : ''));
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
