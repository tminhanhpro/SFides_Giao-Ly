/* 4.8.1 — bộ quét tĩnh: lấy MỌI mảnh chữ tiếng Việt trong mã giao diện (chuỗi trong JS, mẫu HTML trong JS, tệp .html)
 * rồi hỏi bộ dịch xem mảnh đó có bản Anh chưa. Dùng cho test/i18n-quet.test.js và tools/quet-tu-dien.js. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const acorn = require('acorn');
const ROOT = path.join(__dirname, '..', '..'), REN = path.join(ROOT, 'src', 'renderer');
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const HAS_WORD = /[\p{L}]{2,}/u;

function dich() {
  const I = require(path.join(REN, 'js', 'i18n.js'));
  vm.runInNewContext(fs.readFileSync(path.join(REN, 'js', 'i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
  return I;
}
function files(dir, re, out) {
  out = out || [];
  for (const e of fs.readdirSync(dir, { withFileTypes: true })) {
    const p = path.join(dir, e.name);
    if (e.isDirectory()) { if (e.name !== 'vendor' && e.name !== 'img') files(p, re, out); } else if (re.test(e.name)) out.push(p);
  }
  return out;
}
/* tách một đoạn có thể chứa HTML thành các mảnh chữ: bỏ thẻ, ${…}, thực thể; thuộc tính placeholder/title/aria-label/alt cũng lấy */
function giaiMa(t) { return t.replace(/&#(\d+);/g, (_, n) => String.fromCharCode(+n)).replace(/&nbsp;/g, ' ').replace(/&larr;/g, '←').replace(/&rarr;/g, '→').replace(/&quot;/g, '"').replace(/&lt;/g, '<').replace(/&gt;/g, '>').replace(/&amp;/g, '&'); }
function manhHtml(s) {
  const out = [];
  const attr = /\b(?:placeholder|title|aria-label|alt)\s*=\s*(?:"([^"]*)"|'([^']*)')/g; let m;
  while ((m = attr.exec(s))) out.push(giaiMa(m[1] !== undefined ? m[1] : m[2]));
  const text = s.replace(/<script[\s\S]*?<\/script>|<style[\s\S]*?<\/style>/g, ' ').replace(/<!--[\s\S]*?-->/g, ' ').replace(/<[^>]*>/g, '\u0000')
    .replace(/\$\{[^}]*\}/g, '\u0001');
  for (const t of giaiMa(text).split('\u0000')) out.push(t);
  return out.map(t => t.replace(/\s+/g, ' ').trim()).filter(t => t && VI.test(t) && HAS_WORD.test(t.replace(/\u0001/g, '')));
}
/* gốc chuỗi = chuỗi đơn, chuỗi nối bằng +, hoặc mẫu `…${…}…`; phần động thay bằng \u0001 */
function ghep(n) {
  if (n.type === 'Literal') return typeof n.value === 'string' ? n.value : '\u0001';
  if (n.type === 'TemplateLiteral') { let o = ''; n.quasis.forEach((q, i) => { o += q.value.cooked || ''; if (i < n.expressions.length) o += ghepDong(n.expressions[i]); }); return o; }
  if (n.type === 'BinaryExpression' && n.operator === '+') return ghep(n.left) + ghep(n.right);
  return '\u0001';
}
/* biểu thức trong ${…}: nếu là chuỗi/mẫu chữ thì giữ chữ (vd. cond ? 'a' : 'b' thì coi là động) */
function ghepDong() { return '\u0001'; }
const GOI_KHAC = /^(toast|T|alert|confirm|prompt|sfPrompt|log|warn|error|info|debug)$/;
function tenGoi(c) { const f = c.callee; return f.type === 'Identifier' ? f.name : (f.type === 'MemberExpression' && f.property && f.property.name) || ''; }
function mapJs(file) {
  const src = fs.readFileSync(file, 'utf8'), out = [];
  const lineOf = pos => src.slice(0, pos).split('\n').length;
  const ast = acorn.parse(src, { ecmaVersion: 'latest', sourceType: 'script', allowReturnOutsideFunction: true });
  const add = (str, pos, goc) => {
    if (!VI.test(str)) return;
    if (str.indexOf('<') >= 0 || str.indexOf('=') >= 0 && /\b(placeholder|title|aria-label|alt)\s*=/.test(str)) {
      for (const t of manhHtml(str)) out.push({ f: path.relative(ROOT, file).split(path.sep).join('/'), line: lineOf(pos), text: t, goc, dong: t.indexOf('\u0001') >= 0 });
      return;
    }
    const t = giaiMa(str).replace(/\s+/g, ' ').trim();
    if (t && HAS_WORD.test(t)) out.push({ f: path.relative(ROOT, file).split(path.sep).join('/'), line: lineOf(pos), text: t, goc, dong: str.indexOf('\u0001') >= 0 });
  };
  (function walk(n, cha, trongKhac) {
    if (!n || typeof n.type !== 'string') return;
    const laGoc = (n.type === 'Literal' && typeof n.value === 'string') || n.type === 'TemplateLiteral' || (n.type === 'BinaryExpression' && n.operator === '+');
    const chaNoi = cha && cha.type === 'BinaryExpression' && cha.operator === '+' && (cha.left === n || cha.right === n);
    if (laGoc && !chaNoi) {
      if (!trongKhac) add(ghep(n), n.start);
      /* mẫu có biểu thức bên trong: duyệt tiếp để bắt chuỗi lồng nhau */
      if (n.type === 'TemplateLiteral') n.expressions.forEach(e => walk(e, n, trongKhac));
      if (n.type === 'BinaryExpression') { (function sub(x) { if (x.type === 'BinaryExpression' && x.operator === '+') { sub(x.left); sub(x.right); } else if (x.type !== 'Literal') walk(x, n, trongKhac); })(n); }
      return;
    }
    const khac = trongKhac || (n.type === 'CallExpression' && GOI_KHAC.test(tenGoi(n)));
    for (const k of Object.keys(n)) { const v = n[k]; if (Array.isArray(v)) v.forEach(x => walk(x, n, khac)); else if (v && typeof v.type === 'string') walk(v, n, khac); }
  })(ast, null, false);
  return out;
}
function mapHtml(file) {
  const src = fs.readFileSync(file, 'utf8'), out = [];
  for (const t of manhHtml(src)) out.push({ f: path.relative(ROOT, file).split(path.sep).join('/'), line: 0, text: t });
  return out;
}
function tatCa() {
  const out = [];
  for (const f of files(path.join(REN, 'js'), /\.js$/)) { if (/i18n-tu-dien\.js$|i18n\.js$/.test(f)) continue; out.push(...mapJs(f)); }
  for (const f of files(REN, /\.html$/)) out.push(...mapHtml(f));
  return out;
}
module.exports = { dich, tatCa, VI, ROOT, REN, manhHtml };
