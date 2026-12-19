/* 2.5 — hộp thoại: nền mờ, tiêu đề + nút hành động cố định, thân tự cuộn, đủ cỡ, chỉ dùng token, giảm chuyển động, không đụng hộp thoại cũ, có trong trang mẫu. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const r = path.join(__dirname, '../src/renderer'), rd = f => fs.readFileSync(f, 'utf8');
const all = rd(path.join(r, 'css/components.css')), css = all.slice(all.indexOf('/* ===== 2.5')), tok = rd(path.join(r, 'css/tokens.css'));
assert(all.includes('/* ===== 2.5'), 'thiếu khối 2.5');
const body = css.replace(/\/\*[\s\S]*?\*\//g, '');
for (const c of ['.sf-modal{', '.sf-modal.is-open', '.sf-modal--inline', '.sf-modal__box{', '.sf-modal__box.sf-modal--sm', '.sf-modal__box.sf-modal--md', '.sf-modal__box.sf-modal--lg', '.sf-modal__box.sf-modal--xl', '.sf-modal--danger', '.sf-modal__header{', '.sf-modal__title{', '.sf-modal__body{', '.sf-modal__footer{', '.sf-modal__footer--split', 'html.sf-modal-open', '@keyframes sf-modal-fade', '@keyframes sf-modal-pop'])
  assert(body.includes(c), 'thiếu ' + c);
assert(/\.sf-modal\{[^}]*display:none/.test(body), 'hộp thoại mặc định phải ẩn');
assert(/\.sf-modal\.is-open\{[^}]*display:flex/.test(body), '.is-open phải hiện');
assert(/\.sf-modal\{[^}]*position:fixed[^}]*inset:0/.test(body) && /\.sf-modal\{[^}]*backdrop-filter:blur/.test(body) && /\.sf-modal\{[^}]*background:var\(--overlay\)/.test(body), 'nền mờ phủ toàn màn hình: fixed + --overlay + blur');
assert(/\.sf-modal__box\{[^}]*flex-direction:column/.test(body) && /\.sf-modal__box\{[^}]*max-height:calc\(100vh/.test(body) && /\.sf-modal__box\{[^}]*overflow:hidden/.test(body), 'hộp phải là cột, giới hạn chiều cao theo màn hình');
assert(/\.sf-modal__header\{[^}]*flex:none/.test(body) && /\.sf-modal__footer\{[^}]*flex:none/.test(body), 'tiêu đề và nút đáy phải cố định (flex:none)');
assert(/\.sf-modal__body\{[^}]*overflow-y:auto/.test(body) && /\.sf-modal__body\{[^}]*min-height:0/.test(body), 'thân phải tự cuộn (overflow-y:auto + min-height:0)');
for (const w of ['420px', '560px', '800px', '1040px']) assert(body.includes('--_w:' + w), 'thiếu cỡ ' + w);
assert(/z-index:10000/.test(body) && 10000 > 9999 && 10000 < 10060, 'hộp thoại phải nằm trên hộp thoại cũ (9999) và dưới toast (10060)');
assert(/prefers-reduced-motion:reduce\)\{[^}]*animation:none/.test(body), 'giảm chuyển động phải tắt animation');
assert(/max-width:640px/.test(body), 'cần quy tắc cho màn hẹp');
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
  for (const [f, b] of [['text', 'surface'], ['text', 'surface-2']]) assert(T(m, f, b) >= 4.5, f + '/' + b + ' (' + mode + ') < 4.5');
  assert(T(m, 'danger', 'surface') >= 3, 'viền đỏ hộp xóa (' + mode + ') < 3');
}
/* hộp thoại cũ còn nguyên */
const core = rd(path.join(r, 'js/core.js'));
assert(core.includes("'gxBigDialogModal'") && core.includes('function gxBigDialog(opts)') && core.includes('z-[9999]'), 'hộp thoại cũ trong core.js bị đổi');
const mau = rd(path.join(__dirname, '../docs/ux/mau-thanh-phan.html'));
for (const k of ['id="mau-hop-thoai"', 'sf-modal__header', 'sf-modal__body', 'sf-modal__footer', 'sf-modal--danger', 'sf-modal--inline', 'role="dialog"', 'aria-modal="true"', 'aria-labelledby', 'Escape']) assert(mau.includes(k), 'trang mẫu thiếu ' + k);
console.log('components-hop-thoai: tất cả test đạt');
