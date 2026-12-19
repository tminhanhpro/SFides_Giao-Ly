#!/usr/bin/env node
/* 8.5 — Chuyển cảnh nhẹ: đổi mục menu và đổi tab con có hiệu ứng hiện dần (chỉ opacity/transform), xong thì chữ rõ hẳn (không kẹt nửa trong);
 * "giảm chuyển động" của Windows (emulate reduced-motion) và máy yếu (html.sf-lite) → mọi hiệu ứng gần như tức thì; không có hiệu ứng lặp vô hạn nào chạy khi đứng yên.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-chuyen-canh.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const NHE = ['opacity', 'transform', 'offset', 'easing', 'composite', 'computedOffset'];
(async () => {
  const { browser, page, errors } = await khoiDong({ viewport: { width: 1280, height: 850 } });
  const w = ms => page.waitForTimeout(ms);
  const dau = () => page.evaluate(() => { const c = document.querySelector('.sf-content'), p = document.querySelector('#glStudentCard'); const ms = e => e ? parseFloat(getComputedStyle(e).animationDuration) * (/ms$/.test(getComputedStyle(e).animationDuration) ? 1 : 1000) : null; return { cls: c.className, cn: getComputedStyle(c).animationName, cd: ms(c), pn: p && getComputedStyle(p).animationName, pd: ms(p) }; });
  /* 1. bình thường */
  await page.click('[data-nav=sukien]'); await w(30);
  const bay = await page.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.classList.contains('sf-content')).map(a => a.effect.getKeyframes().flatMap(k => Object.keys(k)).filter(k => !['offset', 'easing', 'composite', 'computedOffset'].includes(k))));
  ok(bay.length >= 1 && bay.every(l => l.every(k => ['opacity', 'transform'].includes(k))), 'đổi mục menu: có hiệu ứng, chỉ dùng opacity/transform ' + JSON.stringify(bay[0]));
  await w(400);
  const xong = await page.evaluate(() => { const c = getComputedStyle(document.querySelector('.sf-content')); return c.opacity === '1' && (c.transform === 'none' || c.transform === 'matrix(1, 0, 0, 1, 0, 0)'); });
  ok(xong, 'sau ~0,2 giây vùng nội dung rõ hẳn, không kẹt nửa trong');
  await page.click('[data-nav=lop]'); await w(300); await page.click('[data-gl-subtab=attendance]'); await w(300);
  await page.click('[data-gl-subtab=student]'); await w(30);
  const tab = await page.evaluate(() => document.getAnimations().filter(a => a.effect && a.effect.target && a.effect.target.id === 'glStudentCard').length);
  ok(tab >= 1, 'đổi tab con: thẻ vừa hiện có hiệu ứng'); await w(400);
  ok(await page.evaluate(() => getComputedStyle(document.querySelector('#glStudentCard')).opacity === '1'), 'tab con xong hiệu ứng: rõ hẳn');
  const lap = await page.evaluate(() => document.getAnimations().filter(a => a.playState === 'running' && a.effect.getComputedTiming().iterations === Infinity).map(a => (a.effect.target.className || a.effect.target.tagName) + '').slice(0, 5));
  ok(!lap.length, 'đứng yên: không có hiệu ứng lặp vô hạn đang chạy' + (lap.length ? ' ' + JSON.stringify(lap) : ''));
  /* 2. giảm chuyển động */
  await page.emulateMedia({ reducedMotion: 'reduce' }); await w(100);
  await page.click('[data-nav=sukien]'); await w(30); await page.click('[data-nav=lop]'); await w(30);
  let d = await dau(); ok(d.cd !== null && d.cd < 1, 'giảm chuyển động: hiệu ứng nội dung ' + d.cd + ' ms (≈ tức thì)');
  await page.click('[data-gl-subtab=grade]'); await page.click('[data-gl-subtab=student]'); d = await dau();
  ok(d.pd !== null && d.pd < 1, 'giảm chuyển động: hiệu ứng tab con ' + d.pd + ' ms');
  const hs = await page.evaluate(() => { const e = document.querySelector('.sf-btn'); return parseFloat(getComputedStyle(e).transitionDuration) * 1000; });
  ok(hs < 1, 'giảm chuyển động: nút bấm không chuyển màu từ từ (' + hs + ' ms)');
  await page.emulateMedia({ reducedMotion: 'no-preference' }); await w(100);
  /* 3. máy yếu */
  await page.evaluate(() => document.documentElement.classList.add('sf-lite')); await w(50);
  await page.click('[data-nav=sukien]'); await w(30); d = await dau();
  ok(d.cd !== null && d.cd < 1, 'máy yếu (sf-lite): hiệu ứng nội dung ' + d.cd + ' ms (≈ tức thì)');
  await page.evaluate(() => document.documentElement.classList.remove('sf-lite'));
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
