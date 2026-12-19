#!/usr/bin/env node
/* 8.4 — Độ tương phản (WCAG AA): chữ thường ≥ 4.5:1, chữ lớn (≥ 18.66 px đậm hoặc ≥ 24 px) ≥ 3:1, trên các màn Lớp Giáo Lý (6 tab), Sự Kiện, Đăng Ký, và các hộp thoại Đồng bộ / Tài khoản / Kiểm tra máy / hồ sơ học viên; sáng và tối.
 *   NODE_PATH=<nơi-có-playwright> node tools/check-tuong-phan.js [--chi-tiet] */
'use strict';
const { khoiDong } = require('./lib/khoi-dong.js');
let loi = 0; const ok = (c, t) => { if (!c) loi++; console.log((c ? 'OK  ' : 'LỖI ') + t); };
const CT = process.argv.includes('--chi-tiet'), TABS = ['attendance', 'lesson', 'student', 'grade', 'exam', 'schedule'];
const DO = () => {
  const parse = s => { const m = /rgba?\(([^)]+)\)/.exec(s); if (!m) return null; const p = m[1].split(/[ ,\/]+/).filter(Boolean).map(Number); return { r: p[0], g: p[1], b: p[2], a: p.length > 3 ? p[3] : 1 }; };
  const over = (f, b) => ({ r: f.r * f.a + b.r * (1 - f.a), g: f.g * f.a + b.g * (1 - f.a), b: f.b * f.a + b.b * (1 - f.a), a: 1 });
  const lum = c => { const f = v => { v /= 255; return v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4); }; return .2126 * f(c.r) + .7152 * f(c.g) + .0722 * f(c.b); };
  const bgOf = e => { const stack = []; for (let p = e; p; p = p.parentElement) { const c = parse(getComputedStyle(p).backgroundColor); if (c && c.a > 0) { stack.push(c); if (c.a >= 1) break; } } let b = { r: 255, g: 255, b: 255, a: 1 }; if (!stack.length || stack[stack.length - 1].a < 1) b = parse(getComputedStyle(document.documentElement).backgroundColor).a ? parse(getComputedStyle(document.documentElement).backgroundColor) : b; for (let i = stack.length - 1; i >= 0; i--) b = over(stack[i], b); return b; };
  const bad = [], seen = new Set(); let n = 0;
  const roots = [...document.querySelectorAll('.sf-modal.is-open')]; if (!roots.length) roots.push(document.querySelector('.sf-shell'));
  roots.forEach(root => root.querySelectorAll('*').forEach(e => {
    if (!e.offsetWidth || !e.offsetHeight || e.closest('.hidden,[hidden],[aria-hidden=true]') || e.closest('svg,canvas,img')) return;
    if (!([...e.childNodes].some(x => x.nodeType === 3 && x.textContent.trim()))) return;
    if (e.matches(':disabled,[aria-disabled=true]') || e.closest('.sf-btn:disabled')) return;
    const cs = getComputedStyle(e); if (cs.visibility === 'hidden' || parseFloat(cs.opacity) < .05) return;
    let op = 1; for (let p = e; p; p = p.parentElement) op *= parseFloat(getComputedStyle(p).opacity); 
    const fg = parse(cs.color); if (!fg) return; const bg = bgOf(e); const f = over({ ...fg, a: fg.a * op }, bg);
    const L1 = lum(f), L2 = lum(bg), cr = (Math.max(L1, L2) + .05) / (Math.min(L1, L2) + .05);
    const px = parseFloat(cs.fontSize), bold = parseInt(cs.fontWeight, 10) >= 700, big = px >= 24 || (px >= 18.66 && bold), need = big ? 3 : 4.5; n++;
    if (cr < need) { const k = e.tagName.toLowerCase() + '.' + String(e.className).split(' ').filter(Boolean).slice(0, 2).join('.') + ' ' + cs.color + ' / ' + 'rgb(' + [bg.r, bg.g, bg.b].map(Math.round) + ')'; if (!seen.has(k)) { seen.add(k); bad.push(k + ' = ' + cr.toFixed(2) + ' (cần ' + need + ') «' + (e.textContent || '').trim().slice(0, 24) + '»'); } }
  }));
  return { n, bad };
};
(async () => {
  const { browser, page, errors } = await khoiDong({ viewport: { width: 1280, height: 850 } });
  const w = ms => page.waitForTimeout(ms);
  for (const dark of [false, true]) {
    if (dark) { await page.click('[data-shell-act=theme]'); await w(350); }
    const T = dark ? 'tối' : 'sáng', chk = async (nm) => { const r = await page.evaluate(DO); ok(!r.bad.length, T + ': ' + nm + ' — ' + r.n + ' dòng chữ' + (r.bad.length ? '\n      ' + r.bad.slice(0, CT ? 99 : 6).join('\n      ') : '')); };
    await page.click('[data-nav=lop]'); await w(400);
    for (const tb of TABS) { await page.click('[data-gl-subtab="' + tb + '"]'); await w(350); await chk('tab ' + tb); }
    for (const k of ['sukien', 'dangky']) { await page.click('[data-nav=' + k + ']'); await w(500); await chk(k); }
    for (const k of ['dongbo', 'taikhoan', 'maytest']) { await page.click('[data-nav=' + k + ']'); await w(500); await chk('hộp ' + k); await page.keyboard.press('Escape'); await w(350); }
    await page.click('[data-nav=lop]'); await w(300); await page.click('[data-gl-subtab=student]'); await w(400);
    const h = page.locator('#glStudentCard tbody tr').first(); if (await h.count()) { await h.click(); await w(600); await chk('hộp hồ sơ học viên'); await page.keyboard.press('Escape'); await w(350); }
  }
  ok(!errors.length, 'không lỗi trang'); await browser.close(); console.log(loi ? 'CÓ ' + loi + ' LỖI' : 'TẤT CẢ ĐẠT'); process.exit(loi ? 1 : 0);
})().catch(e => { console.error(e); process.exit(1); });
