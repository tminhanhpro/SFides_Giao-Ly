/* 1.2 — bộ màu sáng/tối: đủ token, tên màu cũ còn nguyên, các cặp chữ/nền đạt tương phản WCAG AA (≥ 4.5). */
const assert = require('assert'), fs = require('fs'), path = require('path');
const css = fs.readFileSync(path.join(__dirname, '../src/renderer/css/tokens.css'), 'utf8');
const block = sel => { let out = '', i = -1; while ((i = css.indexOf('\n' + sel + '{', i + 1)) >= 0) out += css.slice(i, css.indexOf('\n}', i)) + '\n'; assert(out, 'thiếu khối ' + sel); return out; };
const vars = b => Object.fromEntries([...b.matchAll(/(--[a-z0-9-]+):([^;]+);/g)].map(m => [m[1], m[2].trim()]));
const light = vars(block(':root')), dark = { ...light, ...vars(block('html.dark')) };
const resolve = (m, k, d = 0) => { const v = m[k]; assert(v !== undefined && d < 5, 'không giải được ' + k); const r = /^var\((--[a-z0-9-]+)\)$/.exec(v); return r ? resolve(m, r[1], d + 1) : v; };
const lum = hex => { const c = [1, 3, 5].map(i => parseInt(hex.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };

/* tên màu cũ phải còn, và cho đúng giá trị cũ ở cả hai chế độ */
/* 8.4: --parish-green (sáng) đổi #16a34a → #15803d và --muted-foreground (= --text-muted) sáng #64748b → #566478, tối #94a3b8 → #b0bccd để chữ đạt 4.5:1 */
const OLD = { light: { '--background': '#fdfbf7', '--foreground': '#1e293b', '--parish-blue': '#1e3a8a', '--parish-gold': '#d97706', '--parish-danger': '#dc2626', '--parish-power': '#2563eb', '--parish-surface': '#ffffff', '--parish-border': '#e2e8f0', '--parish-purple': '#7e22ce', '--parish-green': '#15803d', '--muted': '#f1f5f9', '--muted-foreground': '#566478', '--gx-row-a': '#fdf6e3', '--gx-row-b': '#eef4fb' },
  dark: { '--background': '#0f172a', '--foreground': '#f1f5f9', '--parish-blue': '#1e3a8a', '--parish-gold': '#d97706', '--parish-danger': '#dc2626', '--parish-power': '#2563eb', '--parish-surface': '#1e293b', '--parish-border': '#334155', '--parish-purple': '#a855f7', '--parish-green': '#22c55e', '--muted': '#334155', '--muted-foreground': '#b0bccd', '--gx-row-a': '#2b2416', '--gx-row-b': '#16233a' } };
for (const [mode, m] of [['light', light], ['dark', dark]]) for (const [k, v] of Object.entries(OLD[mode])) assert.strictEqual(resolve(m, k).toLowerCase(), v, 'màu cũ ' + k + ' (' + mode + ') bị đổi');

const NEW = ['bg', 'surface', 'surface-2', 'surface-muted', 'border', 'border-strong', 'text', 'text-muted', 'text-faint', 'primary', 'primary-hover', 'primary-soft', 'primary-text', 'on-primary', 'accent', 'accent-soft', 'success', 'success-soft', 'warning', 'warning-soft', 'danger', 'danger-soft', 'info', 'info-soft', 'focus-ring', 'overlay'];
const PAIRS = [['text', 'bg'], ['text', 'surface'], ['text', 'surface-2'], ['text-muted', 'bg'], ['text-muted', 'surface'], ['on-primary', 'primary'], ['on-primary', 'primary-hover'],
  ['primary-text', 'primary-soft'], ['primary-text', 'surface'], ['accent', 'accent-soft'], ['success', 'success-soft'], ['warning', 'warning-soft'], ['danger', 'danger-soft'], ['info', 'info-soft'],
  ['success', 'surface'], ['danger', 'surface'], ['info', 'surface'], ['accent', 'surface']];
for (const [mode, m] of [['sáng', light], ['tối', dark]]) {
  for (const k of NEW) assert(m['--' + k] !== undefined, 'thiếu màu --' + k + ' (' + mode + ')');
  for (const [fg, bg] of PAIRS) { const c = ratio(resolve(m, '--' + fg), resolve(m, '--' + bg)); if (c < 4.5) (global.F = global.F || []).push(fg + '/' + bg + ' (' + mode + ') ' + c.toFixed(2)); }
}
assert(!global.F, 'tương phản chưa đạt 4.5: ' + (global.F || []).join(' · '));
console.log('paleta: tất cả test đạt');
