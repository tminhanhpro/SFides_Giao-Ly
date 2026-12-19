#!/usr/bin/env node
/* 7.8c3 — Kiểm tra máy: bài 5 Lưu PDF: cấu trúc, đang tạo (khóa nút, aria-busy, vòng quay), tạo xong (thanh xanh, 1 lần gọi dù bấm 3 lần), lỗi (thanh đỏ + chấm Lỗi, nút bật lại),
 * thiếu hàm, đóng hộp giữa chừng (không ghi vào hộp mở lại), chạy hàm thật với thư viện thật (không treo: ra thanh xanh hoặc đỏ), 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-may-test-pdf.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), R = '#sfDevTest';
  const txt = async s => ((await page.locator(s).count()) ? (await page.locator(s).first().textContent()).replace(/\s+/g, ' ').trim() : '');
  const dis = s => page.locator(s).first().isDisabled();
  const open = async () => { await ev(() => SfidesDeviceTest.open()); await w(250); };
  const busyAttr = () => ev(() => document.querySelector('#sfDevTest [data-sec=pdf]').getAttribute('aria-busy') === 'true');
  const en = async () => ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfDevTest *').forEach(e => { if (e.closest('[data-no-i18n]') || !e.getClientRects().length) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  await ev(() => {
    window.__real = window.gxCertSavePdf; window.__pdf = { calls: 0, delay: 0, err: null, last: null };
    window.gxCertSavePdf = async list => { window.__pdf.calls++; window.__pdf.last = list; await new Promise(r => setTimeout(r, window.__pdf.delay)); if (window.__pdf.err) throw new Error(window.__pdf.err); };
  });
  await open();
  /* ---- cấu trúc ---- */
  ok(await q(R + ' [data-body=pdf] .dev__lead') === 1 && await q(R + ' [data-pdf-go].sf-btn--primary[data-lock]') === 1 && await q(R + ' [data-body=pdf] [class*="parish"]') === 0, 'bài 5: lời dẫn + nút Lưu PDF mẫu (chính, khóa được), không còn lớp cũ');
  ok(await txt(R + ' [data-note=pdf]') === '' && !await busyAttr(), 'chưa bấm: ghi chú trống, không busy');
  /* ---- đang tạo ---- */
  await ev(() => { window.__pdf.delay = 500; });
  await page.click(R + ' [data-pdf-go]'); await w(120);
  ok(await dis(R + ' [data-pdf-go]') && await busyAttr() && await q(R + ' [data-note=pdf] .dev__busy .sf-spinner') === 1 && /Đang tạo PDF…/.test(await txt(R + ' [data-note=pdf]')), 'đang tạo: nút khóa, aria-busy, vòng quay + "Đang tạo PDF…"');
  await w(700);
  ok(!await dis(R + ' [data-pdf-go]') && !await busyAttr() && await q(R + ' [data-note=pdf] .sf-alert--success') === 1, 'tạo xong: nút bật lại, hết busy, thanh xanh');
  const t = await txt(R + ' [data-note=pdf]');
  ok(/Đã tạo PDF sau \d+ ms\. Chọn nơi lưu/.test(t) && /giay-chung-nhan-….pdf/.test(t) && /1 trang A4 ngang, có logo SFides ở trên/.test(t) && /Rồi chọn Đạt\/Lỗi\./.test(t) && await q(R + ' [data-note=pdf] .sf-alert b') === 3, 'thanh xanh: thời gian, tên tệp, 3 chữ đậm (tên tệp · ngang · logo SFides) như cũ');
  ok(await q(R + ' [data-badge=pdf].sf-badge--neutral') === 1, 'tạo xong vẫn chờ người thử chọn Đạt/Lỗi (không tự chấm)');
  ok(await ev(() => window.__pdf.calls === 1 && window.__pdf.last.length === 1 && /gxCertPage/.test(window.__pdf.last[0]) && /GIẤY CHỨNG NHẬN \(MẪU THỬ\)/.test(window.__pdf.last[0])), 'gọi gxCertSavePdf với đúng 1 giấy mẫu (class gxCertPage, tiêu đề MẪU THỬ)');
  /* ---- bấm 3 lần ---- */
  await ev(() => { window.__pdf.calls = 0; window.__pdf.delay = 400; });
  await page.evaluate(() => { const b = document.querySelector('#sfDevTest [data-pdf-go]'); b.click(); b.click(); b.click(); }); await w(700);
  ok(await ev(() => window.__pdf.calls) === 1, 'bấm 3 lần cùng nhịp: chỉ tạo 1 PDF');
  /* ---- lỗi ---- */
  await ev(() => { window.__pdf.delay = 0; window.__pdf.err = 'Hết bộ nhớ'; });
  await page.click(R + ' [data-pdf-go]'); await w(250);
  ok(await q(R + ' [data-note=pdf] .sf-alert--error') === 1 && /Không tạo được PDF: Hết bộ nhớ/.test(await txt(R + ' [data-note=pdf]')) && await q(R + ' [data-badge=pdf].sf-badge--danger') === 1 && await q(R + ' [data-sec=pdf].dev__card--fail') === 1 && !await dis(R + ' [data-pdf-go]') && !await busyAttr(), 'lỗi: thanh đỏ kèm lý do, chấm Lỗi, nút bật lại, hết busy');
  await ev(() => { window.__pdf.err = null; });
  await page.click(R + ' [data-pdf-go]'); await w(250); await page.click(R + ' [data-mark="pdf:ok"]'); await w(100);
  ok(await q(R + ' [data-note=pdf] .sf-alert--success') === 1 && await q(R + ' [data-badge=pdf].sf-badge--success') === 1, 'thử lại thành công rồi chọn Đạt: thanh xanh, huy hiệu xanh');
  /* ---- thiếu hàm ---- */
  await ev(() => { window.gxCertSavePdf = undefined; });
  await page.click(R + ' [data-pdf-go]'); await w(150);
  ok(await q(R + ' [data-note=pdf] .sf-alert--error') === 1 && /Thiếu hàm lưu PDF chứng nhận\./.test(await txt(R + ' [data-note=pdf]')) && !await dis(R + ' [data-pdf-go]'), 'thiếu gxCertSavePdf: thanh đỏ, nút vẫn dùng được');
  /* ---- đóng hộp giữa chừng ---- */
  await ev(() => { window.gxCertSavePdf = async () => { window.__pdf.calls++; await new Promise(r => setTimeout(r, 500)); throw new Error('muộn'); }; window.__pdf.calls = 0; });
  await page.click(R + ' [data-pdf-go]'); await w(100); await page.keyboard.press('Escape'); await w(150);
  await open(); await w(700);
  ok(await q(R) === 1 && await txt(R + ' [data-note=pdf]') === '' && !await dis(R + ' [data-pdf-go]') && !await busyAttr() && !errors.length, 'đóng hộp khi đang tạo: hộp mở lại sạch, nút dùng được, lần cũ không ghi đè' + (errors.length ? ' ' + JSON.stringify(errors) : ''));
  await page.click(R + ' [data-pdf-go]'); await w(900);
  ok(await ev(() => window.__pdf.calls) === 2 && /Không tạo được PDF: muộn/.test(await txt(R + ' [data-note=pdf]')), 'mở lại hộp: bấm được ngay (không bị kẹt cờ "đang tạo" của hộp cũ)');
  /* ---- hàm thật + thư viện thật ---- */
  await ev(() => { window.gxCertSavePdf = window.__real; });
  const dl = page.waitForEvent('download', { timeout: 15000 }).catch(() => null);
  await page.click(R + ' [data-pdf-go]');
  await page.waitForFunction(() => { const n = document.querySelector('#sfDevTest [data-note=pdf] .sf-alert'); return !!n; }, null, { timeout: 30000 }).catch(() => {});
  const d = await dl, thanhCong = await q(R + ' [data-note=pdf] .sf-alert--success') === 1;
  ok((thanhCong || await q(R + ' [data-note=pdf] .sf-alert--error') === 1) && !await dis(R + ' [data-pdf-go]') && !await busyAttr() && await ev(() => typeof window.__real === 'function'), 'hàm thật: không treo — ra thanh ' + (thanhCong ? 'xanh' : 'đỏ: ' + await txt(R + ' [data-note=pdf]')) + (d ? ' · tệp ' + d.suggestedFilename() : ''));
  if (d) ok(/^giay-chung-nhan-\d+\.pdf$/.test(d.suggestedFilename()), 'tệp tải về đúng tên giay-chung-nhan-….pdf');
  /* ---- 480 px, tối ---- */
  await ev(() => { window.gxCertSavePdf = async () => {}; });
  await page.click(R + ' [data-pdf-go]'); await w(200);
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfDevTest .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: thanh báo có tên tệp và chữ dài không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-note=pdf] .sf-alert--success')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await open();
  await ev(() => { window.gxCertSavePdf = async () => {}; }); await page.click(R + ' [data-pdf-go]'); await w(200);
  ok(await q(R + ' [data-note=pdf] .sf-alert--success') === 1 && sang !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-note=pdf] .sf-alert--success')).backgroundColor), 'tối: thanh xanh vẫn hiện, màu đổi theo chế độ');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* ---- English ---- */
  await page.click('[data-shell-lang]'); await w(700); await open();
  await ev(() => { window.gxCertSavePdf = async () => { await new Promise(r => setTimeout(r, 300)); }; });
  await page.click(R + ' [data-pdf-go]'); await w(100);
  ok(/Creating PDF…/.test(await txt(R + ' [data-note=pdf] .dev__busy')), 'English: câu đang tạo');
  await w(500);
  let r = await en();
  ok(!r.length && /PDF created in \d+ ms\. Choose where to save it/.test(await txt(R + ' [data-note=pdf]')) && /one A4 page, landscape, with the SFides logo at the top/.test(await txt(R + ' [data-note=pdf]')) && /Save sample PDF/.test(await txt(R + ' [data-pdf-go]')), 'English: nút và thanh xanh không còn chữ Việt' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.gxCertSavePdf = async () => { throw new Error('Thiếu thư viện html2canvas.'); }; }); await page.click(R + ' [data-pdf-go]'); await w(200);
  r = await en();
  ok(!r.length && /Could not create the PDF: The html2canvas library is missing\./.test(await txt(R + ' [data-note=pdf]')), 'English: lỗi thư viện thiếu dịch cả lý do' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.gxCertSavePdf = undefined; }); await page.click(R + ' [data-pdf-go]'); await w(150);
  ok(/The certificate PDF function is missing\./.test(await txt(R + ' [data-note=pdf]')), 'English: thiếu hàm');
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
