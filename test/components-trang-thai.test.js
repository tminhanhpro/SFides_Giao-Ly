/* 2.6 — trạng thái rỗng / đang tải / lỗi + khung chờ + thanh báo: đủ lớp, chỉ dùng token, mỗi loại thanh báo có biểu tượng riêng, tương phản ≥ 4.5, giảm chuyển động, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const all = rd(path.join(r, 'css/components.css')), css = all.slice(all.indexOf('/* ===== 2.6')), tok = rd(path.join(r, 'css/tokens.css'));
assert(all.includes('/* ===== 2.6'), 'thiếu khối 2.6');
const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
for (const c of ['.sf-state{', '.sf-state--compact', '.sf-state__icon{', '.sf-state__title{', '.sf-state__text{', '.sf-state__actions{', '.sf-state--error', '.sf-state--loading',
  '.sf-spinner{', '.sf-spinner--sm', '.sf-spinner--lg', '.sf-skeleton{', '.sf-skeleton--text', '.sf-skeleton--title', '.sf-skeleton--circle', '.sf-skeleton--block', '@keyframes sf-skeleton',
  '.sf-alert{', '.sf-alert--info', '.sf-alert--success', '.sf-alert--warning', '.sf-alert--error', '.sf-alert__icon{', '.sf-alert__body{'])
  assert(body.includes(c), 'thiếu ' + c);
assert(all.includes('@keyframes sf-spin'), 'vòng quay dùng lại @keyframes sf-spin của bước 2.1');
for (const k of ['info', 'success', 'warning', 'error']) assert(new RegExp('\\.sf-alert--' + k + ' \\.sf-alert__icon::before\\{[^}]*content:').test(body), 'thanh báo ' + k + ' thiếu biểu tượng riêng (không chỉ dựa vào màu)');
assert(/prefers-reduced-motion:reduce\)\{[^}]*\.sf-spinner\{[^}]*animation:none/.test(body) && /\.sf-skeleton\{[^}]*animation:none/.test(body), 'giảm chuyển động phải dừng vòng quay và khung chờ');
assert(!/#[0-9a-f]{3,8}\b/i.test(body), 'không dùng màu cứng, chỉ token');
const defined = new Set([...tok.matchAll(/(--[a-z0-9-]+)\s*:/g)].map(m => m[1]));
for (const m of body.matchAll(/var\((--[a-z0-9-]+)/g)) assert(defined.has(m[1]) || m[1].startsWith('--_'), 'biến chưa khai báo: ' + m[1]);
/* tương phản qua token, cả hai chế độ */
const blk = sel => { let o = '', i = -1; while ((i = tok.indexOf('\n' + sel + '{', i + 1)) >= 0) o += tok.slice(i, tok.indexOf('\n}', i)) + '\n'; return o; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(blk(':root')), dark = { ...light, ...vars(blk('html.dark')) };
const res = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 6, 'không giải được ' + k); const q = /^var\((--[a-z0-9-]+)\)$/.exec(v); return q ? res(m, q[1], d + 1) : v; };
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const T = (m, f, b) => ratio(res(m, '--' + f), res(m, '--' + b));
for (const [mode, m] of [['sáng', light], ['tối', dark]]) {
  for (const [f, b] of [['text', 'surface'], ['text-muted', 'surface'], ['danger', 'surface'], ['text', 'surface-muted'], ['danger', 'danger-soft'],
    ['text', 'info-soft'], ['text', 'success-soft'], ['text', 'warning-soft'], ['text', 'danger-soft']]) assert(T(m, f, b) >= 4.5, f + '/' + b + ' (' + mode + ') = ' + T(m, f, b).toFixed(2) + ' < 4.5');
  for (const c of ['success', 'info', 'warning', 'danger']) assert(T(m, 'surface', c) >= 3, 'biểu tượng ' + c + ' (' + mode + ') < 3');
  /* vòng quay và khung chờ nhìn thấy được trên thẻ */
  assert(T(m, 'primary-text', 'surface') >= 3, 'vòng quay (' + mode + ') < 3');
  assert(T(m, 'border-strong', 'surface') >= 1.3, 'vành vòng quay quá mờ (' + mode + ')');
  assert(T(m, 'surface-muted', 'surface') >= 1.05, 'khung chờ không nhìn ra trên thẻ (' + mode + ')');
}
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['id="mau-trang-thai"', 'sf-state--empty', 'sf-state--error', 'sf-state--loading', 'sf-state--compact', 'sf-spinner', 'sf-skeleton--circle', 'sf-skeleton--block', 'sf-alert--info', 'sf-alert--success', 'sf-alert--warning', 'sf-alert--error', 'role="alert"', 'role="status"']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
console.log('components-trang-thai: tất cả test đạt');
