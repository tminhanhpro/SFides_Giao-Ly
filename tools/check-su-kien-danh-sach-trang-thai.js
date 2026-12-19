#!/usr/bin/env node
/* 7.1d — Sự Kiện › danh sách: đang tải, rỗng (chưa có / không khớp lọc), lỗi + Thử lại, lỗi sĩ số, tối, 600 px, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-danh-sach-trang-thai.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  const q = s => page.locator(s).count(), L = '#skListView';
  await page.evaluate(() => {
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
  const vao = async () => { await page.click('[data-nav="sukien"]'); await w(1000); };
  /* chưa có hoạt động nào (xoá mềm tất cả nếu app mẫu có sẵn) */
  await page.evaluate(async () => { const c = SFIDES.db.client; const r = await c.from('giao_ly_su_kien').select('id'); for (const x of (r.data || [])) await c.from('giao_ly_su_kien').update({ is_deleted: true }).eq('id', x.id); SFIDES.db.flush(); });
  await vao();
  ok(await q(L + ' .sf-state--empty.sk-list-empty') === 1 && /Chưa có hoạt động nào\./.test(await page.textContent(L + ' .sk-list-empty')) && await q('#skEmptyCreate') === 1, 'rỗng hẳn: sf-state--empty "Chưa có hoạt động nào." + nút Tạo (quản lý)');
  ok(await q('#skFilterBar') === 1 && await page.getAttribute(L, 'aria-busy') === null, 'thanh lọc còn, hết aria-busy');
  await page.click('#skEmptyCreate'); await w(500);
  ok(await q('#skEventModal') === 1, 'nút Tạo ở trạng thái rỗng mở hộp Tạo Hoạt Động');
  await page.keyboard.press('Escape'); await w(300);
  if (await q('#skEventModal')) await page.evaluate(() => document.querySelector('#skEventModal [data-sk-close]').click());
  await w(300);
  /* có dữ liệu + lọc không khớp */
  await page.evaluate(async () => { const t = new Date(); t.setHours(8, 0, 0, 0);
    await SFIDES.db.client.from('giao_ly_su_kien').insert({ ten: 'Trại Trạng Thái', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }); SFIDES.db.flush(); });
  await page.click('[data-nav="giaoly"]').catch(() => {}); await w(300); await vao();
  ok(await q('article.sk-card') === 1, 'có dữ liệu: 1 thẻ hoạt động');
  await page.fill('#skFilterQ', 'zzzkhongco'); await w(300);
  ok(await q(L + ' .sk-list-empty') === 1 && /khớp bộ lọc/.test(await page.textContent(L + ' .sk-list-empty')) && await q('#skEmptyCreate') === 0 && await q('#skEmptyClear') === 1, 'lọc không khớp: chữ riêng + nút Xóa lọc (không có nút Tạo)');
  await page.click('#skEmptyClear'); await w(300);
  ok(await q('article.sk-card') === 1 && await page.inputValue('#skFilterQ') === '', 'Xóa lọc ở khối rỗng: khôi phục danh sách, ô tìm trống');
  /* đang tải */
  await mock('giao_ly_su_kien', 'slow:1200'); await page.click('[data-nav="giaoly"]').catch(() => {}); await vao(); await page.evaluate(() => { document.getElementById('skBtnBack') });
  await page.evaluate(() => window.gxSuKienEnter(document.getElementById('glSukienSection'))); await w(300);
  ok(await q(L + ' .sf-state--compact.sk-list-load[role=status]') === 1 && await page.getAttribute(L, 'aria-busy') === 'true' && /Đang tải danh sách hoạt động…/.test(await page.textContent(L)), 'đang tải: sf-state + role=status + aria-busy');
  await w(1400); await mock('giao_ly_su_kien', null);
  ok(await q('.sk-list-load') === 0 && await q('article.sk-card') >= 1 && await page.getAttribute(L, 'aria-busy') === null, 'tải xong: thẻ hiện, hết trạng thái tải (mock chậm không lọc is_deleted nên có thể >1 thẻ)');
  /* lỗi + Thử lại */
  await mock('giao_ly_su_kien', 'err'); await page.evaluate(() => window.gxSuKienEnter(document.getElementById('glSukienSection'))); await w(800);
  ok(await q(L + ' .sf-state--error.sk-list-err[role=alert]') === 1 && /Không tải được danh sách hoạt động: lỗi giả giao_ly_su_kien/.test(await page.textContent(L)) && await q('#skListRetry') === 1, 'lỗi tải → sf-state--error + Thử lại');
  ok(!/Chưa có hoạt động nào/.test(await page.textContent(L)) && await q('#skFilterBar') === 0 && await q('#skBtnCreate') === 1, 'lỗi không giả làm "chưa có hoạt động"; còn nút Tạo, ẩn thanh lọc');
  await mock('giao_ly_su_kien', null); await page.click('#skListRetry'); await w(900);
  ok(await q('article.sk-card') === 1 && await q('.sk-list-err') === 0, 'Thử lại: vẽ lại danh sách');
  /* ngoại lệ bất ngờ */
  await mock('giao_ly_su_kien', 'throw'); await page.evaluate(() => window.gxSuKienEnter(document.getElementById('glSukienSection'))).catch(() => {}); await w(800);
  ok(await q('.sk-list-err') === 1 && /ngoại lệ giả/.test(await page.textContent(L)) && await q('.sk-list-load') === 0, 'ngoại lệ bất ngờ → khối lỗi, không kẹt ở "Đang tải…"');
  await mock('giao_ly_su_kien', null);
  /* lỗi sĩ số */
  await mock('giao_ly_su_kien_thanh_vien', 'err'); await page.click('#skListRetry'); await w(900);
  ok(await q('article.sk-card') === 1 && /Chưa tải được sĩ số/.test(await page.textContent('.sk-card__count')) && await q('.sk-card .sk-bar') === 0, 'lỗi đếm sĩ số: thẻ ghi "Chưa tải được sĩ số", không vẽ 0%');
  await mock('giao_ly_su_kien_thanh_vien', null);
  /* gọi chồng: lần cũ không ghi đè */
  await mock('giao_ly_su_kien', 'slow:900');
  await page.evaluate(() => { const r = document.getElementById('glSukienSection'); window.gxSuKienEnter(r); setTimeout(() => { window.__mock = {}; window.gxSuKienEnter(r); }, 100); }); await w(2200);
  ok(await q('article.sk-card') === 1 && await q('.sk-list-load') === 0, 'vào hai lần liên tiếp: chỉ vẽ lần cuối, không kẹt');
  /* 600 px, tối, English */
  await mock('giao_ly_su_kien', 'err'); await page.evaluate(() => window.gxSuKienEnter(document.getElementById('glSukienSection'))); await w(700);
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const e = document.getElementById('skListView'); return e.scrollWidth <= e.clientWidth + 1; }), '600 px: khối lỗi không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-list-err')).backgroundColor);
  await page.click('[data-theme-now]'); await w(400);
  const toi = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-list-err')).backgroundColor);
  ok(sang !== toi, 'chế độ tối đổi nền khối lỗi ' + sang + ' → ' + toi);
  await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ e: document.querySelector('.sk-list-err .sf-state__text').textContent.trim(), b: document.getElementById('skListRetry').textContent.trim() }));
  ok(/^Could not load the activity list: /.test(en.e) && en.b === 'Try again', 'English: ' + JSON.stringify(en));
  await mock('giao_ly_su_kien', null); await page.click('#skListRetry'); await w(900);
  await page.fill('#skFilterQ', 'zzz'); await w(300);
  ok(/No activity matches the filter\./.test(await page.textContent('.sk-list-empty')) && /Clear filter|Clear filters/i.test(await page.textContent('#skEmptyClear')), 'English: khối rỗng do lọc');
  await page.click('[data-shell-lang]'); await w(500);
  ok(errors.length === 0, 'không có lỗi JS/console: ' + JSON.stringify(errors.slice(0, 3)));
  await browser.close();
  console.log(loi ? '\n' + loi + ' LỖI' : '\nTẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
