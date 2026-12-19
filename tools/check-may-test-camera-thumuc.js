#!/usr/bin/env node
/* 7.8b — Kiểm tra máy: bài 1 Camera + bài 2 Thư mục chung: cấu trúc, đang mở camera (khóa nút, vòng quay), lỗi từng loại, đọc được mã, đóng hộp / Tắt / bấm đôi khi camera đang mở dở
 * (luồng đến muộn bị tắt), thư mục chung với thư mục giả (chọn, ghi-đọc thử, lỗi, tìm tệp máy khác, xóa, khóa khi đang làm, bấm 3 lần chỉ ghi 1 lần, đóng hộp giữa chừng),
 * bản chạy trình duyệt (không có thư mục chung), 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-may-test-camera-thumuc.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), R = '#sfDevTest';
  const txt = async s => ((await page.locator(s).count()) ? (await page.locator(s).first().textContent()).replace(/\s+/g, ' ').trim() : '');
  const dis = s => page.locator(s).first().isDisabled();
  const open = async () => { await ev(() => SfidesDeviceTest.open()); await w(250); };
  await ev(() => {
    window.__cam = { calls: 0, stops: 0, delay: 0, err: null };
    const sl = ms => new Promise(r => setTimeout(r, ms));
    Object.defineProperty(navigator, 'mediaDevices', { configurable: true, value: {
      enumerateDevices: async () => [{ kind: 'videoinput', label: 'Cam giả' }],
      getUserMedia: async () => {
        window.__cam.calls++; await sl(window.__cam.delay);
        if (window.__cam.err) { const e = new Error('lỗi giả'); e.name = window.__cam.err; throw e; }
        const c = document.createElement('canvas'); c.width = 64; c.height = 48; const x = c.getContext('2d'); let n = 0;
        const iv = setInterval(() => { x.fillStyle = n++ % 2 ? '#fff' : '#000'; x.fillRect(0, 0, 64, 48); }, 30);
        const st = c.captureStream(); st.getTracks().forEach(t => { const o = t.stop.bind(t); t.stop = function () { window.__cam.stops++; clearInterval(iv); return o(); }; }); return st;
      } } });
    const D = window.__dir = { path: null, next: '/Users/x/Google Drive/SFides', files: {}, writes: 0, delay: 0, bad: false };
    const enc = s => new TextEncoder().encode(s);
    window.sfSyncDir = {
      get: async () => D.path, choose: async () => { await sl(D.delay); D.path = D.next; return D.path; },
      list: async () => Object.keys(D.files).map(n => ({ name: n, size: D.files[n].length })),
      read: async n => (D.bad ? enc('khác') : D.files[n]),
      write: async (n, b) => { await sl(D.delay); D.writes++; D.files[n] = b; }, remove: async n => { delete D.files[n]; } };
  });
  await open();
  /* ---- bài 1: cấu trúc ---- */
  ok(await q(R + ' [data-body=camera] .dev__camview video[data-cam-video].hidden') === 1 && await q(R + ' [data-body=camera] .dev__camph') === 1 && await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__camph')).display !== 'none') && await ev(() => getComputedStyle(document.querySelector('#sfDevTest [data-cam-video]')).display === 'none'), 'camera: khung hình có chữ chờ, video ẩn');
  ok(await q(R + ' [data-cam-go].sf-btn--primary') === 1 && await q(R + ' [data-cam-stop].sf-btn--secondary') === 1 && await q(R + ' [data-cam-qr].sf-btn--secondary') === 1, 'camera: nút Bật (chính) · Tắt · Hiện mã QR thử (phụ) dùng nút chung');
  ok(await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__qr')).display === 'none'), 'mã QR thử ẩn cho tới khi bấm');
  await page.click(R + ' [data-cam-qr]'); await w(100);
  const trang = async () => ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__qr')).backgroundColor);
  ok(await q(R + ' .dev__qr--on') === 1 && await trang() === 'rgb(255, 255, 255)', 'Hiện mã QR thử: khung QR hiện, nền trắng');
  /* ---- bật camera: đang mở ---- */
  await ev(() => { window.__cam.delay = 500; });
  await page.click(R + ' [data-cam-go]'); await w(120);
  ok(await dis(R + ' [data-cam-go]') && await ev(() => document.querySelector('#sfDevTest [data-sec=camera]').getAttribute('aria-busy') === 'true') && await q(R + ' [data-note=camera] .dev__busy .sf-spinner') === 1 && /Đang mở camera/.test(await txt(R + ' [data-note=camera]')) && !await dis(R + ' [data-cam-stop]'), 'đang mở: nút Bật khóa, thẻ aria-busy, vòng quay + chữ; nút Tắt vẫn dùng được');
  await w(700);
  ok(!await dis(R + ' [data-cam-go]') && await ev(() => !document.querySelector('#sfDevTest [data-sec=camera]').hasAttribute('aria-busy')) && await ev(() => !document.querySelector('#sfDevTest [data-cam-video]').classList.contains('hidden')) && await q(R + ' .dev__camview--on') === 1 && await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__camph')).display === 'none'), 'mở xong: nút bật lại, hết busy, video hiện, chữ chờ ẩn');
  ok(await q(R + ' [data-note=camera] .sf-alert--info') === 1 && /Camera đã mở \(Cam giả\)\. Đưa mã QR/.test(await txt(R + ' [data-note=camera]')), 'thanh báo info: Camera đã mở (tên camera)');
  await page.click(R + ' [data-cam-stop]'); await w(100);
  ok(await ev(() => window.__cam.stops) === 1 && await q(R + ' .dev__camview--on') === 0 && /Đã tắt camera\./.test(await txt(R + ' [data-note=camera]')), 'Tắt: dừng luồng, khung về trạng thái chờ');
  /* ---- đọc được mã ---- */
  await ev(() => { window.__cam.delay = 0; window.__jsqr = window.jsQR; window.jsQR = () => ({ data: 'SFIDES-THU-XYZ' }); });
  await page.click(R + ' [data-cam-go]'); await w(900);
  ok(await q(R + ' [data-note=camera] .sf-alert--success') === 1 && /Đọc được mã: SFIDES-THU-XYZ/.test(await txt(R + ' [data-note=camera]')) && await q(R + ' [data-badge=camera].sf-badge--success') === 1 && await ev(() => window.__cam.stops) === 2, 'đọc được mã: thanh báo xanh, huy hiệu Đạt, camera tự tắt');
  await ev(() => { window.jsQR = window.__jsqr; });
  /* ---- lỗi ---- */
  for (const [name, re] of [['NotAllowedError', /Camera chưa được cho phép/], ['NotFoundError', /Không tìm thấy camera nào/], ['NotReadableError', /Camera đang bị ứng dụng khác dùng/], ['AbortError', /Không mở được camera: lỗi giả/]]) {
    await ev(n => { window.__cam.err = n; }, name); await page.click(R + ' [data-cam-go]'); await w(250);
    ok(await q(R + ' [data-note=camera] .sf-alert--error') === 1 && re.test(await txt(R + ' [data-note=camera]')) && await q(R + ' [data-badge=camera].sf-badge--danger') === 1 && !await dis(R + ' [data-cam-go]') && await ev(() => !document.querySelector('#sfDevTest [data-sec=camera]').hasAttribute('aria-busy')), 'lỗi ' + name + ': thanh báo đỏ, huy hiệu Lỗi, nút Bật bật lại');
  }
  await ev(() => { window.__cam.err = null; const m = navigator.mediaDevices; window.__md = m; Object.defineProperty(navigator, 'mediaDevices', { value: undefined, configurable: true }); });
  await page.click(R + ' [data-cam-go]'); await w(150);
  ok(/Máy\/bản chạy này không hỗ trợ camera\./.test(await txt(R + ' [data-note=camera] .sf-alert--error')), 'không có mediaDevices: thanh báo lỗi');
  await ev(() => { Object.defineProperty(navigator, 'mediaDevices', { value: window.__md, configurable: true }); });
  /* ---- đóng / Tắt / bấm đôi khi đang mở dở ---- */
  await ev(() => { window.__cam.delay = 500; window.__cam.stops = 0; window.__cam.calls = 0; });
  await page.click(R + ' [data-cam-go]'); await w(100); await page.keyboard.press('Escape'); await w(900);
  ok(await q(R) === 0 && await ev(() => window.__cam.calls) === 1 && await ev(() => window.__cam.stops) === 1, 'Esc khi camera đang xin quyền: luồng đến muộn bị tắt ngay (trước đây camera vẫn bật)');
  await open(); await ev(() => { window.__cam.stops = 0; window.__cam.calls = 0; });
  await page.click(R + ' [data-cam-go]'); await w(100); await page.click(R + ' [data-cam-stop]'); await w(900);
  ok(await ev(() => window.__cam.stops) === 1 && await q(R + ' .dev__camview--on') === 0 && await ev(() => document.querySelector('#sfDevTest [data-cam-video]').classList.contains('hidden')) && /Đã tắt camera\./.test(await txt(R + ' [data-note=camera]')), 'Tắt khi đang mở dở: luồng đến muộn bị tắt, khung không bật');
  await ev(() => { window.__cam.stops = 0; window.__cam.calls = 0; });
  await page.evaluate(() => { const b = document.querySelector('#sfDevTest [data-cam-go]'); b.click(); b.click(); b.click(); }); await w(900);
  ok(await ev(() => window.__cam.calls) === 1, 'bấm Bật 3 lần cùng nhịp: chỉ mở 1 luồng');
  await page.keyboard.press('Escape'); await w(300);
  ok(await ev(() => window.__cam.stops) === 1, 'đóng hộp: tắt luồng đang chạy');
  await ev(() => { window.__cam.delay = 0; });
  /* ---- bài 2 ---- */
  await open();
  ok(await q(R + ' [data-body=drive] .dev__lead') === 1 && await q(R + ' [data-drive-path].sync__path.sync__path--none') === 1 && /Chưa chọn thư mục\./.test(await txt(R + ' [data-drive-path]')) && await q(R + ' [data-drive-pick].sf-btn--secondary') === 1 && await q(R + ' [data-drive-write].sf-btn--primary') === 1 && await q(R + ' [data-drive-find].sf-btn--secondary') === 1 && await q(R + ' [data-drive-clean].sf-btn--secondary') === 1, 'thư mục chung: lời nhắc, ô đường dẫn (chưa chọn), 4 nút dùng nút chung');
  await page.click(R + ' [data-drive-write]'); await w(150);
  ok(await q(R + ' [data-note=drive] .sf-alert--warning') === 1 && /Hãy chọn thư mục trước\./.test(await txt(R + ' [data-note=drive]')) && !await dis(R + ' [data-drive-write]'), 'chưa chọn thư mục: thanh báo vàng, nút bật lại');
  await ev(() => { window.__dir.delay = 300; window.__dir.next = '/Users/x/Documents/abc'; });
  await page.click(R + ' [data-drive-pick]'); await w(100);
  ok(await dis(R + ' [data-drive-pick]') && await dis(R + ' [data-drive-write]') && await dis(R + ' [data-drive-find]') && await dis(R + ' [data-drive-clean]') && /Đang chọn thư mục/.test(await txt(R + ' [data-note=drive] .dev__busy')), 'đang chọn thư mục: bốn nút khóa, có chữ chờ');
  await w(500);
  ok(await q(R + ' [data-drive-hint] .sf-alert--warning') === 1 && /không giống thư mục của Google Drive/.test(await txt(R + ' [data-drive-hint]')) && /\/Users\/x\/Documents\/abc/.test(await txt(R + ' [data-drive-path]')) && await q(R + ' [data-drive-path].sync__path--none') === 0 && await txt(R + ' [data-note=drive]') === '', 'đường dẫn lạ: cảnh báo vàng; xong thì nút mở khóa và hết chữ chờ');
  await ev(() => { window.__dir.next = '/Users/x/Google Drive/SFides'; }); await page.click(R + ' [data-drive-pick]'); await w(600);
  ok(await q(R + ' [data-drive-hint] .sf-alert') === 0 && /Google Drive\/SFides/.test(await txt(R + ' [data-drive-path] b')) && await ev(() => document.querySelector('#sfDevTest [data-drive-path] b').hasAttribute('data-no-i18n')), 'đúng thư mục Drive: hết cảnh báo; đường dẫn là dữ liệu (data-no-i18n)');
  /* ghi + đọc thử */
  await ev(() => { window.__dir.delay = 400; window.__dir.writes = 0; });
  await page.evaluate(() => { const b = document.querySelector('#sfDevTest [data-drive-write]'); b.click(); b.click(); b.click(); }); await w(120);
  ok(await dis(R + ' [data-drive-write]') && await ev(() => document.querySelector('#sfDevTest [data-sec=drive]').getAttribute('aria-busy') === 'true') && /Đang ghi và đọc thử/.test(await txt(R + ' [data-note=drive] .dev__busy')), 'đang ghi: nút khóa, thẻ aria-busy, chữ chờ');
  await w(700);
  ok(await ev(() => window.__dir.writes) === 1, 'bấm Ghi và đọc thử 3 lần cùng nhịp: chỉ ghi 1 lần');
  ok(await q(R + ' [data-note=drive] .dev__log li.dev__log-ok') === 3 && /Ghi tệp kiem-tra-may-.*\.sfides \(\d+ byte\): xong sau \d+ ms/.test(await txt(R + ' [data-note=drive] .dev__log li:nth-child(1)')) && await q(R + ' [data-note=drive] .sf-alert--info') === 1 && !await dis(R + ' [data-drive-write]'), 'ghi xong: 3 dòng ✓ + thanh báo bước tiếp theo; nút mở khóa');
  ok(await q(R + ' [data-badge=drive].sf-badge--neutral') === 1, 'ghi thành công chưa tự đánh dấu Đạt (còn chờ máy kia)');
  /* ghi: lỗi đọc lại */
  await ev(() => { window.__dir.delay = 0; window.__dir.bad = true; });
  await page.click(R + ' [data-drive-write]'); await w(300);
  ok(await q(R + ' [data-note=drive] .dev__log li.dev__log-ok') === 2 && await q(R + ' [data-note=drive] .dev__log li.dev__log-err') === 1 && /đọc lại ra nội dung khác/.test(await txt(R + ' [data-note=drive] .dev__log-err')) && await q(R + ' [data-badge=drive].sf-badge--danger') === 1, 'đọc lại sai: 2 dòng ✓ + 1 dòng ✗, huy hiệu Lỗi');
  await ev(() => { window.__dir.bad = false; });
  /* tìm tệp máy khác */
  await page.click(R + ' [data-drive-find]'); await w(200);
  ok(await q(R + ' [data-note=drive] .sf-alert--info') === 1 && /Chưa thấy tệp thử của máy khác/.test(await txt(R + ' [data-note=drive]')), 'không có tệp máy khác: thanh báo thông tin (không phải lỗi)');
  await ev(() => { window.__dir.files['kiem-tra-may-MAYKIA.sfides'] = new TextEncoder().encode(JSON.stringify({ at: new Date(Date.now() - 5 * 60000).toISOString() })); });
  await page.click(R + ' [data-drive-find]'); await w(250);
  ok(await q(R + ' [data-note=drive] .dev__log li.dev__log-ok') === 1 && /Thấy tệp từ máy khác: kiem-tra-may-MAYKIA\.sfides — ghi cách đây ~5 phút/.test(await txt(R + ' [data-note=drive]')) && await q(R + ' [data-badge=drive].sf-badge--success') === 1, 'có tệp máy khác: dòng ✓ + huy hiệu Đạt');
  /* xóa */
  await page.click(R + ' [data-drive-clean]'); await w(250);
  ok(await q(R + ' [data-note=drive] .sf-alert--success') === 1 && /Đã xóa 2 tệp thử trong thư mục chung\./.test(await txt(R + ' [data-note=drive]')) && await ev(() => Object.keys(window.__dir.files).length) === 0, 'Xóa tệp thử: thanh báo xanh, tệp đã mất');
  /* đóng hộp giữa chừng */
  await ev(() => { window.__dir.delay = 500; });
  await page.click(R + ' [data-drive-write]'); await w(100); await page.keyboard.press('Escape'); await w(300);
  await open(); await w(700);
  ok(await q(R) === 1 && await txt(R + ' [data-note=drive]') === '' && !await dis(R + ' [data-drive-write]') && !errors.length, 'đóng hộp khi đang ghi: không lỗi, hộp mở lại sạch (không bị ghi đè bởi lần cũ)' + (errors.length ? ' ' + JSON.stringify(errors) : ''));
  await ev(() => { window.__dir.delay = 0; });
  /* ---- kích thước, tối ---- */
  await ev(() => { window.__dir.next = '/Users/x/Google Drive/' + 'rat-dai-'.repeat(20); });
  await page.click(R + ' [data-drive-pick]'); await w(300); await page.click(R + ' [data-drive-write]'); await w(300); await page.click(R + ' [data-cam-qr]');
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfDevTest .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: đường dẫn rất dài, danh sách ✓ và khung camera không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sangW = await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__camview')).backgroundColor), sangA = await ev(() => { const a = document.querySelector('#sfDevTest [data-note=drive] .sf-alert'); return a ? getComputedStyle(a).backgroundColor : ''; });
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await open();
  ok(sangW !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__camview')).backgroundColor), 'tối: màu khung camera đổi');
  await page.click(R + ' [data-cam-qr]'); await w(100);
  ok(await trang() === 'rgb(255, 255, 255)', 'tối: khung mã QR vẫn nền trắng (camera mới đọc được)');
  await page.click(R + ' [data-drive-find]'); await w(250);
  ok(await q(R + ' [data-note=drive] .sf-alert') === 1, 'tối: thanh báo vẫn hiện');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* ---- bản trình duyệt ---- */
  await ev(() => { window.__sd = window.sfSyncDir; delete window.sfSyncDir; }); await open();
  ok(await q(R + ' [data-body=drive] .sf-state--compact .sf-state__text') === 1 && await q(R + ' [data-drive-pick]') === 0, 'không có thư mục chung (trình duyệt): khối trạng thái, không có nút');
  await page.keyboard.press('Escape'); await w(150); await ev(() => { window.sfSyncDir = window.__sd; });
  /* ---- English ---- */
  await page.click('[data-shell-lang]'); await w(700); await open();
  await page.click(R + ' [data-cam-qr]'); await ev(() => { window.__cam.err = 'NotFoundError'; }); await page.click(R + ' [data-cam-go]'); await w(300);
  await ev(() => { window.__dir.next = '/Users/x/Documents/abc'; }); await page.click(R + ' [data-drive-pick]'); await w(300);
  const en = async () => ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfDevTest *').forEach(e => { if (e.closest('[data-no-i18n]') || !e.getClientRects().length) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  let r = await en();
  ok(!r.length && /No camera was found/.test(await txt(R + ' [data-note=camera]')) && /does not look like a Google Drive/.test(await txt(R + ' [data-drive-hint]')) && /The camera view will appear here\./.test(await txt(R + ' [data-body=camera]')), 'English: bài 1 và bài 2 (lỗi camera, cảnh báo đường dẫn, chữ chờ) không còn chữ Việt' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.__dir.delay = 300; }); await page.click(R + ' [data-drive-write]'); await w(100);
  ok(/Writing and reading the test file…/.test(await txt(R + ' [data-note=drive] .dev__busy')), 'English: câu đang ghi');
  await w(600); await ev(() => { window.__dir.next = '/Users/x/Google Drive/SFides'; window.__dir.delay = 0; }); await page.click(R + ' [data-drive-pick]'); await w(300);
  await page.click(R + ' [data-drive-write]'); await w(400);
  r = await en();
  ok(!r.length && /Wrote file kiem-tra-may-.*\.sfides \(\d+ bytes\): done in \d+ ms/.test(await txt(R + ' [data-note=drive] .dev__log li:nth-child(1)')) && /Listing the folder: file found, correct size/.test(await txt(R + ' [data-note=drive]')) && /Now wait for Google Drive/.test(await txt(R + ' [data-note=drive]')), 'English: kết quả ghi và đọc thử (3 dòng + bước tiếp theo)' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await ev(() => { window.__dir.files['kiem-tra-may-MAYKIA.sfides'] = new TextEncoder().encode(JSON.stringify({ at: new Date(Date.now() - 5 * 60000).toISOString() })); });
  await page.click(R + ' [data-drive-find]'); await w(250); await page.click(R + ' [data-drive-clean]'); await w(250);
  r = await en();
  ok(!r.length && /Deleted 2 test file\(s\) in the shared folder\./.test(await txt(R + ' [data-note=drive]')), 'English: tìm / xóa tệp thử' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
