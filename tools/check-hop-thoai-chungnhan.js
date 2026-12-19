#!/usr/bin/env node
/* 6.6a — hộp Cấp Giấy Chứng Nhận: .sf-modal (SfidesModal) 2 bước trong 1 hộp — bước chọn cỡ vừa (nhóm Loại + Người nhận/danh sách, lỗi ngay dưới danh sách),
 * bước xem trước cỡ rất lớn (tờ giấy trong khung .sf-cert__preview, cảnh báo đã cấp); chân hộp luôn thấy; In / Lưu PDF chỉ chạy 1 lần dù bấm đôi,
 * ghi đúng nhật ký certificate_logs; Esc/✕/Hủy + trả focus; bấm nền mờ không đóng; đóng giữa chừng không vẽ tiếp; English, tối, 600 px. Cần playwright:
 *   NODE_PATH=<nơi-có-playwright> node tools/check-hop-thoai-chungnhan.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong(); const w = ms => page.waitForTimeout(ms);
  const M = '#gxCertModal', LOGS = () => page.evaluate(() => SFIDES.db.table('certificate_logs').map(x => x.certificate_type_code));
  await page.click('[data-nav="lop"]'); await w(1200); await page.selectOption('#glClassSelect', { label: 'Rước Lễ 1' }); await w(1500);
  await page.click('[data-gl-subtab="student"]'); await w(800);
  /* khung in giả để khỏi mở tờ in thật; ghi lại lần gọi */
  await page.evaluate(() => { window.__pv = []; window.openPrintView = o => window.__pv.push(o); });

  /* ---- mở 1 người ---- */
  const nut = page.locator('[data-gl-cert]').first();
  await nut.focus(); await nut.click(); await w(1500);
  ok(await page.locator('.sf-modal.is-open > ' + M + '.sf-modal__box.sf-modal--md').count() === 1, 'hộp là .sf-modal cỡ vừa ở bước chọn');
  ok(await page.locator(M).getAttribute('role') === 'dialog' && await page.locator(M).getAttribute('aria-modal') === 'true' && /Cấp Giấy Chứng Nhận/.test(await page.locator('#gxCertModalHeading').textContent()), 'role=dialog, aria-modal, tiêu đề');
  ok(await page.evaluate(() => document.documentElement.classList.contains('sf-modal-open')), 'nền khóa cuộn');
  ok(await page.locator(M + ' .sf-modal__header #gxCertCloseBtn[data-x]').count() === 1 && await page.locator(M + ' .sf-modal__footer #gxCertCancelBtn.sf-btn--secondary').count() === 1 && await page.locator(M + ' .sf-modal__footer #gxCertPreviewBtn.sf-btn--primary').count() === 1, 'đầu hộp ✕; chân hộp: Hủy + Xem trước (chính)');
  ok(await page.locator('#gxCertBox.sf-modal__body #gxCertStep1').count() === 1 && await page.locator('#gxCertStep2').isHidden(), 'id cũ còn: gxCertBox > gxCertStep1; gxCertStep2 ẩn');
  ok(await page.locator(M + ' .sf-form-section').count() === 2 && await page.locator(M + ' [data-cert-type]').count() === 3, '2 nhóm (Loại Chứng Nhận, Người nhận) và 3 ô loại');
  ok(await page.locator(M + ' [data-cert-type]:checked').count() === 1 && await page.locator('#gxCertDanhXung.sf-select').count() === 1, 'mặc định tick loại đầu; có ô Danh xưng');
  ok(await page.locator(M + ' .sf-alert--warning').count() === 1, 'chưa ghi nhận bí tích: thanh cảnh báo vàng');
  ok(await page.evaluate(() => [...document.querySelectorAll('#gxCertModal .sf-label')].every(l => l.htmlFor && document.getElementById(l.htmlFor))), 'nhãn gắn đúng ô (for → id)');
  ok(await page.locator(M + ' [class*="parish"], ' + M + ' [class*="bg-black"], ' + M + ' [class*="text-["], ' + M + ' [class*="max-w"]').count() === 0, 'không còn class Tailwind cũ trong hộp');
  ok(await page.evaluate(() => document.activeElement.closest('#gxCertModal') !== null && document.activeElement.hasAttribute('data-cert-type')), 'focus vào ô loại đầu tiên');

  /* ---- nền mờ / Tab ---- */
  await page.mouse.click(5, 5); await w(300);
  ok(await page.locator(M).count() === 1, 'bấm nền mờ KHÔNG đóng hộp');
  for (let i = 0; i < 12; i++) await page.keyboard.press('Tab');
  ok(await page.evaluate(() => document.activeElement.closest('#gxCertModal') !== null), 'Tab xoay vòng trong hộp');

  /* ---- lỗi: bỏ tick loại cuối ---- */
  await page.locator(M + ' [data-cert-type]').first().click(); await w(300);
  ok(await page.locator('#gxCertTypeErr').isVisible() && /ít nhất 1 loại/.test(await page.locator('#gxCertTypeErr').textContent()) && await page.locator(M + ' [data-cert-type]:checked').count() === 1, 'bỏ tick hết: lỗi dưới danh sách, ô vẫn được giữ tick');
  await page.locator(M + ' [data-cert-type]').nth(1).click(); await w(300);
  ok(await page.locator('#gxCertTypeErr').isHidden() && await page.locator(M + ' [data-cert-type]:checked').count() === 2 && await page.evaluate(() => document.activeElement.getAttribute('data-cert-type') === 'ruoc_le'), 'tick thêm loại: lỗi biến mất, vẽ lại mà focus vẫn ở ô vừa tick');
  await page.locator(M + ' [data-cert-type]').first().click(); await w(300);
  ok(await page.locator(M + ' [data-cert-type]:checked').count() === 1 && await page.locator(M + ' .sf-alert--warning').count() === 1, 'còn 1 loại (Rước Lễ → bí tích Thánh Thể chưa ghi): vẫn cảnh báo');
  await page.selectOption('#gxCertDanhXung', 'Chị'); await w(200);

  /* ---- Esc đóng + trả focus ---- */
  await page.keyboard.press('Escape'); await w(400);
  ok(await page.locator(M).count() === 0 && await page.evaluate(() => !document.documentElement.classList.contains('sf-modal-open')) && await page.evaluate(() => document.activeElement.hasAttribute('data-gl-cert')), 'Esc đóng, mở khóa cuộn, trả focus về nút Chứng Nhận');
  await nut.click(); await w(1200); await page.click('#gxCertCancelBtn'); await w(300);
  ok(await page.locator(M).count() === 0, 'nút Hủy đóng hộp');
  await nut.click(); await w(1200); await page.click('#gxCertCloseBtn'); await w(300);
  ok(await page.locator(M).count() === 0, 'nút ✕ đóng hộp');
  await page.evaluate(() => { const b = document.querySelector('[data-gl-cert]'); b.click(); b.click(); }); await w(1800);
  ok(await page.locator(M).count() === 1 && await page.locator('.sf-modal.is-open').count() === 1, 'mở lại khi đang mở: chỉ 1 hộp');

  /* ---- Xem trước: đổi cỡ, giữ lựa chọn, Quay lại ---- */
  await page.selectOption('#gxCertDanhXung', 'Chị');
  await page.click('#gxCertPreviewBtn'); await w(900);
  ok(await page.locator(M + '.sf-modal--xl').count() === 1 && await page.locator('#gxCertStep1').isHidden() && await page.locator('#gxCertStep2').isVisible(), 'xem trước: hộp cỡ rất lớn, bước 1 ẩn, bước 2 hiện');
  ok(await page.locator(M + ' .sf-cert__preview .gxCertPage').count() === 1 && /Chị: Nguyễn Văn A/.test(await page.locator('.sf-cert__preview').textContent()) && /GIẤY CHỨNG NHẬN/i.test(await page.locator('.sf-cert__preview').textContent()), 'tờ giấy dựng đúng, có Danh xưng đã chọn (Chị) và tên');
  ok(await page.locator(M + ' .sf-modal__footer #gxCertBackBtn.sf-btn--secondary').count() === 1 && await page.locator(M + ' .sf-modal__footer #gxCertPdfBtn.sf-btn--secondary').count() === 1 && await page.locator(M + ' .sf-modal__footer #gxCertPrintBtn.sf-btn--primary').count() === 1, 'chân hộp: Quay lại · Lưu PDF · In (chính)');
  ok(await page.evaluate(() => document.activeElement.classList.contains('sf-cert__preview')), 'focus ở khung xem trước (cuộn bằng bàn phím được)');
  ok(await page.locator(M + ' .sf-cert__note').count() === 1, 'còn câu nhắc các dòng để trống điền tay');
  await page.click('#gxCertBackBtn'); await w(500);
  ok(await page.locator(M + '.sf-modal--md').count() === 1 && await page.locator('#gxCertStep1').isVisible() && await page.locator('#gxCertDanhXung').inputValue() === 'Chị' && await page.locator(M + ' [data-cert-type]:checked').count() === 1, 'Quay lại: về bước chọn, giữ nguyên Danh xưng và loại đã chọn');

  /* ---- đóng giữa chừng khi đang tra nhật ký: không vẽ tiếp ---- */
  await page.evaluate(() => { document.querySelector('#gxCertPreviewBtn').click(); }); await page.keyboard.press('Escape'); await w(700);
  ok(await page.locator(M).count() === 0 && await page.locator('#gxCertStep2').count() === 0, 'đóng ngay sau khi bấm Xem trước: hộp biến mất, không vẽ tiếp');

  /* ---- In: bấm đôi chỉ 1 lần ---- */
  await nut.click(); await w(1200); await page.click('#gxCertPreviewBtn'); await w(900);
  await page.evaluate(() => { const b = document.querySelector('#gxCertPrintBtn'); b.click(); b.click(); }); await w(700);
  ok(await page.locator(M).count() === 0 && (await page.evaluate(() => window.__pv.length)) === 1 && /gxCertPage/.test(await page.evaluate(() => window.__pv[0].bodyHtml)) && (await page.evaluate(() => window.__pv[0].pageSize)) === 'A4 landscape', 'In (bấm đôi): mở khung in đúng 1 lần, A4 ngang, hộp đóng');
  ok(JSON.stringify(await LOGS()) === '["rua_toi"]', 'bấm đôi chỉ ghi 1 dòng nhật ký (loại Rửa Tội) ' + JSON.stringify(await LOGS()));
  ok(await page.evaluate(() => document.activeElement.hasAttribute('data-gl-cert')), 'in xong trả focus về nút Chứng Nhận');

  /* ---- đã từng cấp: cảnh báo ở bước xem trước ---- */
  await nut.click(); await w(1200); await page.click('#gxCertPreviewBtn'); await w(900);
  ok(await page.locator('#gxCertStep2 .sf-alert--warning').count() === 1 && /ĐÃ TỪNG CẤP GIẤY/.test(await page.locator('#gxCertStep2 .sf-alert--warning').textContent()) && /Nguyễn Văn A/.test(await page.locator('#gxCertStep2 .sf-alert--warning').textContent()), 'đã cấp rồi: thanh cảnh báo vàng nêu tên + ngày cấp (vẫn cho in lại)');

  /* ---- Lưu PDF: bấm đôi chỉ 1 lần (hàm lưu giả) ---- */
  await page.evaluate(() => { window.__pdf = 0; window.html2pdf = window.html2pdf || function(){}; window.gxCertSavePdf = () => new Promise(r => setTimeout(() => { window.__pdf++; r(); }, 600)); });
  await page.evaluate(() => { const b = document.querySelector('#gxCertPdfBtn'); b.click(); b.click(); });
  await w(150);
  ok(await page.locator('#gxCertPdfBtn').isDisabled() && await page.locator('#gxCertPrintBtn').isDisabled() && await page.locator('#gxCertPdfBtn').getAttribute('aria-busy') === 'true', 'đang xuất PDF: nút Lưu PDF và In bị tắt, báo bận');
  await w(1200);
  ok(await page.evaluate(() => window.__pdf) === 1 && await page.locator(M).count() === 0 && (await LOGS()).length === 2, 'Lưu PDF (bấm đôi): xuất 1 lần, hộp đóng, ghi thêm 1 dòng nhật ký');
  await nut.click(); await w(1200); await page.click('#gxCertPreviewBtn'); await w(900);
  await page.evaluate(() => { window.gxCertSavePdf = () => Promise.reject(new Error('hỏng thử')); });
  await page.click('#gxCertPdfBtn'); await w(700);
  ok(await page.locator(M).count() === 1 && await page.locator('#gxCertPdfBtn').isEnabled() && await page.locator('#gxCertPrintBtn').isEnabled() && /Lưu PDF/.test(await page.locator('#gxCertPdfBtn').textContent()) && (await LOGS()).length === 2, 'xuất PDF lỗi: hộp còn mở, nút bật lại, không ghi nhật ký');
  await page.keyboard.press('Escape'); await w(300);

  /* ---- nhiều loại gộp 1 giấy ---- */
  await nut.click(); await w(1200);
  await page.locator(M + ' [data-cert-type]').nth(1).click(); await w(300); await page.click('#gxCertPreviewBtn'); await w(900);
  const gop = await page.locator('.sf-cert__preview').textContent();
  ok(/GIẤY CHỨNG NHẬN BÍ TÍCH/.test(gop) && !/BÍ TÍCH RỬA TỘI/.test(gop) && /Bí Tích Rửa Tội vào ngày/.test(gop) && /Bí Tích Thánh Thể lần đầu vào ngày/.test(gop) && await page.locator('.sf-cert__preview .gxCertPage').count() === 1, '2 loại: gộp 1 giấy, tiêu đề chung, mỗi loại 1 dòng "vào ngày"');
  await page.keyboard.press('Escape'); await w(300);

  /* ---- nhiều người ---- */
  await page.evaluate(() => { const ids = SFIDES.db.table('giao_ly_hoc_vien').map(h => h.id); window.gxCertOpenStudent(ids); }); await w(1500);
  ok(await page.locator(M + ' [data-cert-pick]').count() === 2 && await page.locator(M + ' [data-cert-pick]:checked').count() === 2 && await page.locator('#gxCertDanhXung').count() === 0 && /\(2 người\)/.test(await page.locator('#gxCertSecWho').textContent()), 'nhiều người: danh sách ô tick (tất cả tick sẵn), tiêu đề có số người, không có ô Danh xưng');
  ok(await page.locator(M + ' [data-cert-pick]').first().evaluate(e => !!e.closest('label.sf-check') && !!e.parentElement.querySelector('[data-no-i18n]')), 'tên người bọc data-no-i18n');
  await page.evaluate(() => document.querySelectorAll('#gxCertModal [data-cert-pick]').forEach(c => c.click())); await w(200);
  await page.click('#gxCertPreviewBtn'); await w(500);
  ok(await page.locator('#gxCertPickErr').isVisible() && /Chưa chọn người nào/.test(await page.locator('#gxCertPickErr').textContent()) && await page.locator('#gxCertStep2').isHidden() && await page.evaluate(() => document.activeElement.hasAttribute('data-cert-pick')), 'bỏ tick hết: lỗi dưới danh sách, ở lại bước chọn, focus về danh sách');
  await page.locator(M + ' [data-cert-pick]').nth(1).click(); await w(200);
  ok(await page.locator('#gxCertPickErr').isHidden(), 'tick lại: lỗi biến mất');
  await page.click('#gxCertPreviewBtn'); await w(900);
  ok(await page.locator('.sf-cert__preview .gxCertPage').count() === 1 && /Trần Thị B/.test(await page.locator('.sf-cert__preview').textContent()), 'xem trước đúng 1 tờ (1 người được tick: Trần Thị B)');
  await page.keyboard.press('Escape'); await w(300);

  /* ---- English / tối / 600 px (đang ở bước chọn rồi xem trước) ---- */
  await page.click('[data-shell-lang]'); await w(700); if ((await page.evaluate(() => document.documentElement.lang)) !== 'en') { await page.click('[data-shell-lang]'); await w(700); }
  await nut.click(); await w(1500);
  const txtEn = () => page.evaluate(() => { const k = document.querySelector('#gxCertModal').cloneNode(true); k.querySelectorAll('[data-no-i18n], .sf-cert__preview, [hidden]').forEach(e => e.remove()); k.querySelectorAll('option').forEach(e => e.remove()); return k.textContent; });
  let t1 = await txtEn();
  ok(!/[À-ỹ]/.test(t1.replace(/Rửa Tội|Rước Lễ Lần Đầu|Thêm Sức/g, '')) && /Issue certificate/.test(t1) && /Choose one or more/.test(t1) && /Recipient/.test(t1) && /Preview/.test(t1), 'English (bước chọn): không còn chữ Việt trừ tên loại ' + (t1.replace(/Rửa Tội|Rước Lễ Lần Đầu|Thêm Sức/g, '').match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  await page.click('#gxCertPreviewBtn'); await w(900);
  t1 = (await txtEn()).replace(/Nguyễn Văn A|Trần Thị B/g, ''); /* tên người là dữ liệu, giữ nguyên */
  ok(!/[À-ỹ]/.test(t1) && /Back/.test(t1) && /Save PDF/.test(t1) && /Print/.test(t1) && /Blank lines/.test(t1), 'English (xem trước): không còn chữ Việt ngoài tờ giấy (giấy in giữ tiếng Việt) ' + (t1.match(/[^\s]*[À-ỹ][^\s]*/) || [''])[0]);
  ok(/GIẤY CHỨNG NHẬN/.test(await page.locator('.sf-cert__preview').textContent()), 'tờ giấy vẫn tiếng Việt khi đang ở English');
  await page.evaluate(() => document.querySelector('[data-theme-now]').click()); await w(400);
  const bg = await page.evaluate(() => getComputedStyle(document.querySelector('#gxCertModal')).backgroundColor.match(/\d+/g).map(Number));
  const pv = await page.evaluate(() => getComputedStyle(document.querySelector('.sf-cert__preview')).backgroundColor.match(/\d+/g).map(Number));
  const paper = await page.evaluate(() => getComputedStyle(document.querySelector('.gxCertPage')).backgroundColor.match(/\d+/g).map(Number));
  ok(bg[0] < 90 && pv[0] < 90 && paper[0] > 240, 'chế độ tối: nền hộp và khung quanh tối, tờ giấy vẫn màu kem ' + bg + ' / ' + pv + ' / ' + paper);
  await page.setViewportSize({ width: 600, height: 560 }); await w(300);
  ok(await page.evaluate(() => { const b = document.querySelector('#gxCertModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '600px: bước xem trước không tràn ngang');
  ok(await page.evaluate(() => { const r = document.querySelector('#gxCertPrintBtn').getBoundingClientRect(); return r.bottom <= window.innerHeight && r.top >= 0; }), 'thấp 560px: nút In vẫn thấy ở chân hộp');
  await page.click('#gxCertBackBtn'); await w(400);
  ok(await page.evaluate(() => { const b = document.querySelector('#gxCertModal .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }) && await page.evaluate(() => { const r = document.querySelector('#gxCertPreviewBtn').getBoundingClientRect(); return r.bottom <= window.innerHeight && r.top >= 0; }), '600px × 560px: bước chọn không tràn, nút Xem trước vẫn thấy');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(300);
  await page.keyboard.press('Escape'); await w(300);
  await page.evaluate(() => document.querySelector('[data-theme-now]').click());
  await page.click('[data-shell-lang]'); await w(600); if ((await page.evaluate(() => document.documentElement.lang)) !== 'vi') { await page.click('[data-shell-lang]'); await w(600); }

  /* ---- quyền: người không có quyền cấp giấy ---- */
  ok(await page.evaluate(async () => { const u = window.currentUser; window.currentUser = { roles: ['hoc_vien'] }; window.gxCertOpenStudent('x'); await new Promise(r => setTimeout(r, 300)); const n = document.querySelectorAll('#gxCertModal').length; window.currentUser = u; return n === 0; }), 'không đủ quyền: không mở hộp');

  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
