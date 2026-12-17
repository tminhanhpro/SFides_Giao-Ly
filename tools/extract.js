#!/usr/bin/env node
/* Tách mã Giáo Lý từ file app tổng → src/renderer/ (chạy lại được mỗi khi nguồn đổi).
 *   node tools/extract.js <duong-dan/QLGX.html> [thu-muc-ra]
 * Khối mã được nhận diện bằng tên hàm window.<def> trong extract.manifest.json, không dựa số dòng. */
'use strict';
const fs = require('fs'), path = require('path'), crypto = require('crypto');

function parseBlocks(html) {
  // Đọc tuần tự: chú thích HTML được bỏ qua, nội dung <script>/<style> lấy nguyên khối
  const re = /<!--[\s\S]*?-->|<(script|style)\b([^>]*)>([\s\S]*?)<\/\1\s*>/gi;
  const out = []; let m;
  while ((m = re.exec(html))) if (m[1]) out.push({ tag: m[1].toLowerCase(), attrs: m[2], body: m[3], start: m.index, end: re.lastIndex });
  return out;
}

function findView(html, blocks, name) {
  // Che nội dung script/style/chú thích để không đếm nhầm thẻ <section> nằm trong chuỗi
  let masked = html;
  for (const b of blocks) masked = masked.slice(0, b.start) + ' '.repeat(b.end - b.start) + masked.slice(b.end);
  masked = masked.replace(/<!--[\s\S]*?-->/g, s => ' '.repeat(s.length));
  const open = new RegExp('<section\\b[^>]*data-view="' + name + '"[^>]*>').exec(masked);
  if (!open) throw new Error('Không thấy <section data-view="' + name + '">');
  const re = /<section\b|<\/section\s*>/g; re.lastIndex = open.index;
  let depth = 0, m;
  while ((m = re.exec(masked))) {
    depth += m[0].startsWith('</') ? -1 : 1;
    if (depth === 0) return html.slice(open.index, re.lastIndex);
  }
  throw new Error('<section data-view="' + name + '"> không đóng.');
}

function extract(html, manifest) {
  const blocks = parseBlocks(html), files = {}, report = { scripts: [], styles: 0 };
  const inline = blocks.filter(b => b.tag === 'script' && !/\bsrc\s*=/.test(b.attrs));
  const used = new Set();
  for (const item of manifest.scripts) {
    const marker = new RegExp('window\\.' + item.def + '\\s*=(?!=)');
    const hit = inline.filter(b => marker.test(b.body));
    if (hit.length !== 1) throw new Error('Marker "' + item.def + '" khớp ' + hit.length + ' khối (cần đúng 1).');
    if (used.has(hit[0])) throw new Error('Marker "' + item.def + '" trỏ vào khối đã lấy.');
    used.add(hit[0]);
    item._block = hit[0];
  }
  // Giữ đúng thứ tự xuất hiện trong file gốc (các bản vá phụ thuộc thứ tự nạp)
  const ordered = manifest.scripts.slice().sort((a, b) => a._block.start - b._block.start);
  for (const item of ordered) {
    files['js/giaoly/' + item.out + '.js'] = require('./va-loi')('js/giaoly/' + item.out + '.js', item._block.body.replace(/^\n+/, '').replace(/\s*$/, '\n'));
    report.scripts.push({ file: item.out + '.js', tab: item.tab, bytes: item._block.body.length });
    delete item._block;
  }
  const styles = blocks.filter(b => b.tag === 'style');
  report.styles = styles.length;
  files['css/goc.css'] = styles.map(b => b.body.trim()).join('\n\n') + '\n';
  const tw = inline.filter(b => /^\s*tailwind\.config\s*=/.test(b.body));
  if (tw.length !== 1) throw new Error('Không xác định được khối tailwind.config.');
  files['css/tailwind.config.js'] = tw[0].body.trim().replace(/^tailwind\.config\s*=/, 'module.exports =') + '\n';
  files['views/' + manifest.view + '.html'] = findView(html, blocks, manifest.view) + '\n';
  files['js/giaoly/order.json'] = JSON.stringify(report.scripts.map(s => s.file), null, 2) + '\n';

  for (const [name, text] of Object.entries(files)) {
    for (const pat of manifest.forbidden || []) {
      if (new RegExp(pat).test(text)) throw new Error('Phát hiện khóa/địa chỉ máy chủ trong ' + name + ' — dừng.');
    }
  }
  report.sourceSha256 = crypto.createHash('sha256').update(html).digest('hex');
  return { files, report };
}

function main(argv) {
  const [src, outDir = path.join(__dirname, '..', 'src', 'renderer')] = argv;
  if (!src) { console.error('Dùng: node tools/extract.js <QLGX.html> [thu-muc-ra]'); process.exit(1); }
  const manifest = JSON.parse(fs.readFileSync(path.join(__dirname, 'extract.manifest.json'), 'utf8'));
  const { files, report } = extract(fs.readFileSync(src, 'utf8'), manifest);
  fs.rmSync(path.join(outDir, 'js', 'giaoly'), { recursive: true, force: true });
  for (const [name, text] of Object.entries(files)) {
    const p = path.join(outDir, name);
    fs.mkdirSync(path.dirname(p), { recursive: true });
    fs.writeFileSync(p, text);
  }
  fs.writeFileSync(path.join(__dirname, 'extract.report.json'), JSON.stringify(report, null, 2) + '\n');
  console.log('Đã tách ' + report.scripts.length + ' khối mã, ' + report.styles + ' khối style.');
}

if (require.main === module) main(process.argv.slice(2));
module.exports = { extract, parseBlocks };
