#!/usr/bin/env node
/* Liệt kê tên toàn cục mà mã đã tách đang dùng nhưng KHÔNG khối nào định nghĩa
 * (tức là core.js phải cung cấp) + id phần tử tĩnh còn thiếu.
 *   node tools/deps.js [<QLGX.html>]  (cần: cd tools && npm i) */
'use strict';
const fs = require('fs'), path = require('path');
let acorn; try { acorn = require('acorn'); } catch (_) { acorn = require(process.env.ACORN || 'acorn'); }

function analyze(code) {
  const ast = acorn.parse(code, { ecmaVersion: 'latest', allowReturnOutsideFunction: true });
  const free = new Set(), defs = new Set(), winReads = new Set();
  const names = (p, out) => {
    if (!p) return out;
    if (p.type === 'Identifier') out.push(p.name);
    else if (p.type === 'ObjectPattern') p.properties.forEach(x => names(x.value || x.argument, out));
    else if (p.type === 'ArrayPattern') p.elements.forEach(x => names(x, out));
    else if (p.type === 'AssignmentPattern') names(p.left, out);
    else if (p.type === 'RestElement') names(p.argument, out);
    return out;
  };
  const kids = n => Object.keys(n).flatMap(k => Array.isArray(n[k]) ? n[k] : [n[k]]).filter(c => c && typeof c.type === 'string');
  // var/function được "nâng" lên đầu hàm
  function hoist(n, set) {
    for (const c of kids(n)) {
      if (c.type === 'FunctionDeclaration') { set.add(c.id.name); continue; }
      if (/Function/.test(c.type)) continue;
      if (c.type === 'VariableDeclaration') c.declarations.forEach(d => names(d.id, []).forEach(x => set.add(x)));
      if (c.type === 'ClassDeclaration') set.add(c.id.name);
      hoist(c, set);
    }
  }
  function visit(n, scopes, parent, key) {
    const has = x => scopes.some(s => s.has(x));
    if (/Function/.test(n.type)) {
      const s = new Set(['arguments']);
      if (n.id) s.add(n.id.name);
      n.params.forEach(p => names(p, []).forEach(x => s.add(x)));
      hoist(n.body, s);
      scopes = [s, ...scopes];
    } else if (n.type === 'CatchClause') scopes = [new Set(names(n.param, [])), ...scopes];
    if (n.type === 'Identifier') {
      const isProp = parent && ((parent.type === 'MemberExpression' && key === 'property' && !parent.computed) ||
        ((parent.type === 'Property' || parent.type === 'MethodDefinition') && key === 'key' && !parent.computed) ||
        /Label|Break|Continue/.test(parent.type));
      if (!isProp && !has(n.name)) free.add(n.name);
    }
    if (n.type === 'MemberExpression' && n.object.type === 'Identifier' && n.object.name === 'window' && !n.computed) {
      if (parent && parent.type === 'AssignmentExpression' && key === 'left') defs.add(n.property.name);
      else winReads.add(n.property.name);
    }
    for (const k of Object.keys(n)) {
      for (const c of [].concat(n[k])) if (c && typeof c.type === 'string') visit(c, scopes, n, k);
    }
  }
  const top = new Set(); hoist(ast, top);
  top.forEach(x => defs.add(x));
  visit(ast, [top], null, null);
  return { free, defs, winReads };
}

const BROWSER = new Set(('window document console setTimeout clearTimeout setInterval clearInterval Promise Object Array String Number Boolean Date Math JSON RegExp Error Map Set WeakMap Symbol parseInt parseFloat isNaN isFinite encodeURIComponent decodeURIComponent undefined NaN Infinity navigator location localStorage sessionStorage fetch URL Blob File FileReader FormData Image Event CustomEvent MutationObserver requestAnimationFrame cancelAnimationFrame getComputedStyle alert confirm prompt crypto TextEncoder TextDecoder Uint8Array Uint8ClampedArray ArrayBuffer Intl history screen matchMedia addEventListener removeEventListener dispatchEvent open print scrollTo scrollY innerWidth innerHeight atob btoa structuredClone queueMicrotask AbortController Node Element HTMLElement DOMParser XMLSerializer IntersectionObserver ResizeObserver Notification performance CSS HTMLCanvasElement').split(' '));
const LIBS = new Set(['XLSX', 'QRCode', 'jsQR', 'html2pdf', 'html2canvas', 'jspdf', 'lucide', 'supabase', 'tailwind']);

function run(dir, sourceHtml) {
  const order = JSON.parse(fs.readFileSync(path.join(dir, 'js/giaoly/order.json'), 'utf8'));
  const free = new Map(), defs = new Set(), ids = new Map();
  let markup = fs.readFileSync(path.join(dir, 'views/giaoly.html'), 'utf8');
  const all = [];
  for (const f of order) {
    const code = fs.readFileSync(path.join(dir, 'js/giaoly', f), 'utf8'); all.push(code);
    const r = analyze(code);
    r.defs.forEach(d => defs.add(d));
    for (const n of new Set([...r.free, ...r.winReads])) { if (!free.has(n)) free.set(n, []); free.get(n).push(f.slice(0, 2)); }
    for (const m of code.matchAll(/(?:getElementById|\$)\(\s*['"]([\w-]+)['"]\s*\)/g)) { if (!ids.has(m[1])) ids.set(m[1], new Set()); ids.get(m[1]).add(f.slice(0, 2)); }
  }
  const missing = [...free.keys()].filter(n => !defs.has(n) && !BROWSER.has(n) && !LIBS.has(n)).sort();
  const made = all.join('\n') + markup;
  const missingIds = [...ids.keys()].filter(i => !new RegExp('id\\s*=\\s*\\\\?["\']' + i + '\\b|\\.id\\s*=\\s*["\']' + i + '["\']').test(made)).sort();
  let inSource = new Set();
  if (sourceHtml) inSource = new Set([...fs.readFileSync(sourceHtml, 'utf8').matchAll(/\bid="([\w-]+)"/g)].map(m => m[1]));
  return {
    globals: missing.map(n => ({ name: n, usedBy: free.get(n) })),
    ids: missingIds.map(i => ({ id: i, usedBy: [...ids.get(i)], inSource: inSource.has(i) })),
  };
}

if (require.main === module) {
  const r = run(path.join(__dirname, '..', 'src', 'renderer'), process.argv[2]);
  fs.writeFileSync(path.join(__dirname, 'deps.report.json'), JSON.stringify(r, null, 1) + '\n');
  console.log('GLOBALS (' + r.globals.length + '):\n' + r.globals.map(g => g.name + ' [' + [...new Set(g.usedBy)].join(',') + ']').join('; '));
  console.log('IDS (' + r.ids.length + '):\n' + r.ids.map(i => i.id + (i.inSource ? '*' : '') + ' [' + i.usedBy.join(',') + ']').join('; '));
}
module.exports = { analyze, run };
