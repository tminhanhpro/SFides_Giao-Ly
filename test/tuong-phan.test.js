'use strict';
/* 8.4 — Độ tương phản: chữ phụ (--text-muted, --text-faint) và --parish-green đạt ≥ 4.5:1 trên nền trắng, --surface-muted và --surface (sáng và tối);
 * bộ kiểm trình duyệt tools/check-tuong-phan.js (đo mọi dòng chữ trên các màn chính, sáng + tối) có mặt. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const css = fs.readFileSync(path.join(__dirname, '../src/renderer/css/tokens.css'), 'utf8');
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const cr = (a, b) => { const x = lum(a), y = lum(b); return (Math.max(x, y) + .05) / (Math.min(x, y) + .05); };
const split = css.split('html.dark{'), light = split[0], dark = split[1];
const v = (src, n) => { const m = new RegExp('--' + n + ':(#[0-9a-fA-F]{6})').exec(src); assert(m, 'thiếu --' + n); return m[1]; };
for (const [nm, src] of [['sáng', light], ['tối', dark]]) {
  for (const t of ['text-muted', 'text-faint']) for (const b of ['surface', 'surface-muted', 'bg']) assert(cr(v(src, t), v(src, b)) >= 4.5, nm + ': --' + t + ' trên --' + b + ' = ' + cr(v(src, t), v(src, b)).toFixed(2));
}
assert(cr(v(light, 'parish-green'), '#ffffff') >= 4.5, '--parish-green trên trắng ≥ 4.5');
assert(fs.existsSync(path.join(__dirname, '../tools/check-tuong-phan.js')), 'có tools/check-tuong-phan.js');
console.log('OK tuong-phan');
