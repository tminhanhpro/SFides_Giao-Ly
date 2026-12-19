#!/usr/bin/env node
/* 3.1 — Chụp trang mẫu khung app (docs/ux/mau-khung.html): sáng, tối, menu thu gọn, mục khác đang chọn.
 *   NODE_PATH=<nơi-có-playwright> node tools/chup-khung.js <thu-muc-dich>
 * Ảnh đã chốt nằm ở docs/ux/anh-khung/ → so bằng: node tools/so-anh.js docs/ux/anh-khung <thu-muc-dich> */
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2];
if (!dir) { console.error('Cách dùng: node tools/chup-khung.js <thu-muc>'); process.exit(2); }
const MAU = path.join(__dirname, '..', 'docs', 'ux', 'mau-khung.html');
const CASES = [['sang', '?tinh&sang'], ['toi', '?tinh&toi'], ['sang-rail', '?tinh&sang&rail'], ['toi-sukien', '?tinh&toi&muc=sukien'], ['sang-menu', '?tinh&sang&menu'], ['toi-menu', '?tinh&toi&menu']];
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch(), errors = [];
  fs.mkdirSync(dir, { recursive: true });
  for (const [name, q] of CASES) {
    const page = await browser.newPage({ viewport: { width: 1280, height: 720 }, colorScheme: /toi/.test(name) ? 'dark' : 'light', deviceScaleFactor: 1 });
    page.on('pageerror', e => errors.push(name + ': ' + e.message));
    await page.goto('file://' + MAU + q); await page.evaluate(() => document.fonts && document.fonts.ready); await page.waitForTimeout(250);
    await page.screenshot({ path: path.join(dir, name + '.png') }); await page.close();
  }
  await browser.close();
  if (errors.length) { console.error(errors.join('\n')); process.exit(1); }
  console.log('Đã chụp ' + CASES.length + ' ảnh vào ' + dir);
})();
