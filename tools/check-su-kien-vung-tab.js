#!/usr/bin/env node
/* 7.3g — Sự Kiện › vùng tab chi tiết (#skDetailPane): đang tải, lỗi từng tab + Thử lại, ngoại lệ, tải nối tiếp khi đổi tab nhanh, mở đôi, tối, 600 px, English.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-su-kien-vung-tab.js */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const w = ms => page.waitForTimeout(ms);
  await page.evaluate(async () => { const t = new Date(); t.setHours(8, 0, 0, 0);
    await SFIDES.db.client.from('giao_ly_su_kien').insert({ ten: 'Trại Vùng Tab', loai: 'cam_trai', trang_thai: 'dang_dien_ra', thoi_gian_bat_dau: t.toISOString() }); SFIDES.db.flush(); });
  await page.reload(); await w(900); if (await page.locator('#sfLogin').count()) await dangNhap(page);
  await page.click('[data-nav="sukien"]'); await w(1200);
  const q = s => page.locator(s).count(), P = '#skDetailPane';
  /* mock: bảng nào → kiểu (err | slow:<ms> | throw), gỡ bằng clear */
  await page.evaluate(() => {
    const c = SFIDES.db.client, o = c.from; window.__from = o; window.__mock = {}; window.__calls = {};
    const chain = p => new Proxy(function () {}, { get: (t, k) => k === 'then' ? (f, r) => p().then(f, r) : () => chain(p) });
    c.from = function (t) {
      window.__calls[t] = (window.__calls[t] || 0) + 1;
      const m = window.__mock[t], x = o.apply(c, arguments);
      if (!m) return x;
      if (m === 'throw') throw new Error('ngoại lệ giả');
      if (m === 'err') x.select = () => chain(() => Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } }));
      if (m === 'errone') x.select = () => chain(() => Promise.resolve({ data: null, error: { message: 'lỗi giả ' + t } }));
      if (String(m).startsWith('slow:')) { const real = x.select; x.select = function () { const r = real.apply(x, arguments); return chain(() => new Promise(res => setTimeout(res, +String(m).slice(5))).then(() => r)); }; }
      return x;
    };
  });
  const mock = (t, v) => page.evaluate(([t, v]) => { if (v) window.__mock[t] = v; else delete window.__mock[t]; }, [t, v]);
  const tab = async k => { await page.click('[data-sk-tab="' + k + '"]'); };
  await page.locator('article.sk-card', { hasText: 'Trại Vùng Tab' }).click(); await w(1200);
  ok(await q(P + ' .sk-ov') === 1 && await page.getAttribute(P, 'aria-busy') === null, 'vào chi tiết: tab Tổng Quan vẽ xong, không còn aria-busy');
  /* đang tải */
  await mock('giao_ly_su_kien_chuong_trinh', 'slow:1200'); await tab('agenda'); await w(300);
  ok(await q(P + ' .sf-state--compact.sk-pane-load[role=status]') === 1 && /Đang tải…/.test(await page.textContent(P)) && await page.getAttribute(P, 'aria-busy') === 'true', 'đang tải: sf-state + role=status, vùng aria-busy=true');
  await w(1300);
  ok(await q(P + ' .sk-agc') === 1 && await q(P + ' .sk-pane-load') === 0 && await page.getAttribute(P, 'aria-busy') === null, 'tải xong: thẻ Chương Trình, hết trạng thái tải, hết aria-busy');
  await mock('giao_ly_su_kien_chuong_trinh', null);
  /* lỗi từng tab + Thử lại */
  const loiTab = async (k, bang, re, tenTab) => {
    await tab('overview'); await w(500); await mock(bang, 'err'); await tab(k); await w(700);
    ok(await q(P + ' .sf-state--error.sk-pane-err[role=alert]') === 1 && re.test(await page.textContent(P)) && await q('#skPaneRetry') === 1, tenTab + ': lỗi tải → sf-state--error + Thử lại (không giả làm "trống")');
  };
  await loiTab('agenda', 'giao_ly_su_kien_chuong_trinh', /Không tải được Chương Trình: lỗi giả giao_ly_su_kien_chuong_trinh/, 'Chương Trình');
  ok(!/Chưa có chương trình chi tiết/.test(await page.textContent(P)), 'Chương Trình lỗi không hiện "Chưa có chương trình"');
  await mock('giao_ly_su_kien_chuong_trinh', null);
  await page.click('#skPaneRetry'); await w(900);
  ok(await q(P + ' .sk-agc') === 1 && await q(P + ' .sk-pane-err') === 0 && await page.evaluate(() => document.activeElement.id) === 'skDetailPane', 'Thử lại: vẽ được Chương Trình, tiêu điểm về vùng tab');
  await loiTab('overview', 'giao_ly_su_kien_thong_bao_log', /Không tải được Tổng Quan/, 'Tổng Quan');
  await mock('giao_ly_su_kien_thong_bao_log', null);
  await loiTab('kanban', 'giao_ly_su_kien_task', /Không tải được bảng Phân Công/, 'Phân Công');
  await mock('giao_ly_su_kien_task', null);
  await loiTab('roster', 'giao_ly_su_kien_thanh_vien', /Tải roster thất bại: lỗi giả/, 'Thành Viên');
  /* ngoại lệ bất ngờ */
  await mock('giao_ly_su_kien_thanh_vien', 'throw'); await page.click('#skPaneRetry'); await w(800);
  ok(await q(P + ' .sk-pane-err') === 1 && /Không tải được nội dung: ngoại lệ giả/.test(await page.textContent(P)) && await q(P + ' .sk-pane-load') === 0, 'ngoại lệ bất ngờ → báo trong vùng tab, không kẹt ở "Đang tải…"');
  await mock('giao_ly_su_kien_thanh_vien', null); await page.click('#skPaneRetry'); await w(1000);
  ok(await q(P + ' .sk-ro') === 1 && await q(P + ' .sk-pane-err') === 0, 'Thử lại sau khi hết lỗi: tab Thành Viên vẽ lại');
  /* đổi tab nhanh: tab chậm không ghi đè tab mới */
  await tab('overview'); await w(500); await mock('giao_ly_su_kien_thanh_vien', 'slow:1500');
  await tab('roster'); await w(150); await tab('agenda'); await w(2600);
  ok(await q(P + ' .sk-agc') === 1 && await q(P + ' .sk-ro') === 0 && await page.getAttribute('[data-sk-tab="agenda"]', 'aria-selected') === 'true', 'đổi tab nhanh: cuối cùng vùng tab là Chương Trình, tab Thành Viên chậm không ghi đè');
  await mock('giao_ly_su_kien_thanh_vien', null);
  /* tối + 600 px + English trên khối lỗi */
  await mock('giao_ly_su_kien_chuong_trinh', 'err'); await tab('overview'); await w(400); await tab('agenda'); await w(700);
  await page.setViewportSize({ width: 600, height: 800 }); await w(300);
  ok(await page.evaluate(() => { const e = document.getElementById('skDetailView'); return e.scrollWidth <= e.clientWidth + 1; }), '600 px: khối lỗi không tràn ngang');
  await page.setViewportSize({ width: 1280, height: 900 }); await w(200);
  const sang = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-pane-err')).color);
  await page.click('[data-theme-now]'); await w(400);
  const toi = await page.evaluate(() => getComputedStyle(document.querySelector('.sk-pane-err')).color);
  ok(sang !== toi, 'chế độ tối đổi màu khối lỗi ' + sang + ' → ' + toi);
  await page.click('[data-theme-now]'); await w(300);
  await page.click('[data-shell-lang]'); await w(700);
  const en = await page.evaluate(() => ({ e: document.querySelector('.sk-pane-err .sf-state__text').textContent.trim(), b: document.getElementById('skPaneRetry').textContent.trim() }));
  ok(en.e === 'Could not load the Program: lỗi giả giao_ly_su_kien_chuong_trinh'.replace('lỗi giả giao_ly_su_kien_chuong_trinh', en.e.split(': ')[1]) && /^Could not load the Program: /.test(en.e) && en.b === 'Try again', 'English: ' + JSON.stringify(en));
  await mock('giao_ly_su_kien_chuong_trinh', 'slow:1500'); await tab('overview'); await w(300); await tab('agenda'); await w(300);
  ok(/Loading…/.test(await page.textContent(P + ' .sk-pane-load')), 'English: "Loading…"');
  await w(1500); await mock('giao_ly_su_kien_chuong_trinh', null);
  await page.click('[data-shell-lang]'); await w(500);
  /* mở đôi + lỗi mở chi tiết */
  await page.click('#skBtnBack'); await w(700);
  await page.evaluate(() => { window.__calls = {}; });
  await page.evaluate(() => { const a = document.querySelector('article.sk-card'); a.click(); a.click(); }); await w(1500);
  ok(await page.evaluate(() => window.__calls['giao_ly_su_kien']) === 1 && await q('#skDetailView:not(.hidden)') === 1, 'bấm đôi thẻ → chỉ truy vấn mở chi tiết 1 lần');
  await page.click('#skBtnBack'); await w(700);
  await mock('giao_ly_su_kien', 'errone');
  await page.evaluate(() => { document.querySelector('article.sk-card').click(); }); await w(700);
  ok(await q('#skDetailView:not(.hidden)') === 0 && await q('#skListView:not(.hidden)') === 1 && /Could not load the activity|Không tải được hoạt động/.test(await page.textContent('body')), 'lỗi mở chi tiết → toast, vẫn ở danh sách');
  await mock('giao_ly_su_kien', null);
  await page.evaluate(() => { document.querySelector('article.sk-card').click(); }); await w(1200);
  ok(await q('#skDetailView:not(.hidden)') === 1, 'sau lỗi, mở lại được (không kẹt cờ _opening)');
  await page.evaluate(() => { SFIDES.db.client.from = window.__from; });
  await page.click('#skBtnBack'); await w(600);
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
