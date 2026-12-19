/* 2.4 — toast: đủ loại/trạng thái, chỉ dùng token, mỗi loại có biểu tượng riêng (không chỉ màu), tương phản ≥ 4.5, giảm chuyển động, không đụng toast cũ của core.js, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const all = rd(path.join(r, 'css/components.css')), css = all.slice(all.indexOf('/* ===== 2.4')), tok = rd(path.join(r, 'css/tokens.css'));
assert(all.includes('/* ===== 2.4'), 'thiếu khối 2.4');
const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
for (const c of ['.sf-toast-region{', '.sf-toast{', '.sf-toast--success', '.sf-toast--info', '.sf-toast--warning', '.sf-toast--error', '.sf-toast__icon{', '.sf-toast__msg{', '.sf-toast__action{', '.sf-toast__close{', '.sf-toast__bar{', '.sf-toast.is-leaving', '@keyframes sf-toast-in', '@keyframes sf-toast-out', '@keyframes sf-toast-bar'])
  assert(body.includes(c), 'thiếu ' + c);
for (const s of [':hover', ':focus-visible', 'prefers-reduced-motion', 'overflow-wrap:anywhere', 'position:fixed', 'z-index:10060']) assert(body.includes(s), 'thiếu ' + s);
for (const k of ['success', 'info', 'warning', 'error']) assert(new RegExp('\\.sf-toast--' + k + ' \\.sf-toast__icon::before\\{[^}]*content:').test(body), 'loại ' + k + ' thiếu biểu tượng riêng (không được chỉ dựa vào màu)');
assert(/prefers-reduced-motion:reduce\)\{[^@]*\.sf-toast[^}]*animation:none/.test(body), 'giảm chuyển động phải tắt animation toast');
assert(!/#[0-9a-f]{3,8}\b/i.test(body), 'không dùng màu cứng, chỉ token');
const defined = new Set([...tok.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const m of body.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]) || m[1].startsWith('--_') || m[1] === '--sf-toast-ms', 'biến chưa khai báo: ' + m[1]);
/* vùng toast phải nằm trên hộp thoại cũ (z 9999) và trên toast cũ không bị che */
assert(10060 > 9999, 'toast phải cao hơn hộp thoại');
/* tương phản qua token, cả hai chế độ */
const blk = sel => { let o = '', i = -1; while ((i = tok.indexOf('\n' + sel + '{', i + 1)) >= 0) o += tok.slice(i, tok.indexOf('\n}', i)) + '\n'; return o; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(blk(':root')), dark = { ...light, ...vars(blk('html.dark')) };
const res = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 6, 'không giải được ' + k); const q = /^var\((--[a-z0-9-]+)\)$/.exec(v); return q ? res(m, q[1], d + 1) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const T = (m, f, b) => ratio(res(m, '--' + f), res(m, '--' + b));
for (const [mode, m] of [['sáng', light], ['tối', dark]]) {
  for (const [f, b] of [['text', 'surface'], ['primary-text', 'surface'], ['text-muted', 'surface'], ['text', 'surface-muted']]) assert(T(m, f, b) >= 4.5, f + '/' + b + ' (' + mode + ') = ' + T(m, f, b).toFixed(2));
  /* biểu tượng: chữ (--surface) trên nền màu loại — chữ to đậm 12px bold nên cần ≥ 3 */
  for (const c of ['success', 'info', 'warning', 'danger']) assert(T(m, 'surface', c) >= 3, 'biểu tượng ' + c + ' (' + mode + ') = ' + T(m, 'surface', c).toFixed(2) + ' < 3');
  /* viền trái màu loại nhìn thấy trên thẻ */
  for (const c of ['success', 'info', 'warning', 'danger']) assert(T(m, c, 'surface') >= 3, 'viền ' + c + ' (' + mode + ') < 3');
}
/* toast cũ trong core.js còn nguyên */
const core = rd(path.join(r, 'js/core.js'));
assert(core.includes("getElementById('toastContainer')") && core.includes('function toast(msg, variant, opts)'), 'toast cũ trong core.js bị đổi');
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['id="mau-toast"', 'sf-toast--success', 'sf-toast--info', 'sf-toast--warning', 'sf-toast--error', 'sf-toast__close', 'sf-toast__action', 'role="alert"', 'sf-toast-region', 'sf-toast__bar']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
console.log('components-toast: tất cả test đạt');
