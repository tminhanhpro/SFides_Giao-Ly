#!/usr/bin/env node
/* 2.7 — Chụp ảnh từng nhóm thành phần trên trang mẫu (docs/ux/mau-thanh-phan.html) ở cả hai chế độ, để so "trước / sau" khi sửa components.css / tokens.css.
 *   NODE_PATH=<nơi-có-playwright> node tools/chup-mau.js <thu-muc-dich> [--rong 1000]
 * Ra: <thu-muc-dich>/sang/<nhom>.png và <thu-muc-dich>/toi/<nhom>.png (mỗi nhóm = một mục <h2 id="mau-…"> của trang mẫu; tên tệp bỏ tiền tố "mau-").
 * Trang mở ở chế độ tĩnh (?tinh) nên ảnh giống hệt nhau giữa các lần chụp. Ảnh gốc đã chốt nằm ở docs/ux/anh-mau/ → so bằng so-anh.js:
 *   node tools/chup-mau.js test-output/mau
 *   node tools/so-anh.js docs/ux/anh-mau/sang test-output/mau/sang --ra test-output/lech-mau-sang
 *   node tools/so-anh.js docs/ux/anh-mau/toi  test-output/mau/toi  --ra test-output/lech-mau-toi
 * Sửa CSS có chủ ý (đổi giao diện) → xem ảnh lệch bằng mắt, đồng ý thì chép ảnh mới đè lên docs/ux/anh-mau/. */
'use strict';
const fs = require('fs'), path = require('path');
const a = process.argv.slice(2), dir = a.find(x => !x.startsWith('--') && isNaN(+x));
if (!dir) { console.error('Cách dùng: node tools/chup-mau.js <thu-muc> [--rong N]'); process.exit(2); }
const iw = a.indexOf('--rong'), W = iw >= 0 ? +a[iw + 1] : 1000;
const MAU = path.join(__dirname, '..', 'docs', 'ux', 'mau-thanh-phan.html');

(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch(), errors = [], done = [];
  for (const [mode, q] of [['sang', '?tinh&sang'], ['toi', '?tinh&toi']]) {
    const page = await browser.newPage({ viewport: { width: W, height: 900 }, colorScheme: mode === 'toi' ? 'dark' : 'light', deviceScaleFactor: 1 });
    page.on('pageerror', e => errors.push(e.message));
    await page.goto('file://' + MAU + q); await page.evaluate(() => document.fonts && document.fonts.ready); await page.waitForTimeout(250);
    const out = path.join(dir, mode); fs.mkdirSync(out, { recursive: true });
    /* mỗi nhóm = từ đầu <h2> này đến đầu <h2> kế (hoặc hết trang) */
    const cuts = await page.evaluate(() => {
      const hs = [...document.querySelectorAll('h2[id^="mau-"]')], H = document.documentElement.scrollHeight, top = e => e.getBoundingClientRect().top + scrollY;
      return hs.map((h, i) => ({ id: h.id.replace(/^mau-/, ''), y: Math.floor(top(h)) - 8, end: i + 1 < hs.length ? Math.floor(top(hs[i + 1])) - 8 : H }));
    });
    for (const c of cuts) {
      await page.screenshot({ path: path.join(out, c.id + '.png'), fullPage: true, clip: { x: 0, y: c.y, width: W, height: Math.max(40, c.end - c.y) } });
      done.push(mode + '/' + c.id);
    }
    await page.close();
  }
  await browser.close();
  console.log('Đã chụp ' + done.length + ' ảnh vào ' + dir + (errors.length ? '\nLỖI trang: ' + errors.join(' | ') : ''));
  process.exit(errors.length ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
