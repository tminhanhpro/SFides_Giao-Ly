#!/usr/bin/env node
/* 7.8c1 — Kiểm tra máy: bài 3 In giấy A4: cấu trúc (nút chung), bấm In thử dọc / ngang mở bản xem trước đúng khổ + thanh info, thiếu hàm in / hàm in lỗi / thiếu QR → thanh báo,
 * chọn Đạt sau khi in, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-may-test-in-giay.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), R = '#sfDevTest';
  const txt = async s => ((await page.locator(s).count()) ? (await page.locator(s).first().textContent()).replace(/\s+/g, ' ').trim() : '');
  const open = async () => { await ev(() => SfidesDeviceTest.open()); await w(250); };
  const closePv = () => ev(() => { if (window.closePrintView) window.closePrintView(); });
  const en = async () => ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfDevTest *').forEach(e => { if (e.closest('[data-no-i18n]') || !e.getClientRects().length) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  await open();
  /* ---- cấu trúc ---- */
  ok(await q(R + ' [data-body=print] .dev__acts [data-print="0"].sf-btn--primary') === 1 && await q(R + ' [data-body=print] .dev__acts [data-print="1"].sf-btn--secondary') === 1 && await q(R + ' [data-body=print] [class*="parish"]') === 0, 'bài 3: In thử dọc (chính) · ngang (phụ) dùng nút chung, không còn lớp cũ');
  ok(await txt(R + ' [data-note=print]') === '' && await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-note=print]')).display === 'none'), 'chưa bấm: ô ghi chú trống và ẩn');
  /* ---- in dọc ---- */
  await page.click(R + ' [data-print="0"]'); await w(300);
  ok(await q('#gxPrintView') === 1 && await q('#gxPrintView #sfPrintQr') === 1 && await q('#gxPrintPageSize') === 0, 'In thử dọc: mở bản xem trước, có chỗ mã QR, không ép khổ ngang');
  ok(await q(R + ' [data-note=print] .sf-alert--info') === 1 && await q(R + ' [data-note=print] .sf-alert') === 1 && /Đã mở bản xem trước\. Bấm "In ngay"/.test(await txt(R + ' [data-note=print]')), 'thanh info: Đã mở bản xem trước… (một thanh, không báo thiếu QR)');
  await closePv();
  /* ---- in ngang ---- */
  await page.click(R + ' [data-print="1"]'); await w(300);
  ok(await q('#gxPrintView') === 1 && /A4 landscape/.test(await ev(() => (document.getElementById('gxPrintPageSize') || {}).textContent || '')) && /A4 NGANG/.test(await txt('#gxPrintView')), 'In thử ngang: tiêu đề A4 NGANG, khổ A4 landscape');
  await closePv();
  /* ---- chọn Đạt sau khi in ---- */
  await page.click(R + ' [data-mark="print:ok"]'); await w(100);
  ok(await q(R + ' [data-badge=print].sf-badge--success') === 1 && await q(R + ' [data-sec=print].dev__card--ok') === 1, 'chọn Đạt: huy hiệu xanh, vạch trái xanh');
  /* ---- thiếu hàm in ---- */
  await ev(() => { window.__op = window.openPrintView; window.openPrintView = undefined; });
  await page.click(R + ' [data-print="0"]'); await w(150);
  ok(await q(R + ' [data-note=print] .sf-alert--error') === 1 && /Thiếu hàm in \(openPrintView\)\./.test(await txt(R + ' [data-note=print]')), 'thiếu openPrintView: thanh báo đỏ');
  /* ---- hàm in lỗi ---- */
  await ev(() => { window.openPrintView = () => { throw new Error('lỗi giả'); }; });
  await page.click(R + ' [data-print="0"]'); await w(150);
  ok(await q(R + ' [data-note=print] .sf-alert--error') === 1 && /Không mở được bản xem trước: lỗi giả/.test(await txt(R + ' [data-note=print]')) && await q(R) === 1 && !errors.length, 'openPrintView ném lỗi: thanh báo đỏ kèm lý do, hộp vẫn mở, không lỗi trang' + (errors.length ? ' ' + JSON.stringify(errors) : ''));
  await ev(() => { window.openPrintView = window.__op; });
  /* ---- thiếu thư viện QR ---- */
  await ev(() => { window.__qr = window.QRCode; window.QRCode = function () { throw new Error('x'); }; });
  await page.click(R + ' [data-print="0"]'); await w(300);
  ok(await q(R + ' [data-note=print] .sf-alert--info') === 1 && await q(R + ' [data-note=print] .sf-alert--warning') === 1 && /Thiếu thư viện tạo QR\./.test(await txt(R + ' [data-note=print] .sf-alert--warning')), 'QRCode lỗi: thanh info + thanh cảnh báo vàng "Thiếu thư viện tạo QR."');
  ok(await ev(() => { const a = document.querySelectorAll('#sfDevTest [data-note=print] .sf-alert'); return parseFloat(getComputedStyle(a[1]).marginTop) > 0; }), 'hai thanh báo liền nhau có khoảng cách');
  await ev(() => { window.QRCode = window.__qr; }); await closePv();
  /* ---- 480 px, tối ---- */
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfDevTest .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: hai nút In thử xuống dòng, không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-note=print] .sf-alert--info')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await open();
  await page.click(R + ' [data-print="0"]'); await w(300); await closePv();
  ok(await q(R + ' [data-note=print] .sf-alert--info') === 1 && sang !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-note=print] .sf-alert--info')).backgroundColor), 'tối: thanh báo vẫn hiện, màu đổi theo chế độ');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* ---- English ---- */
  await page.click('[data-shell-lang]'); await w(700); await open();
  await page.click(R + ' [data-print="1"]'); await w(300); await closePv();
  let r = await en();
  ok(!r.length && /The preview is open\. Click "Print now"/.test(await txt(R + ' [data-note=print]')) && /Print A4 portrait test/.test(await txt(R + ' [data-body=print]')), 'English: nút và thanh info không còn chữ Việt' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.openPrintView = () => { throw new Error('boom'); }; }); await page.click(R + ' [data-print="0"]'); await w(200);
  r = await en();
  ok(!r.length && /Could not open the print preview: boom/.test(await txt(R + ' [data-note=print]')), 'English: lỗi mở bản xem trước' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.openPrintView = undefined; }); await page.click(R + ' [data-print="0"]'); await w(200);
  ok(/The print function \(openPrintView\) is missing\./.test(await txt(R + ' [data-note=print]')), 'English: thiếu hàm in');
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
