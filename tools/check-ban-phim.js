#!/usr/bin/env node
/* 8.3 — Bàn phím: Tab đầu tiên rơi vào "Chuyển tới nội dung chính" (Enter đưa focus vào vùng nội dung); Alt+1…Alt+7 mở các mục menu; mũi tên đổi tab con;
 * Enter mở hồ sơ ở hàng học viên, Esc đóng hộp thoại và trả focus về hàng; Tab trong hộp thoại không thoát ra ngoài; mọi ô bấm được trên màn Lớp Giáo Lý đều có viền focus thấy được (sáng + tối).
 *   NODE_PATH=<nơi-có-playwright> node tools/check-ban-phim.js */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
(async () => {
  const { browser, page, errors } = await khoiDong({ viewport: { width: 1280, height: 850 } });
  const w = ms => page.waitForTimeout(ms), act = () => page.evaluate(() => { const e = document.activeElement; return e ? { tag: e.tagName, cls: String(e.className), id: e.id, nav: e.getAttribute('data-nav'), sub: e.getAttribute('data-gl-subtab'), txt: (e.textContent || '').trim().slice(0, 40), inMain: !!e.closest('.sf-main'), inModal: !!e.closest('.sf-modal') } : null; });
  /* skip link */
  await page.evaluate(() => { document.activeElement && document.activeElement.blur(); getSelection().removeAllRanges(); getSelection().collapse(document.body, 0); }); /* như vừa mở app: điểm bắt đầu Tab ở đầu trang */
  await page.keyboard.press('Tab'); await w(150);
  let a = await act();
  ok(a && /sf-skip/.test(a.cls), 'Tab đầu tiên rơi vào liên kết "Chuyển tới nội dung chính" (' + (a && a.cls) + ')');
  const vis = await page.evaluate(() => { const r = document.querySelector('.sf-skip').getBoundingClientRect(); return r.top >= 0 && r.bottom > 0 && r.left >= 0; });
  ok(vis, 'liên kết bỏ qua hiện rõ trong cửa sổ khi đang focus');
  await page.keyboard.press('Enter'); await w(150); a = await act();
  ok(await page.evaluate(() => document.activeElement === document.querySelector('.sf-main')), 'Enter trên liên kết đưa focus vào vùng nội dung chính');
  /* Alt+số */
  const items = await page.evaluate(() => [...document.querySelectorAll('[data-nav]')].filter(e => !e.hidden && e.offsetWidth).map(e => e.getAttribute('data-nav')));
  for (let i = 0; i < Math.min(3, items.length); i++) {
    await page.keyboard.press('Alt+Digit' + (i + 1)); await w(500);
    const cur = await page.evaluate(() => { const c = document.querySelector('[data-nav][aria-current=page]'); return c && c.getAttribute('data-nav'); });
    if (i < 3 && ['lop', 'sukien', 'dangky'].includes(items[i])) ok(cur === items[i], 'Alt+' + (i + 1) + ' mở mục "' + items[i] + '" (đang ở: ' + cur + ')');
  }
  const ks = await page.evaluate(() => [...document.querySelectorAll('[data-nav]')].filter(e => !e.hidden).map(e => e.getAttribute('aria-keyshortcuts')).join(','));
  ok(/^Alt\+1,Alt\+2,Alt\+3/.test(ks), 'mục menu khai báo aria-keyshortcuts: ' + ks);
  /* tab con */
  await page.keyboard.press('Alt+Digit1'); await w(500); await page.focus('[data-gl-subtab=attendance]'); await page.keyboard.press('ArrowRight'); await w(300);
  const st = await page.evaluate(() => { const e = document.querySelector('[data-gl-subtab][aria-selected=true]'); return e && e.getAttribute('data-gl-subtab'); });
  ok(st === 'lesson', 'ArrowRight chuyển sang tab con kế (' + st + ')');
  await page.keyboard.press('End'); await w(300);
  ok((await page.evaluate(() => document.querySelector('[data-gl-subtab][aria-selected=true]').getAttribute('data-gl-subtab'))) === 'schedule', 'End về tab con cuối');
  /* hàng học viên: Enter mở hồ sơ, Esc đóng, focus về hàng */
  await page.click('[data-gl-subtab=student]'); await w(400);
  await page.focus('#glStudentCard tbody tr'); await page.keyboard.press('Enter'); await w(600);
  const mo = await page.evaluate(() => !!document.querySelector('.sf-modal.is-open'));
  ok(mo, 'Enter ở hàng học viên mở hộp thoại hồ sơ');
  if (mo) {
    const seen = new Set(); let thoat = false;
    for (let i = 0; i < 40; i++) { await page.keyboard.press('Tab'); const x = await act(); if (x && !x.inModal) thoat = true; seen.add(x && x.tag + x.id + x.txt); }
    ok(!thoat, 'Tab 40 lần trong hộp thoại không thoát ra ngoài (' + seen.size + ' ô khác nhau)');
    await page.keyboard.press('Shift+Tab'); const y = await act(); ok(y && y.inModal, 'Shift+Tab cũng ở trong hộp thoại');
    await page.keyboard.press('Escape'); await w(500);
    ok(!(await page.evaluate(() => !!document.querySelector('.sf-modal.is-open'))), 'Esc đóng hộp thoại');
    const back = await page.evaluate(() => { const e = document.activeElement; return !!e && !e.closest('.sf-modal') && e !== document.body; });
    ok(back, 'Sau Esc, focus trở về màn hình phía sau (không mất vào <body>)');
  }
  /* viền focus thấy được ở mọi ô bấm trên màn Lớp Giáo Lý, sáng và tối */
  for (const dark of [false, true]) {
    if (dark) { await page.click('[data-shell-act=theme]'); await w(300); }
    await page.keyboard.press('Alt+Digit1'); await w(400); await page.click('[data-gl-subtab=student]'); await w(400);
    await page.focus('.sf-skip'); const xau = [];
    for (let i = 0; i < 70; i++) {
      await page.keyboard.press('Tab');
      const r = await page.evaluate(() => { const e = document.activeElement; if (!e || e === document.body) return null; const cs = getComputedStyle(e), r = e.getBoundingClientRect(); if (!r.width) return null;
        const co = cs.outlineStyle !== 'none' && parseFloat(cs.outlineWidth) >= 1.5 && cs.outlineColor !== 'rgba(0, 0, 0, 0)', sh = cs.boxShadow !== 'none'; return { ok: co || sh, n: e.tagName + '.' + String(e.className).split(' ')[0] + '#' + e.id, type: e.type }; });
      if (r && !r.ok) xau.push(r.n);
    }
    ok(!xau.length, 'viền focus thấy được ở 70 ô Tab đầu' + (dark ? ' (tối)' : ' (sáng)') + (xau.length ? ': ' + [...new Set(xau)].slice(0, 6).join(', ') : ''));
  }
  ok(!errors.length, 'không lỗi trang' + (errors.length ? ': ' + errors[0] : ''));
  await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
