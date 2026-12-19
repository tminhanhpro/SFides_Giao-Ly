#!/usr/bin/env node
/* 7.8c2 — Kiểm tra máy: bài 4 Kéo-thả thẻ việc: cấu trúc, kéo thật bằng chuột sang cột 2 rồi cột 3 (thanh báo, đếm lần, chấm Đạt), viền cột sáng / tắt đúng lúc (kể cả kéo qua phần tử con),
 * thả cùng cột không tính, hủy kéo, Xóa kết quả đưa thẻ về cột đầu, nút Mở bảng công việc thật, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-may-test-keo-tha.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), R = '#sfDevTest';
  const txt = async s => ((await page.locator(s).count()) ? (await page.locator(s).first().textContent()).replace(/\s+/g, ' ').trim() : '');
  const open = async () => { await ev(() => SfidesDeviceTest.open()); await w(250); };
  const col = k => R + ' [data-dcol=' + k + ']', card = R + ' [data-dcard=t1]';
  const where = () => ev(() => { const c = document.querySelector('#sfDevTest [data-dcard=t1]'); return c && c.parentNode.getAttribute('data-dcol'); });
  const over = () => ev(() => document.querySelectorAll('#sfDevTest .dev__col--over').length);
  const en = async () => ev(() => { const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i, out = new Set(); document.querySelectorAll('#sfDevTest *').forEach(e => { if (e.closest('[data-no-i18n]') || !e.getClientRects().length) return; e.childNodes.forEach(n => { if (n.nodeType === 3 && VI.test(n.nodeValue)) out.add(n.nodeValue.trim()); }); }); return [...out]; });
  await open();
  /* ---- cấu trúc ---- */
  ok(await q(R + ' [data-body=drag] .dev__board > .dev__col') === 3 && await q(col('chua_nhan') + ' [data-dcard=t1].dev__task[draggable=true]') === 1 && await q(R + ' [data-body=drag] [class*="parish"]') === 0, 'bài 4: bảng 3 cột, thẻ thử ở cột "Chưa nhận", không còn lớp cũ');
  ok(await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__board')).gridTemplateColumns.split(' ').length) === 3, '1280 px: 3 cột ngang hàng');
  ok(await q(R + ' [data-open-board].sf-btn--secondary') === 1 && await txt(R + ' [data-note=drag]') === '', 'nút Mở bảng công việc thật dùng nút chung; chưa kéo: ghi chú trống');
  /* ---- viền cột khi kéo (giả lập sự kiện) ---- */
  await ev(() => {
    const c = document.querySelector('#sfDevTest [data-dcol=dang_lam]'), t = c.querySelector('.dev__col-title'), dt = new DataTransfer();
    window.__fire = (el, type, rel) => el.dispatchEvent(new DragEvent(type, { bubbles: true, cancelable: true, dataTransfer: dt, relatedTarget: rel || null }));
    window.__c = c; window.__t = t;
  });
  await ev(() => __fire(__c, 'dragover')); await w(50);
  ok(await over() === 1 && await q(col('dang_lam') + '.dev__col--over') === 1, 'kéo tới cột: cột sáng viền');
  await ev(() => __fire(__c, 'dragleave', __t)); await w(50);
  ok(await over() === 1, 'rời sang phần tử con của cột: viền vẫn sáng (không nhấp nháy)');
  await ev(() => __fire(__c, 'dragleave', document.body)); await w(50);
  ok(await over() === 0, 'rời hẳn ra ngoài: viền tắt');
  /* ---- kéo thật bằng chuột ---- */
  await page.dragAndDrop(card, col('dang_lam')); await w(250);
  ok(await where() === 'dang_lam' && await over() === 0 && await ev(() => document.querySelectorAll('#sfDevTest .dev__task--drag').length) === 0, 'kéo sang "Đang làm": thẻ chuyển cột, viền và vẻ đang-kéo đã gỡ');
  ok(await q(R + ' [data-note=drag] .sf-alert--success') === 1 && /Đã thả sang cột "Đang làm" \(1 lần\)\./.test(await txt(R + ' [data-note=drag]')) && await q(R + ' [data-badge=drag].sf-badge--neutral') === 1, 'thanh báo xanh: Đã thả sang cột "Đang làm" (1 lần); chưa chấm Đạt');
  await page.dragAndDrop(card, col('dang_lam')); await w(200);
  ok(/\(1 lần\)/.test(await txt(R + ' [data-note=drag]')), 'thả lại đúng cột đang đứng: không tính thêm lần');
  await page.dragAndDrop(card, col('hoan_thanh')); await w(250);
  ok(await where() === 'hoan_thanh' && /Đã thả sang cột "Hoàn thành" \(2 lần\)\./.test(await txt(R + ' [data-note=drag]')) && await q(R + ' [data-badge=drag].sf-badge--success') === 1 && await q(R + ' [data-sec=drag].dev__card--ok') === 1, 'kéo sang "Hoàn thành": đếm 2 lần, tự chấm Đạt (huy hiệu + vạch xanh)');
  /* ---- hủy kéo ---- */
  await ev(() => { const c = document.querySelector('#sfDevTest [data-dcard=t1]'); __fire(__c, 'dragover'); c.classList.add('dev__task--drag'); __fire(c, 'dragend'); });
  await w(50);
  ok(await over() === 0 && await ev(() => document.querySelectorAll('#sfDevTest .dev__task--drag').length) === 0, 'hủy kéo (dragend): gỡ hết viền và vẻ đang-kéo');
  /* ---- Xóa kết quả ---- */
  await page.click(R + ' [data-reset]'); await w(200);
  ok(await where() === 'chua_nhan' && await txt(R + ' [data-note=drag]') === '' && await q(R + ' [data-badge=drag].sf-badge--neutral') === 1 && /Chưa thử/.test(await txt(R + ' [data-badge=drag]')), 'Xóa kết quả: thẻ về cột đầu, ghi chú sạch, huy hiệu Chưa thử');
  await page.dragAndDrop(card, col('dang_lam')); await w(200);
  ok(/\(1 lần\)/.test(await txt(R + ' [data-note=drag]')), 'sau Xóa kết quả: số lần đếm lại từ 1');
  /* ---- 480 px, tối ---- */
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__board')).gridTemplateColumns.split(' ').length) === 1 && await ev(() => { const b = document.querySelector('#sfDevTest .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: bảng xuống 1 cột, không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__col')).backgroundColor), sangT = await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__task')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await open();
  ok(sang !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__col')).backgroundColor) && sangT !== await ev(() => getComputedStyle(document.querySelector('#sfDevTest .dev__task')).backgroundColor), 'tối: màu cột và thẻ thử đổi theo chế độ');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  /* ---- nút Mở bảng công việc thật ---- */
  await open(); await page.click(R + ' [data-open-board]'); await w(500);
  ok(await q(R) === 0 && /Mở một hoạt động → tab Công việc/.test(await txt('#toastContainer')) && await ev(() => document.querySelector('[data-gl-section=sukien]').className.includes('bg-parish-blue')), 'Mở bảng công việc thật: đóng hộp, chuyển sang tab Sự Kiện, hiện toast hướng dẫn');
  /* ---- English ---- */
  await page.click('[data-shell-lang]'); await w(700); await open();
  await page.dragAndDrop(card, col('dang_lam')); await w(250);
  let r = await en();
  ok(!r.length && /Dropped into column "In progress" \(1 time\(s\)\)\./.test(await txt(R + ' [data-note=drag]')) && /Not accepted/.test(await txt(R + ' [data-body=drag]')) && /Test card — drag me/.test(await txt(R + ' [data-body=drag]')) && /Open the real task board/.test(await txt(R + ' [data-open-board]')), 'English: cột, thẻ thử, thanh báo, nút không còn chữ Việt' + (r.length ? ' ' + JSON.stringify(r) : ''));
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
