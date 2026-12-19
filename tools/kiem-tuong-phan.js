#!/usr/bin/env node
/* 1.5 — Quét tương phản chữ/nền trong app THẬT (mọi màn, mọi hộp thoại mở được bằng cách bấm nút).
 *   NODE_PATH=<nơi-có-playwright> node tools/kiem-tuong-phan.js [dark|light] [--json]
 * Với mỗi phần tử có chữ (hoặc ô nhập): tính màu chữ và màu nền thật (cộng dồn các lớp nền trong suốt),
 * báo cặp có tỉ lệ < 4.5 (chữ lớn/đậm: < 3). Nền là ảnh/gradient thì bỏ qua (chỉ đếm). Thoát mã 1 nếu còn lỗi. */
'use strict';
const { khoiDong, dangNhap } = require('./lib/khoi-dong.js');
const mode = process.argv.includes('light') ? 'light' : 'dark', asJson = process.argv.includes('--json');

const QUET = () => {
  const cv = document.createElement('canvas').getContext('2d');
  const parse = s => { cv.fillStyle = '#000'; cv.fillStyle = s; const v = cv.fillStyle;
    if (v[0] === '#') return [1, 3, 5].map(i => parseInt(v.slice(i, i + 2), 16)).concat(1);
    const m = v.match(/[\d.]+/g).map(Number); return [m[0], m[1], m[2], m[3] === undefined ? 1 : m[3]]; };
  const over = (f, b) => { const a = f[3]; return [0, 1, 2].map(i => f[i] * a + b[i] * (1 - a)).concat(1); };
  const lum = c => { const v = c.slice(0, 3).map(x => x / 255).map(x => x <= .03928 ? x / 12.92 : Math.pow((x + .055) / 1.055, 2.4)); return .2126 * v[0] + .7152 * v[1] + .0722 * v[2]; };
  const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
  const vis = e => { const r = e.getBoundingClientRect(); if (!r.width || !r.height) return false; for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n); if (s.display === 'none' || s.visibility === 'hidden' || +s.opacity === 0) return false; } return true; };
  const bgOf = e => { const stack = []; let grad = false;
    for (let n = e; n && n.nodeType === 1; n = n.parentElement) { const s = getComputedStyle(n);
      if (s.backgroundImage !== 'none') { grad = true; break; }
      const c = parse(s.backgroundColor); if (c[3] > 0) { stack.push(c); if (c[3] === 1) break; } }
    let base = parse(getComputedStyle(document.body).backgroundColor); if (base[3] < 1) base = [255, 255, 255, 1];
    if (!stack.length || stack[stack.length - 1][3] < 1) stack.push(base);
    let c = stack.pop(); while (stack.length) c = over(stack.pop(), c); return { c, grad }; };
  const out = {}, cls = e => (typeof e.className === 'string' ? e.className : '').split(/\s+/).filter(x => x && !/^(h-|w-|p[xytblr]?-|m[xytblr]?-|gap-|flex|items-|justify-|rounded|text-\[?\d|font-|shadow|border$|inline|block|grid|truncate|whitespace)/.test(x)).slice(0, 5).join('.');
  for (const e of document.body.querySelectorAll('*')) {
    if (/^(SCRIPT|STYLE|SVG|PATH|IMG|CANVAS|NOSCRIPT)$/i.test(e.tagName) || e.closest('svg')) continue;
    const isInput = /^(INPUT|SELECT|TEXTAREA)$/.test(e.tagName) && !['checkbox', 'radio', 'hidden', 'file', 'button', 'submit', 'color'].includes(e.type);
    const own = [...e.childNodes].some(n => n.nodeType === 3 && n.textContent.trim());
    if (!own && !(isInput && (e.value || e.placeholder))) continue;
    if (!vis(e)) continue;
    const s = getComputedStyle(e), { c: bg, grad } = bgOf(e);
    if (grad) { out['(nền ảnh/gradient)'] = out['(nền ảnh/gradient)'] || { n: 0 }; out['(nền ảnh/gradient)'].n++; continue; }
    const fg = over(parse(s.color), bg), big = parseFloat(s.fontSize) >= 24 || (parseFloat(s.fontSize) >= 18.66 && +s.fontWeight >= 700);
    const r = ratio(fg, bg), need = big ? 3 : 4.5; if (r >= need) continue;
    const txt = (e.value || e.textContent || e.placeholder || '').trim().replace(/\s+/g, ' ').slice(0, 28);
    const k = e.tagName.toLowerCase() + '.' + cls(e) + ' | chữ ' + s.color + ' / nền rgb(' + bg.slice(0, 3).map(Math.round) + ')';
    (out[k] = out[k] || { n: 0, r: +r.toFixed(2), need, txt }).n++;
  }
  return out;
};

(async () => {
  const R = await khoiDong({ colorScheme: mode, onLogin: true, onState: async () => {} }), page = R.page, all = {};
  const gom = async (where) => { const o = await page.evaluate(QUET); for (const [k, v] of Object.entries(o)) { const key = k; if (!all[key]) all[key] = { ...v, where: new Set(), n: 0 }; all[key].n += v.n; all[key].where.add(where); } };
  const baseline = async () => { await page.reload(); await page.waitForTimeout(700); if (await page.locator('#sfLogin').count()) await dangNhap(page); };
  /* màn đăng nhập (khoiDong đã đăng xuất→đăng nhập lại, nên quét lúc đang ở app rồi đăng xuất để quét màn đăng nhập) */
  await page.click('[data-shell-user]'); await page.click('[data-shell-act="logout"]'); await page.waitForTimeout(600); await gom('đăng nhập');
  await page.click('#sfRecoverLink'); await page.waitForTimeout(300); await gom('khôi phục khẩn cấp');
  await baseline(); await gom('trang chính');
  const sections = ['lop', 'sukien', 'dangky'];
  for (const sec of sections) {
    await baseline(); await page.click('[data-nav="' + sec + '"]'); await page.waitForTimeout(500); await gom('tab ' + sec);
    const labels = await page.evaluate(() => [...document.querySelectorAll('button')].filter(b => b.offsetWidth && !/Đăng xuất|Xóa|Delete/i.test(b.textContent) && b.id !== 'sfThemeBtn').map((b, i) => i));
    for (const i of labels) {
      await baseline(); await page.click('[data-nav="' + sec + '"]'); await page.waitForTimeout(300);
      const ok = await page.evaluate(i => { const b = [...document.querySelectorAll('button')].filter(b => b.offsetWidth && !/Đăng xuất|Xóa|Delete/i.test(b.textContent) && b.id !== 'sfThemeBtn')[i]; if (!b) return null; const t = b.textContent.trim().slice(0, 24) || b.id; b.click(); return t; }, i);
      if (!ok) continue; await page.waitForTimeout(350); await gom(sec + ' ▸ ' + ok);
    }
  }
  await R.browser.close();
  const rows = Object.entries(all).filter(([k]) => !k.startsWith('(')).map(([k, v]) => ({ k, ...v, where: [...v.where].slice(0, 3).join('; ') })).sort((a, b) => b.n - a.n);
  if (asJson) console.log(JSON.stringify(rows, null, 1));
  else { for (const r of rows) console.log(r.n + '× ' + r.r + '/' + r.need + '  ' + r.k + '  «' + r.txt + '»  @ ' + r.where); console.log('\nChế độ ' + mode + ': ' + rows.length + ' nhóm lỗi tương phản' + (R.errors.length ? ' · lỗi JS: ' + R.errors.join(' | ') : '')); }
  process.exit(rows.length ? 1 : 0);
})();
