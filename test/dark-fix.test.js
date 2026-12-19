/* 1.5 — vá màu chế độ tối: chỉ nằm dưới html.dark, không đổi biến --parish-*, không đụng bản in, nạp sau goc.css, và mọi cặp chữ/nền mới đạt ≥ 4.5. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), css = fs.readFileSync(path.join(r, 'css/dark-fix.css'), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '');
const rules = [...css.matchAll(/([^{}]+)\{([^}]*)\}/g)].map(m => ({ sel: m[1].trim(), body: m[2].trim() }));
assert(rules.length >= 8, 'thiếu quy tắc vá');
for (const x of rules) {
  assert(/^html\.dark\s/.test(x.sel), 'quy tắc phải nằm dưới html.dark: ' + x.sel);
  assert(/#a4-print-sheet \*/.test(x.sel) && /#gxPrintView \*/.test(x.sel), 'phải loại bản in/chứng nhận: ' + x.sel);
  assert(!/--parish-|--background|--foreground|--muted/.test(x.body), 'không đổi biến màu cũ: ' + x.sel);
}
const lum = h => { const c = [1, 3, 5].map(i => parseInt(h.slice(i, i + 2), 16) / 255).map(v => v <= .03928 ? v / 12.92 : Math.pow((v + .055) / 1.055, 2.4)); return .2126 * c[0] + .7152 * c[1] + .0722 * c[2]; };
const ratio = (a, b) => { const [x, y] = [lum(a), lum(b)].sort((p, q) => q - p); return (x + .05) / (y + .05); };
const val = (cls, prop) => { const x = rules.find(q => q.sel.includes(cls + ':not') && new RegExp('(^|;)\\s*' + prop + ':').test(q.body)); assert(x, 'thiếu quy tắc ' + cls + ' ' + prop); return /#[0-9a-f]{6}/i.exec(x.body.split(prop + ':')[1])[0]; };
const SURF = ['#1e293b', '#0f172a']; /* thẻ và nền trang chế độ tối */
for (const c of ['.text-parish-power', '.text-parish-danger', '.text-parish-purple']) for (const s of SURF) assert(ratio(val(c, 'color'), s) >= 4.5, c + ' trên ' + s);
assert(ratio(val('.bg-muted.text-muted-foreground', 'color'), '#334155') >= 4.5, 'chữ trên nền --muted tối');
for (const c of ['.bg-parish-green', '.bg-parish-gold', '.bg-parish-purple', '.bg-parish-danger']) assert(ratio('#ffffff', val(c, 'background-color')) >= 4.5, 'chữ trắng trên ' + c);
const idx = fs.readFileSync(path.join(r, 'index.html'), 'utf8'), tpl = fs.readFileSync(path.join(__dirname, '../tools/index.template.html'), 'utf8');
for (const t of [idx, tpl]) assert(t.indexOf('css/goc.css') < t.indexOf('css/dark-fix.css') && t.includes('css/dark-fix.css'), 'dark-fix.css phải nạp sau goc.css');
assert(fs.existsSync(path.join(__dirname, '../tools/kiem-tuong-phan.js')), 'thiếu công cụ quét tương phản');
console.log('dark-fix: tất cả test đạt');
