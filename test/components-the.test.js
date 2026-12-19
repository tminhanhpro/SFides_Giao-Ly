/* 2.3 — thẻ, bảng, huy hiệu: đủ lớp và trạng thái, chỉ dùng token, hàng xen màu + đầu bảng cố định, huy hiệu đạt tương phản ≥ 4.5 ở cả sáng và tối, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const all = rd(path.join(r, 'css/components.css')), css = all.slice(all.indexOf('/* ===== 2.3')), body = css.replace(/\/\*[\s\S]*?\*\//g, ''), tok = rd(path.join(r, 'css/tokens.css'));
assert(all.includes('/* ===== 2.3'), 'thiếu khối 2.3');
for (const c of ['.sf-card{', '.sf-card__header{', '.sf-card__title{', '.sf-card__actions{', '.sf-card__body{', '.sf-card__footer{', '.sf-card--flat', '.sf-card--flush', '.sf-card--interactive', '.sf-card--selected',
  '.sf-table-wrap{', '.sf-table{', '.sf-table--compact', '.sf-table--sticky', '.sf-table--striped', '.sf-table--clickable', '.sf-table .sf-num', '.sf-table .sf-actions', 'tr.is-selected',
  '.sf-badge{', '.sf-badge--sm', '.sf-badge--neutral', '.sf-badge--primary', '.sf-badge--success', '.sf-badge--warning', '.sf-badge--danger', '.sf-badge--info', '.sf-badge--accent', '.sf-badge--dot', '.sf-badge--solid'])
  assert(body.includes(c), 'thiếu ' + c);
for (const s of [':hover', ':focus-visible', 'nth-child(even)', 'position:sticky', 'top:0', 'overflow:auto', '--sf-table-h', 'prefers-reduced-motion', 'tabular-nums']) assert(body.includes(s), 'thiếu ' + s);
assert(/\.sf-table--sticky thead th\{[^}]*position:sticky/.test(body), 'đầu bảng cố định phải dùng position:sticky trên th');
assert(/border-collapse:separate/.test(body), 'bảng sticky cần border-collapse:separate (viền không bị trôi khi cuộn)');
assert(!/#[0-9a-f]{3,8}\b/i.test(body), 'không dùng màu cứng, chỉ token');
const defined = new Set([...tok.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const m of body.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]) || m[1].startsWith('--_') || m[1] === '--sf-table-h', 'biến chưa khai báo: ' + m[1]);
/* mọi màu huy hiệu có đủ 3 biến cục bộ */
for (const k of ['neutral', 'primary', 'success', 'warning', 'danger', 'info', 'accent']) assert(new RegExp('\\.sf-badge--' + k + '\\{[^}]*--_bg:[^}]*--_fg:[^}]*--_dot:').test(body), 'huy hiệu ' + k + ' thiếu --_bg/--_fg/--_dot');
/* tương phản qua token, cả hai chế độ */
const blk = sel => { let o = '', i = -1; while ((i = tok.indexOf('\n' + sel + '{', i + 1)) >= 0) o += tok.slice(i, tok.indexOf('\n}', i)) + '\n'; return o; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(blk(':root')), dark = { ...light, ...vars(blk('html.dark')) };
const res = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 6, 'không giải được ' + k); const q = /^var\((--[a-z0-9-]+)\)$/.exec(v); return q ? res(m, q[1], d + 1) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const T = (m, f, b) => ratio(res(m, '--' + f), res(m, '--' + b));
const PAIRS = [['text', 'surface'], ['text', 'surface-2'], ['text', 'primary-soft'], ['text', 'surface-muted'], ['primary-text', 'primary-soft'], ['success', 'success-soft'], ['warning', 'warning-soft'], ['danger', 'danger-soft'], ['info', 'info-soft'], ['accent', 'accent-soft'],
  ['on-primary', 'primary'], ['on-danger', 'danger-solid']];
for (const [mode, m] of [['sáng', light], ['tối', dark]]) {
  for (const [f, b] of PAIRS) assert(T(m, f, b) >= 4.5, f + '/' + b + ' (' + mode + ') = ' + T(m, f, b).toFixed(2) + ' < 4.5');
  /* hàng xen màu phải nhìn ra được nhưng không chói: nền hàng chẵn khác nền hàng lẻ */
  assert(res(m, '--surface-2') !== res(m, '--surface'), 'hàng xen màu trùng nền (' + mode + ')');
  assert(T(m, 'border', 'surface') >= 1.1, 'viền thẻ quá mờ (' + mode + ')');
}
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['id="mau-the"', 'sf-card__header', 'sf-card--interactive', 'sf-table--striped', 'sf-table--sticky', 'sf-table--clickable', 'sf-table-wrap', 'is-selected', 'sf-badge--success', 'sf-badge--warning', 'sf-badge--danger', 'sf-badge--solid', 'sf-badge--dot']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
console.log('components-the: tất cả test đạt');
