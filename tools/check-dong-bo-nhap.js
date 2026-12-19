#!/usr/bin/env node
/* 7.7b1 — Đồng bộ › Nhập gói: nút chung + lời nhắc, ô chọn tệp ẩn, trạng thái đang đọc, tệp hỏng / gói của chính máy này báo lỗi và dựng lại,
 * chọn lại đúng tệp cũ vẫn nhận, gói hợp lệ hiện bản xem trước, Hủy quay về, Esc/✕, tối, English, 480 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-dong-bo-nhap.js */
'use strict';
const fs = require('fs'), L = require('../src/renderer/js/localdb.js'), S = require('../src/renderer/js/sync.js');
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const O = L.create({ schema: require('../schema.json'), beforeSave: S.stamp });
  await O.client.from('giao_ly_lop').insert({ ten_lop: 'Lớp từ máy khác' }); O.flush();
  const goi = '/tmp/may-khac-7b1.sfides', hong = '/tmp/hong-7b1.sfides';
  fs.writeFileSync(goi, Buffer.from(await S.pack(await S.build(O.state, {})))); fs.writeFileSync(hong, 'khong phai goi sfides');
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms), q = s => page.locator(s).count(), ev = (f, a) => page.evaluate(f, a), M = '#sfSync', NAV = '[data-nav="dongbo"]', IMP = M + ' [data-imp]', FILE = M + ' [data-file]';
  await ev(() => { window.__t = []; const o = window.toast; window.toast = function (t, k) { window.__t.push(t); return o && o.apply(this, arguments); }; });
  await page.click(NAV); await w(400);
  ok(await q(M + ' .sync__imp .sync__hint') === 1 && await q(IMP + '.sf-btn--secondary') === 1 && /Nhập gói…/.test(await page.textContent(IMP)), 'khối Nhập gói: lời nhắc + nút .sf-btn--secondary');
  ok(await q(FILE) === 1 && await ev(() => document.querySelector('#sfSync [data-file]').hidden) && await ev(() => document.querySelector('#sfSync [data-file]').accept === '.sfides'), 'ô chọn tệp ẩn, chỉ nhận .sfides');
  ok(await ev(() => { const a = document.querySelector('#sfSync .sync__imp').getBoundingClientRect(), b = document.querySelector('#sfSync .sync__acts').getBoundingClientRect(); return a.top > b.bottom && getComputedStyle(document.querySelector('#sfSync .sync__imp')).borderTopWidth === '1px'; }), 'có đường kẻ ngăn với hàng nút xuất');
  /* tệp hỏng */
  await page.setInputFiles(FILE, hong); await w(700);
  ok((await ev(() => window.__t)).length > 0 && await q(IMP) === 1 && await q(M + ' .sync__loading') === 0, 'tệp hỏng: có thông báo lỗi, phần Nhập gói dựng lại, không kẹt ở "đang đọc"');
  await page.setInputFiles(FILE, hong); await w(700);
  ok(await q(IMP) === 1 && (await ev(() => window.__t)).length >= 2, 'chọn lại đúng tệp hỏng vẫn được xử lý lần nữa');
  /* trạng thái đang đọc: làm chậm unpack */
  await ev(() => { const o = SfidesSync.unpack; window.__ou = o; SfidesSync.unpack = async function () { await new Promise(r => setTimeout(r, 900)); return o.apply(this, arguments); }; });
  await page.setInputFiles(FILE, goi); await w(300);
  ok(await q(M + ' .sync__loading.sf-state--loading[role=status] .sf-spinner') === 1 && /Đang đọc gói…/.test(await page.textContent(M + ' .sync__loading')) && await q(IMP) === 0, 'đang đọc: .sf-state--loading có vòng quay, nút Nhập gói tạm ẩn');
  await w(1000); await ev(() => { SfidesSync.unpack = window.__ou; });
  ok(await q(M + ' [data-go]') === 1 && /Thêm mới/.test(await page.innerText(M)) && /Lớp từ máy khác/.test(await page.innerText(M)), 'gói hợp lệ: hiện bản xem trước có "Thêm mới" và tên lớp');
  await page.click(M + ' [data-cancel]'); await w(200);
  ok(await q(IMP) === 1 && await q(M + ' [data-go]') === 0, 'Hủy: quay về phần Nhập gói');
  /* gói của chính máy này */
  const tuMinh = await ev(async () => { const p = await SfidesSync.build(SFIDES.db.state, {}, SFIDES.readFile); return Array.from(await SfidesSync.pack(p)); });
  fs.writeFileSync('/tmp/tu-minh-7b1.sfides', Buffer.from(tuMinh));
  await ev(() => { window.__t.length = 0; });
  await page.setInputFiles(FILE, '/tmp/tu-minh-7b1.sfides'); await w(700);
  ok((await ev(() => window.__t)).includes('Đây là gói do chính máy này xuất ra.') && await q(IMP) === 1, 'gói do chính máy này xuất: báo lỗi, phần Nhập gói còn dùng được');
  /* kích thước · tối · English · đóng */
  await page.setViewportSize({ width: 480, height: 800 }); await w(300);
  ok(await ev(() => { const b = document.querySelector('#sfSync .sf-modal__body'); return b.scrollWidth <= b.clientWidth + 1; }), '480 px: không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await ev(() => getComputedStyle(document.querySelector('#sfSync .sync__hint')).color);
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(400); await page.click(NAV); await w(300);
  ok(sang !== await ev(() => getComputedStyle(document.querySelector('#sfSync .sync__hint')).color), 'tối: màu lời nhắc đổi');
  await page.keyboard.press('Escape'); await w(150); await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(700); await page.click(NAV); await w(400);
  const en = await page.innerText(M + ' .sync__imp');
  ok(/Import package…/.test(en) && /preview the changes/.test(en) && !/[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i.test(en), 'English: phần Nhập gói không còn chữ Việt');
  await page.setInputFiles(FILE, goi); await w(800);
  ok(await q(M + ' [data-go]') === 1, 'English: bản xem trước vẫn hiện');
  await page.keyboard.press('Escape'); await w(200);
  ok(await q(M) === 0 && !errors.length, 'Esc đóng hộp; không lỗi trang' + (errors.length ? ': ' + errors.join(' | ') : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})();
