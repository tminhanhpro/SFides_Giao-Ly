#!/usr/bin/env node
/* Chép thư viện từ node_modules vào src/renderer/vendor và build CSS → app chạy offline.
 *   npm install && npm run vendor */
'use strict';
const fs = require('fs'), path = require('path'), cp = require('child_process');

const JS = [
  ['lucide/dist/umd/lucide.js', 'lucide.js'],
  ['xlsx/dist/xlsx.full.min.js', 'xlsx.full.min.js'],
  ['qrcodejs/qrcode.min.js', 'qrcode.min.js'],
  ['jsqr/dist/jsQR.js', 'jsQR.js'],
  ['html2canvas/dist/html2canvas.min.js', 'html2canvas.min.js'],
  ['jspdf/dist/jspdf.umd.min.js', 'jspdf.umd.min.js'],
  ['html2pdf.js/dist/html2pdf.bundle.min.js', 'html2pdf.bundle.min.js'],
];
// Đúng các độ đậm mà file gốc tải từ Google Fonts
const FONTS = { inter: ['400', '500', '600', '700', '800'], lora: ['400', '700', '400-italic'] };

function copyAll(modules, out) {
  const missing = [];
  const need = p => { const f = path.join(modules, p); if (!fs.existsSync(f)) { missing.push(p); return null; } return f; };
  fs.rmSync(out, { recursive: true, force: true });
  fs.mkdirSync(path.join(out, 'fonts', 'files'), { recursive: true });
  for (const [from, to] of JS) { const f = need(from); if (f) fs.copyFileSync(f, path.join(out, to)); }
  let css = '';
  for (const [font, weights] of Object.entries(FONTS)) {
    for (const w of weights) {
      const f = need('@fontsource/' + font + '/' + w + '.css');
      if (!f) continue;
      const text = fs.readFileSync(f, 'utf8');
      for (const m of text.matchAll(/url\(\.\/files\/([^)]+)\)/g)) {
        const src = need('@fontsource/' + font + '/files/' + m[1]);
        if (src) fs.copyFileSync(src, path.join(out, 'fonts', 'files', m[1]));
      }
      css += text + '\n';
    }
  }
  fs.writeFileSync(path.join(out, 'fonts', 'fonts.css'), css);
  if (missing.length) throw new Error('Thiếu tệp thư viện:\n  ' + missing.join('\n  '));
}

function buildCss(root) {
  const cli = path.join(root, 'node_modules', 'tailwindcss', 'lib', 'cli.js');
  cp.execFileSync(process.execPath, [cli, '-c', path.join(root, 'tools', 'tailwind.build.js'),
    '-i', path.join(root, 'tools', 'tailwind.input.css'), '-o', path.join(root, 'src', 'renderer', 'vendor', 'tailwind.css'), '--minify'],
    { cwd: root, stdio: 'inherit' });
}

if (require.main === module) {
  const root = path.join(__dirname, '..');
  copyAll(path.join(root, 'node_modules'), path.join(root, 'src', 'renderer', 'vendor'));
  buildCss(root);
  console.log('Đã chuẩn bị thư viện offline trong src/renderer/vendor');
}
module.exports = { copyAll, JS, FONTS };
