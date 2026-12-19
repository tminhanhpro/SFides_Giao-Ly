#!/usr/bin/env node
/* 0.3 — So hai thư mục ảnh do chup-anh.js chụp (cùng tên tệp). Dùng chính Chromium của Playwright để đọc điểm ảnh, không cần thư viện thêm.
 *   NODE_PATH=<nơi-có-playwright> node tools/so-anh.js <truoc> <sau> [--nguong 0] [--ra <thu-muc-anh-lech>]
 * In % điểm ảnh khác nhau của từng màn. Vượt --nguong (mặc định 0 = phải giống hệt) hoặc đổi kích thước/thiếu màn → thoát mã 1.
 * Bước chỉ thêm mã nền (không đổi giao diện) phải ra 0%; bước đổi giao diện thì xem ảnh lệch (--ra) để duyệt bằng mắt. */
'use strict';
const fs = require('fs'), path = require('path'), { chromium } = require('playwright');
const a = process.argv.slice(2), opt = k => { const i = a.indexOf(k); return i >= 0 ? a[i + 1] : null; };
const pos = a.filter((x, i) => !x.startsWith('--') && !(i && a[i - 1].startsWith('--')));
const [A, B] = pos, nguong = +(opt('--nguong') || 0), ra = opt('--ra');
if (!A || !B) { console.error('Cách dùng: node tools/so-anh.js <truoc> <sau> [--nguong %] [--ra thu-muc]'); process.exit(2); }
const png = d => fs.existsSync(d) ? fs.readdirSync(d).filter(f => f.endsWith('.png')).sort() : [];
(async () => {
  const fa = png(A), fb = png(B), names = [...new Set([...fa, ...fb])]; let bad = 0;
  if (ra) fs.mkdirSync(ra, { recursive: true });
  const browser = await chromium.launch(), page = await browser.newPage();
  for (const n of names) {
    if (!fa.includes(n) || !fb.includes(n)) { console.log('LỖI ' + n + ': chỉ có ở ' + (fa.includes(n) ? 'bản trước' : 'bản sau')); bad++; continue; }
    const r = await page.evaluate(async ([x, y]) => {
      const load = s => new Promise((ok, no) => { const i = new Image(); i.onload = () => ok(i); i.onerror = no; i.src = 'data:image/png;base64,' + s; });
      const [p, q] = [await load(x), await load(y)];
      if (p.width !== q.width || p.height !== q.height) return { size: [p.width + 'x' + p.height, q.width + 'x' + q.height] };
      const px = i => { const c = document.createElement('canvas'); c.width = i.width; c.height = i.height; const g = c.getContext('2d'); g.drawImage(i, 0, 0); return g.getImageData(0, 0, i.width, i.height); };
      const d1 = px(p), d2 = px(q), out = new ImageData(p.width, p.height); let diff = 0;
      for (let i = 0; i < d1.data.length; i += 4) {
        const dl = Math.abs(d1.data[i] - d2.data[i]) + Math.abs(d1.data[i + 1] - d2.data[i + 1]) + Math.abs(d1.data[i + 2] - d2.data[i + 2]);
        if (dl > 24) { diff++; out.data.set([255, 0, 0, 255], i); } else out.data.set([d2.data[i], d2.data[i + 1], d2.data[i + 2], 70], i);
      }
      const c = document.createElement('canvas'); c.width = p.width; c.height = p.height; c.getContext('2d').putImageData(out, 0, 0);
      return { pct: 100 * diff / (d1.data.length / 4), img: c.toDataURL('image/png').split(',')[1] };
    }, [fs.readFileSync(path.join(A, n)).toString('base64'), fs.readFileSync(path.join(B, n)).toString('base64')]);
    if (r.size) { console.log('KHÁC KÍCH THƯỚC ' + n + ': ' + r.size.join(' → ')); bad++; continue; }
    const ok = r.pct <= nguong; if (!ok) bad++;
    console.log((ok ? 'OK   ' : 'LỆCH ') + n.padEnd(22) + r.pct.toFixed(2) + '%');
    if (ra && r.pct > 0) fs.writeFileSync(path.join(ra, n), Buffer.from(r.img, 'base64'));
  }
  await browser.close();
  console.log(bad ? bad + '/' + names.length + ' màn không đạt (ngưỡng ' + nguong + '%)' : 'Tất cả ' + names.length + ' màn đạt (ngưỡng ' + nguong + '%)');
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
