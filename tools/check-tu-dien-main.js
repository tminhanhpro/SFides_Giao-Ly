#!/usr/bin/env node
/* 4.6.3 — nút 🌐 báo ngôn ngữ cho tiến trình chính (menu, hộp thoại hệ thống) qua window.sfLang.  NODE_PATH=<nơi-có-playwright> node tools/check-tu-dien-main.js
 * Trên trình duyệt không có cầu nối nên dùng bản giả; phần menu thật kiểm bằng test/i18n-main.test.js và (cần Electron) thử tay. */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0;
const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong();
  const btn = '[data-shell-lang]', q = f => page.evaluate(f), calls = () => q(() => window.__sfLang.slice());
  ok(await q(() => typeof window.sfLang) === 'undefined', 'trên trình duyệt không có cầu nối sfLang (không báo lỗi)');
  await q(() => { window.sfLang = Object.freeze({ set: l => { (window.__sfLang = window.__sfLang || []).push(l); } }); });
  await page.click(btn); await page.waitForTimeout(300);
  ok(JSON.stringify(await calls()) === '["en"]', 'bấm 🌐 → báo "en" đúng một lần: ' + JSON.stringify(await calls()));
  await page.click(btn); await page.waitForTimeout(300);
  ok(JSON.stringify(await calls()) === '["en","vi"]', 'bấm lại → báo "vi": ' + JSON.stringify(await calls()));
  await page.click(btn); await page.waitForTimeout(300);
  await q(() => window.dispatchEvent(new Event('beforeprint'))); await q(() => window.dispatchEvent(new Event('afterprint')));
  const c = await calls();
  ok(c[c.length - 1] === 'en' && c.every(x => x === 'en' || x === 'vi'), 'in ấn không báo sai ngôn ngữ (vẫn "en"): ' + JSON.stringify(c));
  await q(() => { window.sfLang = { set() { throw new Error('IPC hỏng'); } }; });
  await page.click(btn); await page.waitForTimeout(300);
  ok(await q(() => document.documentElement.lang) === 'vi' && await page.locator(btn).isVisible(), 'cầu nối lỗi thì giao diện vẫn đổi ngôn ngữ bình thường');
  ok(!errors.length, 'không lỗi trang ' + errors.join(' | '));
  await browser.close(); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
