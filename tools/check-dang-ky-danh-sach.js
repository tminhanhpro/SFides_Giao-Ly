#!/usr/bin/env node
/* 7.4a — Đăng Ký Học Giáo Lý › danh sách: đầu trang, thẻ cụm + bảng, nút, trạng thái rỗng / đang tải / lỗi + Thử lại, 900/600 px, tối, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dang-ky-danh-sach.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), H = '#dkglClusters';
  await page.evaluate(async () => {
    await SFIDES.db.client.from('pastoral_registrations').delete().neq('id', '');
    await SFIDES.db.client.from('pastoral_registrations').insert([
      { type: 'giao_ly', status: 'approved', full_name: 'Sáng <b>x</b>', phone: '0901234567', zone: 'Tối', class_level: 'Rước Lễ 1', lookup_code: 'DKA1' },
      { type: 'giao_ly', status: 'approved', full_name: 'Bé Hai', phone: '', zone: '', class_level: '' },
      { type: 'du_tong', status: 'approved', full_name: 'Cao', phone: '0911111111', zone: 'Sáng' },
      { type: 'giao_ly', status: 'pending', full_name: 'Chưa Duyệt', phone: '1', zone: 'x' }]);
    SFIDES.db.flush();
    const c = SFIDES.db.client, o = c.from; window.__mock = {};
    const chain = p => new Proxy(function () {}, { get: (t, k) => k === 'then' ? (f, r) => p().then(f, r) : () => chain(p) });
    c.from = function (t) {
      const m = window.__mock[t], x = o.apply(c, arguments);
      if (!m) return x;
      if (m === 'throw') throw new Error('ngoại lệ giả');
      if (m === 'err') x.select = () => chain(() => Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } }));
      if (String(m).startsWith('slow:')) { const real = x.select; x.select = function () { const r = real.apply(x, arguments); return chain(() => new Promise(res => setTimeout(res, +String(m).slice(5))).then(() => r)); }; }
      return x;
    };
  });
  const mock = (t, v) => page.evaluate(([t, v]) => { if (v) window.__mock[t] = v; else delete window.__mock[t]; }, [t, v]);
  const vao = async () => { await page.click('[data-nav="dangky"]'); await w(900); };
  await vao();
  /* đầu trang + nút */
  ok(await q('#dkglSection .dk-head h2.dk-head__title') === 1 && /Đăng Ký Học Giáo Lý/.test(await page.textContent('.dk-head__title')) && await q('.dk-head__sub') === 1, 'đầu trang: tiêu đề + phụ đề');
  ok(await q('#dkHeadActions #dkBtnNhap.sf-btn--primary') === 1, 'nút + Nhập Đơn nằm trong đầu trang, kiểu sf-btn--primary');
  await page.click('[data-nav="sukien"]'); await w(500); await vao();
  ok(await q('#dkBtnNhap') === 1, 'bấm tab lần nữa không nhân đôi nút Nhập Đơn');
  /* thẻ cụm */
  ok(await q(H + ' section.sf-card.dk-cl') === 3, '3 cụm: dự tòng, Chưa chọn lớp, Rước Lễ 1 (đơn chưa duyệt không hiện)');
  ok(await q(H + ' .sf-table-wrap .sf-table.sf-table--striped') === 3 && await q(H + ' table th') === 15, 'mỗi cụm một bảng chung, 5 cột');
  ok(await page.evaluate(() => document.querySelector('#dkglClusters .dk-cl__title').textContent.includes('Dự Tòng')), 'cụm Dự Tòng đứng đầu');
  ok(await q(H + ' tbody tr') === 3 && await q(H + ' .sf-btn--primary.sf-btn--sm') === 3 && await q(H + ' .sf-btn--danger-soft') === 3, 'nút thao tác dùng sf-btn (Chuyển vào lớp chính, Xoá nhẹ)');
  ok(await q(H + ' [onclick^="dkglViewDetail"]') === 3 && await q(H + ' [onclick^="dkglOpenAssign"]') === 3 && await q(H + ' [onclick^="dkglDelete"]') === 3 && await q(H + ' [onclick^="dkglPrintCluster"]') === 3, 'giữ nguyên onclick dkglViewDetail / OpenAssign / Delete / PrintCluster');
  ok(await q(H + ' td.dk-cl__name b') === 0 && (await page.textContent(H)).includes('Sáng <b>x</b>'), 'tên người nhập không chèn HTML');
  ok(await q(H + ' .dk-cl__none') === 2, 'ô trống hiện "—" (SĐT + Giáo Khu của đơn thiếu)');
  ok(await page.evaluate(() => [...document.querySelectorAll('#dkglClusters td[data-no-i18n]')].length) === 12, 'dữ liệu người nhập có data-no-i18n');
  ok(await page.evaluate(() => { const s = getComputedStyle(document.querySelector('#dkglClusters .sf-table th')); return s.position === 'sticky'; }), 'đầu bảng cố định khi cuộn');
  /* kích thước */
  await page.setViewportSize({ width: 900, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const e = document.getElementById('dkglSection'); return e.scrollWidth <= e.clientWidth + 1; }), '900 px: không tràn ngang');
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const e = document.getElementById('dkglSection'); return e.scrollWidth <= e.clientWidth + 1; }), '600 px: không tràn ngang (bảng tự cuộn trong khung)');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  /* chức năng cũ còn chạy */
  await page.locator(H + ' button', { hasText: 'Xem chi tiết' }).first().click(); await w(300);
  ok(await q('#dkglModal') === 1, 'Xem chi tiết vẫn mở hộp');
  await page.evaluate(() => window.dkglCloseModal());
  /* tối */
  const sang = await page.evaluate(() => getComputedStyle(document.querySelector('#dkglClusters .dk-cl')).backgroundColor);
  await page.click('[data-theme-now]'); await w(400);
  const toi = await page.evaluate(() => getComputedStyle(document.querySelector('#dkglClusters .dk-cl')).backgroundColor);
  ok(sang !== toi, 'tối: nền thẻ cụm đổi ' + sang + ' → ' + toi);
  await page.click('[data-theme-now]'); await w(300);
  /* đang tải */
  await mock('pastoral_registrations', 'slow:1200'); await vao(); await w(100);
  ok(await q(H + ' .sf-state--compact.dk-state[role=status]') === 1 && await page.getAttribute(H, 'aria-busy') === 'true' && /Đang tải\.\.\./.test(await page.textContent(H)), 'đang tải: sf-state + role=status + aria-busy');
  await w(1500); await mock('pastoral_registrations', null);
  ok(await q(H + ' .dk-state') === 0 && await page.getAttribute(H, 'aria-busy') === null, 'tải xong: hết trạng thái tải');
  /* lỗi + Thử lại */
  await mock('pastoral_registrations', 'err'); await vao();
  ok(await q(H + ' .sf-state--error.dk-state[role=alert]') === 1 && /Lỗi tải danh sách \(bảng pastoral_registrations\): lỗi giả pastoral_registrations/.test(await page.textContent(H)) && await q('#dkglRetry') === 1, 'lỗi tải → sf-state--error + Thử lại');
  ok(!/Chưa có đăng ký/.test(await page.textContent(H)), 'lỗi không giả làm "chưa có đăng ký"');
  await mock('pastoral_registrations', null); await page.click('#dkglRetry'); await w(800);
  ok(await q(H + ' section.dk-cl') === 3 && await q('.dk-state') === 0, 'Thử lại: vẽ lại 3 cụm');
  await mock('pastoral_registrations', 'throw'); await page.evaluate(() => window.dkglLoad()); await w(600);
  ok(await q(H + ' .dk-state.sf-state--error') === 1 && /ngoại lệ giả/.test(await page.textContent(H)) && await q(H + ' .sf-state--compact') === 0, 'ngoại lệ bất ngờ → khối lỗi, không kẹt ở "Đang tải..."');
  await mock('pastoral_registrations', null);
  /* gọi chồng */
  await mock('pastoral_registrations', 'slow:900');
  await page.evaluate(() => { window.dkglLoad(); setTimeout(() => { window.__mock = {}; window.dkglLoad(); }, 100); }); await w(2000);
  ok(await q(H + ' section.dk-cl') === 3 && await q('.dk-state') === 0, 'gọi tải hai lần liên tiếp: chỉ vẽ lần cuối');
  /* English */
  await page.click('[data-shell-lang]'); await w(700);
  ok(/Approved applications waiting to be placed in a class\./.test(await page.textContent('.dk-head__sub')) && /Catechism Registration|Registration/i.test(await page.textContent('.dk-head__title')), 'English: đầu trang');
  await mock('pastoral_registrations', 'err'); await page.evaluate(() => window.dkglLoad()); await w(700);
  ok(/^Could not load the list \(table pastoral_registrations\): /.test((await page.textContent(H + ' .sf-state__text')).trim()) && (await page.textContent('#dkglRetry')).trim() === 'Try again', 'English: lỗi + Thử lại');
  await mock('pastoral_registrations', null);
  await page.evaluate(async () => { await SFIDES.db.client.from('pastoral_registrations').delete().neq('id', ''); SFIDES.db.flush(); window.dkglLoad(); }); await w(700);
  ok(await q(H + ' .sf-state--empty.dk-state') === 1 && /No approved catechism or catechumen registrations yet\./.test(await page.textContent(H)), 'English: rỗng');
  await page.click('[data-shell-lang]'); await w(500);
  ok(/Chưa có đăng ký học giáo lý \/ dự tòng nào đã được duyệt\./.test(await page.textContent(H)), 'Việt: rỗng');
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
