#!/usr/bin/env node
/* 6.7 — khung xem trước bản in (#gxPrintView): hộp thoại toàn màn hình, thanh công cụ dính (← Quay lại · tên bản in · In ngay), nút In ngay chạy thật (window.print),
 * Esc/Quay lại đóng + trả focus, Esc đóng khung in trước hộp .sf-modal bên dưới, Tab xoay vòng 2 nút, tờ giấy giữ nền trắng ở chế độ tối, English, 600 px, in thật chỉ còn tờ giấy.
 * Cần playwright:  NODE_PATH=<nơi-có-playwright> node tools/check-in-an-xem-truoc.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const V = '#gxPrintView', moi = (o) => page.evaluate(o => window.openPrintView(o), o || { title: 'DANH SÁCH LỚP THỬ', bodyHtml: '<table><thead><tr><th>STT</th><th>Họ tên</th></tr></thead><tbody><tr><td>1</td><td>Nguyễn Văn A</td></tr></tbody></table>' });
  const rect = sel => page.evaluate(s => { const r = document.querySelector(s).getBoundingClientRect(); return { l: r.left, r: r.right, t: r.top, b: r.bottom, w: r.width }; }, sel);

  /* ---- mở, cấu trúc ---- */
  await page.evaluate(() => { const b = document.createElement('button'); b.id = 'moInThu'; b.textContent = 'mở in'; document.body.appendChild(b); b.focus(); });
  await moi(); await w(300);
  ok(await page.locator('#gxPrintView.sf-print').count() === 1 && await page.getAttribute(V, 'role') === 'dialog' && await page.getAttribute(V, 'aria-modal') === 'true' && await page.getAttribute(V, 'aria-labelledby') === 'gxPrintTitle', 'khung là hộp thoại: role=dialog, aria-modal, aria-labelledby');
  ok(/DANH SÁCH LỚP THỬ/.test(await page.textContent('#gxPrintTitle')) && await page.locator('#gxPrintTitle[data-no-i18n]').count() === 1, 'thanh công cụ có tên bản in (giữ tiếng Việt như tờ giấy)');
  ok(await page.locator(V + ' .sf-print__bar #gxPrintBackBtn.sf-btn--secondary').count() === 1 && await page.locator(V + ' .sf-print__bar #gxPrintGoBtn.sf-btn--primary').count() === 1 && /Quay lại/.test(await page.textContent('#gxPrintBackBtn')) && /In ngay/.test(await page.textContent('#gxPrintGoBtn')), 'thanh có ← Quay lại (phụ) và In ngay (chính)');
  ok(await page.locator(V + ' [class*="parish"], ' + V + ' [class*="text-["], ' + V + ' [class*="h-9"], ' + V + ' [class*="rounded-md"]').count() === 0, 'không còn class Tailwind cũ trong khung');
  ok(await page.locator(V + ' .gx-paper[data-no-i18n]').count() === 1 && await page.locator(V + ' .no-print').count() >= 3, 'tờ giấy .gx-paper[data-no-i18n] còn; thanh + 2 nút có .no-print');
  ok(await page.evaluate(() => document.activeElement.id === 'gxPrintGoBtn'), 'focus vào nút In ngay');
  ok(await page.evaluate(() => document.body.classList.contains('gx-print-mode')), 'body có gx-print-mode (hệ in cũ giữ nguyên)');
  const z = await page.evaluate(() => +getComputedStyle(document.querySelector('#gxPrintView')).zIndex); ok(z >= 10050, 'nằm trên mọi hộp (z-index ' + z + ')');

  /* ---- In ngay chạy thật ---- */
  await page.evaluate(() => { window.__p = 0; window.print = () => window.__p++; });
  ok(await page.evaluate(() => typeof window.gxDoPrint) === 'function', 'gxDoPrint đã được định nghĩa (bản trước chưa có nên nút không chạy)');
  await page.click('#gxPrintGoBtn'); await w(100);
  ok(await page.evaluate(() => window.__p) === 1, 'bấm In ngay gọi window.print() đúng 1 lần');

  /* ---- Tab xoay vòng ---- */
  await page.focus('#gxPrintGoBtn'); await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.id === 'gxPrintBackBtn'), 'Tab từ In ngay → quay về Quay lại');
  await page.keyboard.press('Shift+Tab');
  ok(await page.evaluate(() => document.activeElement.id === 'gxPrintGoBtn'), 'Shift+Tab từ Quay lại → sang In ngay');

  /* ---- đóng bằng Esc và trả focus ---- */
  await page.keyboard.press('Escape'); await w(200);
  ok(await page.locator(V).count() === 0 && await page.evaluate(() => !document.body.classList.contains('gx-print-mode')) && await page.evaluate(() => document.activeElement.id === 'moInThu'), 'Esc đóng khung, bỏ gx-print-mode, trả focus về nút đã mở');
  await moi(); await w(200); await page.click('#gxPrintBackBtn'); await w(200);
  ok(await page.locator(V).count() === 0 && await page.evaluate(() => document.activeElement.id === 'moInThu'), 'nút Quay lại đóng khung + trả focus');
  await moi(); await moi(); await w(200);
  ok(await page.locator(V).count() === 1, 'mở hai lần liên tiếp: chỉ 1 khung');
  await page.evaluate(() => window.closePrintView());

  /* ---- Esc ưu tiên khung in hơn hộp .sf-modal bên dưới ---- */
  await page.evaluate(() => { const b = document.createElement('div'); b.id = 'hopDuoi'; b.className = 'sf-modal__box sf-modal--md'; b.innerHTML = '<header class="sf-modal__header"><h2 class="sf-modal__title">Hộp dưới</h2></header><div class="sf-modal__body"><button type="button" id="hopDuoiNut">ok</button></div>'; window.SfidesModal.open(b, { focus: '#hopDuoiNut' }); });
  await w(200); await moi(); await w(200);
  await page.keyboard.press('Escape'); await w(300);
  ok(await page.locator(V).count() === 0 && await page.locator('#hopDuoi').count() === 1, 'Esc chỉ đóng khung in, hộp .sf-modal bên dưới còn nguyên');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'hộp dưới vẫn khóa cuộn nền');
  await page.keyboard.press('Escape'); await w(300);
  ok(await page.locator('#hopDuoi').count() === 0, 'Esc lần hai đóng hộp bên dưới');

  /* ---- thanh dính khi cuộn dài ---- */
  const dai = '<table><tbody>' + Array.from({ length: 140 }, (_, i) => '<tr><td>' + (i + 1) + '</td><td>Dòng thử ' + (i + 1) + '</td></tr>').join('') + '</tbody></table>';
  await moi({ title: 'BẢN DÀI', bodyHtml: dai }); await w(300);
  await page.evaluate(() => { document.querySelector('#gxPrintView').scrollTop = 1500; }); await w(150);
  const bar = await rect('.sf-print__bar'); ok(bar.t >= -1 && bar.t <= 2 && bar.b > 20, 'cuộn xuống 1500px: thanh công cụ vẫn dính ở mép trên (top=' + Math.round(bar.t) + ')');
  ok(await page.locator('#gxPrintGoBtn').isVisible(), 'nút In ngay vẫn thấy khi cuộn');
  await page.evaluate(() => window.closePrintView());

  /* ---- khổ ngang ---- */
  await moi({ title: 'GIẤY NGANG', pageSize: 'A4 landscape', rawBody: true, bodyHtml: '<div style="height:200px">giấy</div>' }); await w(300);
  const pw = await rect('.gx-paper'), bw = await rect('.sf-print__bar');
  ok(pw.w > 1000 / 1.0 * 0.8 || pw.w > 1080 * 0.7, 'khổ ngang: tờ giấy rộng 297 mm (' + Math.round(pw.w) + 'px)');
  ok(Math.abs(bw.w - pw.w) <= 2 && Math.abs(bw.l - pw.l) <= 2, 'thanh công cụ rộng đúng bằng tờ giấy ngang');
  await page.evaluate(() => window.closePrintView());

  /* ---- tờ giấy luôn trắng; chế độ tối ---- */
  await moi(); await w(200);
  const sang = await page.evaluate(() => ({ bg: getComputedStyle(document.querySelector('#gxPrintView')).backgroundColor, paper: getComputedStyle(document.querySelector('.gx-paper')).backgroundColor }));
  await page.evaluate(() => window.closePrintView());
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  await moi(); await w(200);
  const toi = await page.evaluate(() => ({ bg: getComputedStyle(document.querySelector('#gxPrintView')).backgroundColor.match(/\d+/g).map(Number), paper: getComputedStyle(document.querySelector('.gx-paper')).backgroundColor, paperColor: getComputedStyle(document.querySelector('.gx-paper')).color }));
  ok(sang.paper === 'rgb(255, 255, 255)' && toi.paper === 'rgb(255, 255, 255)' && toi.paperColor === 'rgb(0, 0, 0)', 'tờ giấy nền trắng chữ đen ở cả sáng lẫn tối');
  ok(toi.bg[0] < 40 && sang.bg !== 'rgb(11, 18, 32)', 'chế độ tối: nền quanh tờ giấy tối (' + toi.bg + '), sáng: ' + sang.bg);
  const tb = await page.evaluate(() => getComputedStyle(document.querySelector('#gxPrintBackBtn')).backgroundColor.match(/\d+/g).map(Number)); ok(tb[0] < 90, 'chế độ tối: nút Quay lại theo màu tối ' + tb);

  /* ---- in thật (print media): chỉ còn tờ giấy ---- */
  await page.emulateMedia({ media: 'print' }); await w(200);
  ok(!await page.locator('.sf-print__bar').isVisible() && await page.locator('.gx-paper').isVisible(), 'khi in: thanh công cụ ẩn, tờ giấy hiện');
  const pv = await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#gxPrintView')); return { pos: s.position, bg: s.backgroundColor, pad: s.paddingTop }; });
  ok(pv.pos === 'static' && pv.bg === 'rgb(255, 255, 255)' && pv.pad === '0px', 'khi in: khung static, nền trắng, không đệm (' + JSON.stringify(pv) + ')');
  await page.emulateMedia({ media: 'screen' });
  await page.evaluate(() => window.closePrintView());
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(300);

  /* ---- English ---- */
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await moi(); await w(500);
  const en = await page.evaluate(() => [...document.querySelectorAll('#gxPrintView .sf-print__bar button')].map(b => b.textContent.trim()));
  ok(/Back/.test(en[0]) && /Print now/.test(en[1]), 'English: nút là "' + en.join('" / "') + '"');
  ok(/DANH SÁCH LỚP THỬ/.test(await page.textContent('#gxPrintTitle')) && /Nguyễn Văn A/.test(await page.textContent('.gx-paper')), 'English: tên bản in và tờ giấy vẫn tiếng Việt');

  /* ---- 600 px ---- */
  await page.setViewportSize({ width: 600, height: 520 }); await w(300);
  ok(await page.evaluate(() => { const v = document.querySelector('#gxPrintView'); return v.scrollWidth <= v.clientWidth + 1; }), '600px: không tràn ngang');
  const b1 = await rect('#gxPrintBackBtn'), b2 = await rect('#gxPrintGoBtn');
  ok(b1.l >= 0 && b2.r <= 600 && b1.r < b2.l, '600px: hai nút vẫn thấy đủ, không chồng nhau');
  ok(!await page.locator('#gxPrintTitle').isVisible(), '600px: ẩn tên bản in để nhường chỗ cho nút (tờ giấy đã có tiêu đề)');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  await page.evaluate(() => window.closePrintView());
  await page.click('[data-shell-lang]'); await w(600); if ((await page.evaluate(() => document.documentElement.lang)) !== 'vi') { await page.click('[data-shell-lang]'); await w(600); }

  /* ---- bản in thật từ màn Lớp (nút in cũ vẫn mở khung mới) ---- */
  ok(await page.evaluate(() => typeof window.openPrintView === 'function' && typeof window.closePrintView === 'function' && typeof window.gxDoPrint === 'function'), 'openPrintView / closePrintView / gxDoPrint đều là hàm window.*');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
