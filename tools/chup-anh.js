#!/usr/bin/env node
/* 0.3 — Chụp ảnh các màn hình chính để so "trước / sau" khi đổi giao diện.
 *   NODE_PATH=<nơi-có-playwright> node tools/chup-anh.js <thu-muc-dich> [--toi] [--rong 900] [--cao 900]
 * --toi: bật chế độ tối (class "dark" trên <html>; từ bước 1.4 dùng nút đổi chế độ thật).
 * Màn chụp: caidat, khoa, dangnhap, lop, sukien, sukien-chitiet, dangky, taikhoan. Tên tệp ổn định → so được với so-anh.js. */
'use strict';
const fs = require('fs'), path = require('path');
const { khoiDong } = require('./lib/khoi-dong.js');
const a = process.argv.slice(2), val = (k, d) => { const i = a.indexOf(k); return i >= 0 ? +a[i + 1] : d; };
const dir = a.find(x => !x.startsWith('--') && isNaN(+x)); if (!dir) { console.error('Cách dùng: node tools/chup-anh.js <thu-muc> [--toi] [--rong N] [--cao N]'); process.exit(2); }
const toi = a.includes('--toi'), W = val('--rong', 1280), H = val('--cao', 900);
fs.mkdirSync(dir, { recursive: true });

(async () => {
  const done = [], ghi = async (page, ten) => {
    if (toi) await page.evaluate(() => document.documentElement.classList.add('dark'));
    await page.evaluate(() => document.querySelectorAll('#sfKey [data-key]').forEach(e => { e.style.visibility = 'hidden'; })); /* khóa khôi phục ngẫu nhiên mỗi lần → che để ảnh ổn định */
    await page.evaluate(() => document.fonts && document.fonts.ready); await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(dir, ten + '.png'), fullPage: true }); done.push(ten);
  };
  const { browser, page, errors } = await khoiDong({ viewport: { width: W, height: H }, colorScheme: toi ? 'dark' : 'light', onLogin: true,
    onState: async (n, p) => { await ghi(p, { setup: 'caidat', key: 'khoa', login: 'dangnhap' }[n]); } });
  const tab = async k => { await page.click('[data-nav="' + k + '"]'); await page.waitForTimeout(500); };
  await tab('lop'); await ghi(page, 'lop');
  await tab('sukien'); await ghi(page, 'sukien');
  const card = page.locator('.sk-card[data-sk-id]').first();
  if (await card.count()) { await card.click(); await page.waitForTimeout(600); await ghi(page, 'sukien-chitiet'); }
  await tab('dangky'); await ghi(page, 'dangky');
  if (await page.locator('[data-nav="taikhoan"]:visible').count()) { await page.click('[data-nav="taikhoan"]'); await page.waitForTimeout(400); await ghi(page, 'taikhoan'); }
  await browser.close();
  console.log('Đã chụp ' + done.length + ' màn vào ' + dir + ': ' + done.join(', ') + (errors.length ? '\nLỖI trang: ' + errors.join(' | ') : ''));
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
