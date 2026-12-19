/* 2.2 — ô nhập/chọn/tick/báo lỗi: đủ lớp và trạng thái, chỉ dùng token, cùng chiều cao với nút, báo lỗi có dấu ⚠, chữ gợi ý đủ tương phản, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const all = rd(path.join(r, 'css/components.css')), css = all.slice(all.indexOf('/* ===== 2.2')), body = css.replace(/\/\*[\s\S]*?\*\//g, ''), tok = rd(path.join(r, 'css/tokens.css'));
for (const c of ['.sf-field{', '.sf-label{', '.sf-label--req::after', '.sf-field__hint', '.sf-field__error', '.sf-input', '.sf-select{', '.sf-textarea{', '.sf-input--sm', '.sf-input--lg', '.sf-check{', '.sf-check__input{', '.sf-check-group{'])
  assert(body.includes(c), 'thiếu ' + c);
for (const s of [':hover', ':focus-visible', ':disabled', '[aria-invalid="true"]', ':checked', ':indeterminate', '[type="radio"]', '::placeholder', 'prefers-reduced-motion']) assert(body.includes(s), 'thiếu trạng thái ' + s);
assert(/\.sf-field__error::before\{[^}]*26A0/i.test(body), 'báo lỗi phải có dấu ⚠ (không chỉ dựa vào màu)');
assert(/min-height:36px/.test(body) && /min-height:28px/.test(body) && /min-height:44px/.test(body), 'cùng chiều cao với nút: 28/36/44');
assert(/html\.dark \.sf-input::placeholder/.test(body) && /var\(--text-muted\)/.test(body.slice(body.indexOf('::placeholder'))), 'chữ gợi ý phải đè quy tắc placeholder cũ, dùng --text-muted');
const defined = new Set([...tok.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const m of body.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]), 'biến chưa khai báo: ' + m[1]);
assert(!/#[0-9a-f]{3,8}\b/i.test(body), 'không dùng màu cứng');
/* tương phản qua token, cả hai chế độ */
const blk = sel => { let o = '', i = -1; while ((i = tok.indexOf('\n' + sel + '{', i + 1)) >= 0) o += tok.slice(i, tok.indexOf('\n}', i)) + '\n'; return o; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(blk(':root')), dark = { ...light, ...vars(blk('html.dark')) };
const res = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 6, 'không giải được ' + k); const q = /^var\((--[a-z0-9-]+)\)$/.exec(v); return q ? res(m, q[1], d + 1) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const T = (m, f, b) => ratio(res(m, '--' + f), res(m, '--' + b));
for (const [mode, m] of [['sáng', light], ['tối', dark]]) {
  for (const [f, b] of [['text', 'surface'], ['text-muted', 'surface'], ['text-muted', 'surface-2'], ['danger', 'surface'], ['danger', 'bg'], ['on-primary', 'primary']]) assert(T(m, f, b) >= 4.5, f + '/' + b + ' (' + mode + ')');
  for (const f of ['text-faint', 'danger', 'focus-ring']) assert(T(m, f, 'surface') >= 2.5, 'viền ' + f + ' trên thẻ (' + mode + ') < 2.5');
}
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['sf-input', 'sf-select', 'sf-textarea', 'sf-check__input', 'sf-field__error', 'sf-field__hint', 'sf-label--req', 'aria-invalid="true"', 'role="alert"', 'indeterminate']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
console.log('components-nhap: tất cả test đạt');
