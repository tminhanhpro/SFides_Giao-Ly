#!/usr/bin/env node
/* 0.2 — Khóa giao diện: mọi id, data-*, tên hàm window.* và nút của bản gốc phải còn nguyên sau mỗi bước đổi giao diện.
 *   node tools/ui-lock.js --tinh     chỉ quét mã nguồn (nhanh, không cần trình duyệt)
 *   node tools/ui-lock.js            quét mã nguồn + mở app thật (cần NODE_PATH có playwright)
 *   node tools/ui-lock.js --ghi      ghi lại bản khóa mới (chỉ dùng khi chủ ý chấp nhận thay đổi)
 * Đối chiếu: cái có trong bản khóa mà nay mất → LỖI (thoát mã 1). Cái mới thêm → chỉ liệt kê. */
'use strict';
const fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), r = path.join(root, 'src', 'renderer'), LOCK = path.join(__dirname, 'ui-lock.json');

function files() {
  const out = [path.join(__dirname, 'index.template.html'), path.join(r, 'views', 'giaoly.html')];
  const walk = d => fs.readdirSync(d, { withFileTypes: true }).forEach(e => {
    const p = path.join(d, e.name);
    if (e.isDirectory()) walk(p); else if (/\.js$/.test(e.name) && e.name !== 'schema.js') out.push(p);
  });
  walk(path.join(r, 'js')); out.push(path.join(root, 'src', 'main', 'main.js'), path.join(root, 'src', 'main', 'preload.js'));
  return out;
}
const add = (m, k) => m.add(k);
function quet() {
  const S = { ids: new Set(), idRefs: new Set(), dataAttrs: new Set(), dataPairs: new Set(), windowFns: new Set(), inlineHandlers: new Set() };
  for (const f of files()) {
    const t = fs.readFileSync(f, 'utf8'); let m;
    for (m of t.matchAll(/\bid\s*=\s*\\?["']([A-Za-z_][\w\-:.]*)\\?["']/g)) add(S.ids, m[1]);
    for (m of t.matchAll(/getElementById\(\s*['"]([A-Za-z_][\w\-:.]*)['"]/g)) add(S.idRefs, m[1]);
    for (m of t.matchAll(/\bdata-([a-z][a-z0-9\-]*)(?=[\s=>\]\\"'\/])/g)) add(S.dataAttrs, m[1]);
    for (m of t.matchAll(/\.dataset\.([A-Za-z]\w*)/g)) add(S.dataAttrs, 'dataset:' + m[1]);
    for (m of t.matchAll(/\bdata-([a-z][a-z0-9\-]*)\s*=\s*\\?["']([^"'\\+<>{}$ ]+)\\?["']/g)) add(S.dataPairs, m[1] + '=' + m[2]);
    for (m of t.matchAll(/\bwindow\.([A-Za-z_$][\w$]*)\s*=(?!=)/g)) add(S.windowFns, m[1]);
    for (m of t.matchAll(/\bwindow\[\s*['"]([^'"]+)['"]\s*\]\s*=(?!=)/g)) add(S.windowFns, m[1]);
    for (m of t.matchAll(/\bon(?:click|change|input|submit|keydown|keyup|blur|focus)\s*=\s*\\?"([A-Za-z_$][\w$.]*)\(/g)) add(S.inlineHandlers, m[1]);
  }
  const o = {}; for (const k of Object.keys(S)) o[k] = [...S[k]].sort(); return o;
}

async function chayThat() {
  const { khoiDong } = require('./lib/khoi-dong.js'), R = {};
  const snap = async name => R[name] = await page0.evaluate(() => {
    const vis = e => !!(e.offsetWidth || e.offsetHeight || e.getClientRects().length);
    const ids = [...document.querySelectorAll('[id]')].map(e => e.id);
    const da = new Set(); document.querySelectorAll('*').forEach(e => [...e.attributes].forEach(a => { if (a.name.startsWith('data-')) da.add(a.name.slice(5)); }));
    const nut = [...document.querySelectorAll('button, [role=button], input[type=button], input[type=submit]')];
    return { ids: [...new Set(ids)].sort(), dataAttrs: [...da].sort(), nut: nut.length, nutHien: nut.filter(vis).length };
  });
  let page0;
  const { browser, page } = await khoiDong({ onLogin: true, onState: async (n, p) => { page0 = p; if (n === 'setup' || n === 'login') await snap(n === 'setup' ? 'caidat' : 'dangnhap'); if (n === 'key') await snap('khoa'); } });
  page0 = page;
  for (const tab of ['lop', 'sukien', 'dangky']) {
    await page.click('[data-nav="' + tab + '"]'); await page.waitForTimeout(500); await snap('tab-' + tab);
  }
  await browser.close(); return R;
}
const lech = (goc, nay) => { const g = new Set(goc || []), n = new Set(nay || []); return { mat: [...g].filter(x => !n.has(x)), moi: [...n].filter(x => !g.has(x)) }; };

(async () => {
  const arg = process.argv.slice(2), tinh = arg.includes('--tinh'), ghi = arg.includes('--ghi');
  const hien = { tinh: quet() };
  if (!tinh) hien.chay = await chayThat();
  if (ghi) {
    const cu = fs.existsSync(LOCK) ? JSON.parse(fs.readFileSync(LOCK, 'utf8')) : {};
    fs.writeFileSync(LOCK, JSON.stringify({ ngay: new Date().toISOString().slice(0, 10), tinh: hien.tinh, chay: hien.chay || cu.chay }, null, 1) + '\n');
    console.log('Đã ghi ' + path.relative(root, LOCK) + ' — ' + Object.entries(hien.tinh).map(([k, v]) => k + ' ' + v.length).join(' · ')); return;
  }
  const goc = JSON.parse(fs.readFileSync(LOCK, 'utf8')); let bad = 0, moi = 0;
  for (const k of Object.keys(goc.tinh)) { const d = lech(goc.tinh[k], hien.tinh[k]); bad += d.mat.length; moi += d.moi.length;
    if (d.mat.length) console.log('LỖI mất ' + k + ': ' + d.mat.join(', ')); }
  if (hien.chay) for (const s of Object.keys(goc.chay)) {
    const a = goc.chay[s], b = hien.chay[s]; if (!b) { console.log('LỖI không còn màn ' + s); bad++; continue; }
    for (const k of ['ids', 'dataAttrs']) { const d = lech(a[k], b[k]); bad += d.mat.length; moi += d.moi.length; if (d.mat.length) console.log('LỖI [' + s + '] mất ' + k + ': ' + d.mat.join(', ')); }
    if (b.nut < a.nut) { console.log('LỖI [' + s + '] số nút ' + b.nut + ' < ' + a.nut); bad++; }
  }
  console.log((bad ? 'KHÔNG KHỚP: ' + bad + ' mục bị mất' : 'KHỚP 100% với bản khóa') + (moi ? ' · ' + moi + ' mục mới thêm (hợp lệ)' : ''));
  process.exit(bad ? 1 : 0);
})().catch(e => { console.error(e); process.exit(2); });
