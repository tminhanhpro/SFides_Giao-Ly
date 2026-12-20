#!/usr/bin/env node
/* 7.7c — Đồng bộ › thư mục chung (giả lập window.sfSyncDir): khung riêng, chưa chọn → Đồng bộ ngay khóa, chọn thư mục, đồng bộ (khóa nút + trạng thái), có gói máy khác → xem trước trong khung,
 * Hủy ở Nhập gói không làm mất khung thư mục, lỗi, 480 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dong-bo-thu-muc.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfSync', NAV = '[data-nav="dongbo"]', D = M + ' .sync__dir';
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); };
    window.__kho = {}; window.__chon = null; window.__ds = []; window.__cham = 0; window.__loi = null;
    window.sfSyncDir = { get: async () => window.__chon, choose: async () => { window.__chon = '/Drive/Sáng'; return window.__chon; },
      list: async () => { if (window.__loi) throw new Error(window.__loi); await new Promise(r => setTimeout(r, window.__cham)); return window.__ds.map(n => ({ name: n })); }, read: async n => window.__kho[n], write: async (n, b) => { window.__kho[n] = b; } }; });
  await page.click(NAV); await w(400);
  ok(await q(M + ' [data-more] > div') === 2 && await q(D) === 1 && await q(D + ' h3.sync__dirtitle') === 1 && await q(M + ' .sync__imp') === 1, 'hai khung riêng trong [data-more]: Nhập gói và Thư mục chung');
  ok(await q(D + ' [data-pick].sf-btn--secondary') === 1 && await q(D + ' [data-now].sf-btn--primary') === 1 && await ev(() => document.querySelector('#sfSync [data-now]').disabled) && /Chưa chọn thư mục\./.test(await page.textContent(D + ' [data-path]')), 'chưa chọn thư mục: Đồng bộ ngay bị khóa, có chữ "Chưa chọn thư mục."');
  ok(await ev(() => { const a = document.querySelector('#sfSync .sync__dir').getBoundingClientRect(), b = document.querySelector('#sfSync .sync__imp').getBoundingClientRect(); return a.top >= b.bottom; }) && await ev(() => getComputedStyle(document.querySelector('#sfSync .sync__dir')).borderTopWidth === '1px'), 'khung thư mục nằm dưới Nhập gói, có đường kẻ ngăn');
  await page.click(D + ' [data-pick]'); await w(200);
  ok(/\/Drive\/Sáng/.test(await page.textContent(D + ' [data-path]')) && await ev(() => !document.querySelector('#sfSync [data-now]').disabled), 'chọn thư mục: hiện đường dẫn, Đồng bộ ngay mở');
  /* đồng bộ chậm: khóa nút + trạng thái */
  await ev(() => { window.__cham = 800; });
  await page.click(D + ' [data-now]'); await w(250);
  ok(await ev(() => { const s = document.querySelector('#sfSync .sync__dir'); return s.getAttribute('aria-busy') === 'true' && s.querySelector('[data-now]').disabled && s.querySelector('[data-pick]').disabled && s.querySelector('[data-status]').classList.contains('is-busy') && s.querySelector('[data-status]').textContent.length > 0; }), 'đang đồng bộ: aria-busy, khóa Đồng bộ ngay + Chọn thư mục, trạng thái có vòng quay');
  await w(1200);
  ok(/Xong\. Chưa thấy gói của máy khác/.test(await page.textContent(D + ' [data-status]')) && await q(D + ' .sync__status--ok') === 1 && await ev(() => !document.querySelector('#sfSync [data-now]').disabled && !document.querySelector('#sfSync .sync__dir').hasAttribute('aria-busy')), 'xong: trạng thái xanh, nút mở lại');
  ok(Object.keys(await ev(() => window.__kho)).length === 1, 'đã ghi gói của máy này vào thư mục');
  /* gói máy khác → xem trước trong khung */
  await ev(async () => { window.__cham = 0; const db = SFIDES.db, base = await SfidesSync.build(db.state, {}, SFIDES.readFile), k = JSON.parse(JSON.stringify(base)); k.dbId = 'may-khac'; k.createdAt = new Date().toISOString();
    const lop = db.table('giao_ly_lop')[0], row = { id: 'moi-9', ho_ten: 'Học Viên Mới', lop_id: lop.id, status: 'active' };
    k.rows = k.rows.filter(r => r.k === 'giao_ly_lop|' + lop.id).concat([{ k: 'giao_ly_hoc_vien|moi-9', h: SfidesSync.hash(row), t: new Date().toISOString(), p: [], row }]);
    window.__kho['sfides-may-khac.sfides'] = await SfidesSync.pack(k); window.__ds = ['sfides-may-khac.sfides']; });
  await page.click(D + ' [data-now]'); await w(700);
  ok(await q(D + ' [data-rev] .sync__rv [data-go]') === 1 && /sfides-may-khac\.sfides/.test(await page.textContent(D + ' [data-rev]')) && await ev(() => document.querySelector('#sfSync [data-status]').textContent === ''), 'gói máy khác: bản xem trước hiện trong khung, trạng thái trống (không vòng quay)');
  await page.click(D + ' [data-rev] [data-cancel]'); await w(800);
  ok(await q(D + ' [data-rev] .sync__rv') === 0 && /bỏ qua 1/.test(await page.textContent(D + ' [data-status]')), 'Bỏ qua gói này: ghi "bỏ qua 1" ở trạng thái');
  /* lỗi */
  await ev(() => { window.__ds = []; window.__loi = 'Thư mục chung không còn tồn tại: /x'; window.__t.length = 0; });
  await page.click(D + ' [data-now]'); await w(400);
  /* 8.9.7.4c: lỗi của thư mục chung → thông báo bằng TIÊU ĐỀ lý do cụ thể; lỗi khác vẫn "Không đồng bộ được: …" */
  const nutMo = () => ev(() => !document.querySelector('#sfSync [data-now]').disabled && !document.querySelector('#sfSync [data-pick]').disabled);
  ok((await ev(() => window.__t)).some(t => t === 'Thư mục chung không còn tồn tại') && await nutMo(), 'thư mục lỗi: thông báo nêu rõ lý do, hai nút mở lại');
  await ev(() => { window.__loi = 'Gói hỏng bất ngờ'; window.__t.length = 0; });
  await page.click(D + ' [data-now]'); await w(400);
  ok((await ev(() => window.__t)).some(t => /^Không đồng bộ được: Gói hỏng bất ngờ/.test(t)) && await nutMo(), 'lỗi khác (không phải thư mục): vẫn "Không đồng bộ được: …", hai nút mở lại');
  await ev(() => { window.__loi = null; });
  /* Hủy ở Nhập gói không làm mất khung thư mục */
  await ev(async () => { const host = document.querySelector('#sfSync .sync__imp').parentNode; const P = { add: [{ table: 'giao_ly_lop', label: 'X' }], update: [], del: [], conflicts: [], blocked: [], bad: [], unknownTable: 0, files: [], tomb: [], total: 1, createdAt: new Date().toISOString(), secretDiffers: false };
    window.SfidesSyncUI.review(host.firstElementChild, P, { skipLabel: 'Hủy' }); });
  await w(150);
  ok(await q(M + ' [data-more] > div:first-child .sync__rv') === 1 && await q(D) === 1, 'xem trước ở khung Nhập gói: khung Thư mục chung vẫn còn');
  await page.click(M + ' [data-more] > div:first-child [data-cancel]'); await w(150);
  ok(await q(D) === 1 && await q(D + ' [data-now]') === 1, 'Hủy xem trước: khung Thư mục chung vẫn còn');
  /* kích thước · tối · English */
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfSync .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfSync .sync__path')).backgroundColor);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click(NAV); await w(300);
  ok(sang !== await ev(() => getComputedStyle(document.querySelector('#sfSync .sync__path')).backgroundColor), 'tối: nền ô đường dẫn đổi');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); await page.click(NAV); await w(500);
  const en = await page.innerText(D);
  ok(/Sync through a shared folder/.test(en) && /Choose folder…/.test(en) && /Sync now/.test(en) && /Sáng/.test(en) && !/[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(en.replace(/Sáng/g, '')), 'English: khung thư mục không còn chữ Việt; đường dẫn giữ nguyên');
  await page.keyboard.press('Escape'); await w(200);
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
