/* 2.1 — nút dùng chung: đủ kiểu/cỡ/trạng thái, chỉ dùng token đã khai báo, chữ/nền đạt ≥ 4.5 ở cả sáng và tối, đã nối vào app, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const css = rd(path.join(r, 'css/components.css')), tok = rd(path.join(r, 'css/tokens.css')), body = css.replace(/\/\*[\s\S]*?\*\//g, '');
for (const c of ['.sf-btn', '.sf-btn--primary', '.sf-btn--secondary', '.sf-btn--danger', '.sf-btn--danger-soft', '.sf-btn--ghost', '.sf-btn--sm', '.sf-btn--lg', '.sf-btn--icon', '.sf-btn--block', '.sf-btn.is-loading'])
  assert(body.includes(c + '{') || body.includes(c + ' {') || body.includes(c + ','), 'thiếu ' + c);
for (const s of ['.sf-btn:hover', '.sf-btn:active', '.sf-btn:focus-visible', '.sf-btn:disabled', '[aria-disabled="true"]', '@keyframes sf-spin', 'prefers-reduced-motion']) assert(body.includes(s), 'thiếu trạng thái ' + s);
assert(/min-height:28px/.test(body) && /min-height:36px/.test(body) && /min-height:44px/.test(body), 'cỡ 28/36/44');
const defined = new Set([...tok.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const m of body.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]) || m[1].startsWith('--_'), 'biến chưa khai báo: ' + m[1]);
assert(!/#[0-9a-f]{3,8}\b/i.test(body), 'components.css không được dùng màu cứng, chỉ token');

/* tương phản: giải token theo từng chế độ (như test paleta) */
const blk = sel => { let o = '', i = -1; while ((i = tok.indexOf('\n' + sel + '{', i + 1)) >= 0) o += tok.slice(i, tok.indexOf('\n}', i)) + '\n'; return o; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(blk(':root')), dark = { ...light, ...vars(blk('html.dark')) };
const res = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 6, 'không giải được ' + k); const q = /^var\((--[a-z0-9-]+)\)$/.exec(v); return q ? res(m, q[1], d + 1) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const PAIRS = [['on-primary', 'primary'], ['on-primary', 'primary-hover'], ['on-danger', 'danger-solid'], ['on-danger', 'danger-solid-hover'], ['text', 'surface'], ['text', 'surface-muted'], ['primary-text', 'surface'], ['primary-text', 'surface-muted'], ['danger', 'danger-soft'], ['text-muted', 'surface']];
for (const [mode, m] of [['sáng', light], ['tối', dark]]) for (const [f, b] of PAIRS) assert(ratio(res(m, '--' + f), res(m, '--' + b)) >= 4.5, f + '/' + b + ' (' + mode + ') < 4.5');
/* viền nút phụ (--text-faint) phải nhìn thấy được trên thẻ: ≥ 2.5 ở cả hai chế độ */
for (const [mode, m] of [['sáng', light], ['tối', dark]]) assert(ratio(res(m, '--text-faint'), res(m, '--surface')) >= 2.5, 'viền nút phụ quá mờ (' + mode + ')');

const idx = rd(path.join(r, 'index.html')), tpl = rd(path.join(__dirname, '../tools/index.template.html'));
for (const t of [idx, tpl]) assert(t.includes('css/components.css') && t.indexOf('css/dark-fix.css') < t.indexOf('css/components.css') && t.indexOf('vendor/tailwind.css') < t.indexOf('css/components.css'), 'components.css nạp sau tailwind và dark-fix');
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['sf-btn--primary', 'sf-btn--secondary', 'sf-btn--danger', 'sf-btn--ghost', 'sf-btn--icon', 'sf-btn--lg', 'is-loading', 'disabled']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
assert(!/class="[^"]*\bsf-btn--icon\b[^"]*"(?![^>]*aria-label)[^>]*>/.test(mau), 'nút chỉ icon phải có aria-label');
console.log('components-nut: tất cả test đạt');
