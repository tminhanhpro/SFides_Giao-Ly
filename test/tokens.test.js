/* 1.1 — token thiết kế: đủ nhóm, nối vào index.html, không có biến dùng mà chưa khai báo. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), css = fs.readFileSync(path.join(r, 'css/tokens.css'), 'utf8');
const defined = new Set([...css.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const k of ['--fs-xs', '--fs-sm', '--fs-md', '--fs-lg', '--fs-xl', '--sp-1', '--sp-8', '--radius-sm', '--radius-lg', '--radius-full', '--shadow-1', '--shadow-3', '--sidebar-w', '--topbar-h', '--dur-base'])
  assert(defined.has(k), 'thiếu token ' + k);
assert(/--fs-xs:\s*\.75rem/.test(css) && /--fs-sm:\s*\.875rem/.test(css) && /--fs-md:\s*1rem/.test(css) && /--fs-lg:\s*1\.25rem/.test(css) && /--fs-xl:\s*1\.75rem/.test(css), 'cỡ chữ phải là 12/14/16/20/28 px');
for (const m of css.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]), 'biến dùng mà chưa khai báo: ' + m[1]);
for (const f of [path.join(__dirname, '../tools/index.template.html'), path.join(r, 'index.html')]) assert(fs.readFileSync(f, 'utf8').includes('href="css/tokens.css"'), 'chưa nối tokens.css: ' + f);
assert(fs.readFileSync(path.join(r, 'index.html'), 'utf8').indexOf('css/tokens.css') < fs.readFileSync(path.join(r, 'index.html'), 'utf8').indexOf('css/goc.css'), 'tokens.css phải nạp trước goc.css');
console.log('tokens: tất cả test đạt');
