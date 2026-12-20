#!/usr/bin/env node
/* 3.1 — Kiểm hành vi khung app trên trang mẫu (docs/ux/mau-khung.html): chọn mục, báo onNavigate, bàn phím, thu gọn, ẩn mục, không tràn ngang ở 900 px.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-khung.js */
'use strict';
const path = require('path'), assert = require('assert');
const MAU = path.join(__dirname, '..', 'docs', 'ux', 'mau-khung.html');
(async () => {
  const { chromium } = require('playwright'), browser = await chromium.launch(), errors = [];
  const page = await browser.newPage({ viewport: { width: 900, height: 700 } });
  page.on('pageerror', e => errors.push(e.message));
  await page.goto('file://' + MAU + '?tinh&sang'); await page.waitForTimeout(200);
  let n = 0; const ok = m => console.log('OK  ' + (++n) + '. ' + m);
  /* 1. 8 mục đúng thứ tự plan (gồm baoloi ở cuối), mục đầu đang chọn */
  const keys = await page.$$eval('.sf-nav__item', b => b.map(x => x.dataset.nav));
  assert.deepStrictEqual(keys, ['lop', 'sukien', 'dangky', 'soho', 'dongbo', 'taikhoan', 'maytest', 'baoloi']); ok('8 mục menu đúng thứ tự');
  assert.strictEqual(await page.$$eval('[aria-current="page"]', e => e.length), 1); ok('đúng 1 mục đang chọn');
  /* 2. bấm mục → đổi mục đang chọn + gọi onNavigate(key, true) */
  await page.evaluate(() => { window.__nav = []; mauShell.onNavigate((k, u) => __nav.push([k, u])); });
  await page.click('[data-nav="dangky"]');
  assert.strictEqual(await page.getAttribute('[data-nav="dangky"]', 'aria-current'), 'page');
  assert.strictEqual(await page.getAttribute('[data-nav="lop"]', 'aria-current'), null);
  assert.deepStrictEqual(await page.evaluate(() => __nav), [['dangky', true]]); ok('bấm mục → đổi chọn + onNavigate');
  /* 3. setActive bằng mã không gọi onNavigate */
  await page.evaluate(() => mauShell.setActive('soho'));
  assert.strictEqual((await page.evaluate(() => __nav)).length, 1); ok('setActive không phát onNavigate');
  /* 4. bàn phím: mũi tên xuống / Home / End */
  await page.focus('[data-nav="lop"]'); await page.keyboard.press('ArrowDown');
  assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.nav), 'sukien');
  await page.keyboard.press('End'); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.nav), 'baoloi');
  await page.keyboard.press('ArrowDown'); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.nav), 'lop');
  await page.keyboard.press('ArrowUp'); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.nav), 'baoloi'); ok('phím ↑ ↓ Home End chạy vòng');
  /* 5. thu gọn / mở */
  const w = () => page.$eval('.sf-side', e => Math.round(e.getBoundingClientRect().width));
  const full = await page.evaluate(() => parseInt(getComputedStyle(document.documentElement).getPropertyValue('--sidebar-w'), 10)); /* độ rộng đầy đủ lấy từ token --sidebar-w (nguồn duy nhất) */
  assert.ok(full >= 200 && full <= 320, 'token --sidebar-w hợp lý: ' + full); assert.strictEqual(await w(), full);
  await page.click('[data-shell-toggle]'); await page.waitForTimeout(50);
  assert.strictEqual(await w(), 64); assert.strictEqual(await page.getAttribute('[data-shell-toggle]', 'aria-expanded'), 'false');
  await page.click('[data-shell-toggle]'); assert.strictEqual(await w(), full); ok('thu gọn ' + full + ' ↔ 64 px, aria-expanded đúng');
  /* 6. ẩn mục + huy hiệu */
  await page.evaluate(() => { mauShell.setVisible('taikhoan', false); mauShell.setBadge('dangky', 0); });
  assert.strictEqual(await page.isVisible('[data-nav="taikhoan"]'), false);
  assert.strictEqual(await page.$('[data-nav="dangky"] .sf-nav__badge'), null); ok('ẩn mục, xóa huy hiệu');
  /* 7. avatar chữ cái đầu, không tràn ngang ở 900 px */
  assert.strictEqual(await page.$eval('.sf-top__avatar', e => e.textContent), 'NA');
  assert.strictEqual(await page.evaluate(() => document.documentElement.scrollWidth <= innerWidth), true); ok('avatar "NA", không tràn ngang ở 900 px');
  /* 8. menu người dùng: mở/đóng bằng bấm, Esc, bấm ra ngoài; chọn mục → onUserAction; phím mũi tên */
  const open = () => page.$eval('.sf-menu', e => !e.hidden);
  assert.strictEqual(await open(), false);
  await page.click('[data-shell-user]'); assert.strictEqual(await open(), true);
  assert.strictEqual(await page.getAttribute('[data-shell-user]', 'aria-expanded'), 'true');
  await page.keyboard.press('Escape'); await page.focus('[data-shell-user]'); await page.keyboard.press('ArrowDown');
  assert.strictEqual(await open(), true); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.shellAct), 'password');
  await page.keyboard.press('ArrowDown'); assert.strictEqual(await page.evaluate(() => document.activeElement.dataset.shellAct), 'logout');
  await page.keyboard.press('Escape'); assert.strictEqual(await open(), false);
  assert.strictEqual(await page.evaluate(() => document.activeElement.hasAttribute('data-shell-user')), true);
  await page.click('[data-shell-user]'); await page.click('main, .sf-main', { position: { x: 20, y: 300 } });
  assert.strictEqual(await open(), false);
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]');
  assert.strictEqual(await open(), false); assert.deepStrictEqual(await page.evaluate(() => window.__act), ['logout']); ok('menu người dùng: bấm / Esc / ra ngoài / ↑↓ / chọn mục');
  /* 9. chỗ đặt nút ngôn ngữ có sẵn */
  assert.strictEqual(await page.$$eval('[data-shell-lang]', e => e.length), 1); ok('có chỗ đặt nút ngôn ngữ');
  await browser.close();
  assert.deepStrictEqual(errors, [], 'lỗi trang: ' + errors.join('; '));
  console.log('check-khung: ' + n + ' bước đạt');
})().catch(e => { console.error('LỖI ' + (e && e.message)); process.exit(1); });
