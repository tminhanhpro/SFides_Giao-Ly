/* 2.7 — trang mẫu thành phần hoàn chỉnh: có mục lục, chế độ tĩnh (?tinh) + ép sáng/tối, mọi class sf-* trong components.css đều xuất hiện trên trang, đủ ảnh gốc cho từng nhóm ở cả hai chế độ, có công cụ chụp, tài liệu cách so ảnh. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const root = path.join(__dirname, '..'), rd = f => fs.readFileSync(path.join(root, f), 'utf8');
const mau = rd('docs/ux/mau-thanh-phan.html'), css = rd('src/renderer/css/components.css').replace(/\/\*[\s\S]*?\*\//g, '');
/* 1. nhóm thành phần = các <h2 id="mau-…">; mục lục trỏ đúng từng nhóm */
const groups = [...mau.matchAll(/<h2 id="mau-([a-z-]+)"/g)].map(m => m[1]);
assert.deepStrictEqual(groups, ['nut', 'nhap', 'the', 'toast', 'hop-thoai', 'trang-thai'], 'nhóm trên trang mẫu: ' + groups.join(','));
for (const g of groups) assert(mau.includes('href="#mau-' + g + '"'), 'mục lục thiếu #mau-' + g);
assert(/<nav aria-label="[^"]+">/.test(mau), 'mục lục phải có aria-label');
/* 2. chế độ tĩnh và ép sáng/tối */
assert(mau.includes('html.mau-tinh *') && /animation:none\s*!important/.test(mau) && /transition:none\s*!important/.test(mau), 'thiếu chế độ tĩnh ?tinh (tắt animation/transition)');
assert(/tinh/.test(mau) && /\(\^\|\[\?&\]\)toi/.test(mau) && /\(\^\|\[\?&\]\)sang/.test(mau), 'thiếu ?toi / ?sang');
/* 3. phủ kín: mọi class sf-* khai báo trong components.css đều được dùng trên trang mẫu */
const cls = [...new Set([...css.matchAll(/\.(sf-[a-z0-9_-]+)/g)].map(m => m[1]))];
const miss = cls.filter(c => !new RegExp('(?<![a-z0-9_-])' + c + '(?![a-z0-9_-])').test(mau));
assert(!miss.length, 'trang mẫu thiếu ' + miss.length + ' class: ' + miss.join(' '));
for (const st of ['is-loading', 'is-selected', 'is-open', 'is-leaving', 'is-invalid']) assert(!new RegExp('\\.' + st + '\\b').test(css) || mau.includes(st) || st === 'is-leaving', 'trang mẫu thiếu trạng thái ' + st);
/* 4. trang mẫu nạp đủ CSS theo đúng thứ tự như app */
const order = ['vendor/tailwind.css', 'css/tokens.css', 'css/goc.css', 'css/dark-fix.css', 'css/components.css'].map(k => mau.indexOf(k));
assert(order.every(i => i > 0) && order.every((v, i) => !i || v > order[i - 1]), 'thứ tự nạp CSS của trang mẫu phải giống app');
/* 5. ảnh gốc: đủ nhóm × hai chế độ, là PNG thật, không rỗng */
for (const mode of ['sang', 'toi']) for (const g of groups) {
  const f = path.join(root, 'docs/ux/anh-mau', mode, g + '.png');
  assert(fs.existsSync(f), 'thiếu ảnh gốc ' + mode + '/' + g + '.png (chạy tools/chup-mau.js rồi chép vào docs/ux/anh-mau/)');
  const b = fs.readFileSync(f); assert(b.length > 2000 && b.slice(1, 4).toString() === 'PNG', 'ảnh gốc hỏng: ' + mode + '/' + g);
  const w = b.readUInt32BE(16), h = b.readUInt32BE(20); assert(w === 1000 && h >= 40, 'ảnh gốc sai kích thước ' + mode + '/' + g + ': ' + w + 'x' + h);
}
/* không có ảnh thừa (nhóm đã bỏ) */
for (const mode of ['sang', 'toi']) for (const f of fs.readdirSync(path.join(root, 'docs/ux/anh-mau', mode))) assert(groups.includes(f.replace(/\.png$/, '')), 'ảnh gốc thừa: ' + mode + '/' + f);
/* 6. công cụ + tài liệu */
const tool = rd('tools/chup-mau.js');
assert(tool.includes('?tinh') && tool.includes("['sang'") && tool.includes("['toi'") && tool.includes('anh-mau') && tool.includes('so-anh.js'), 'tools/chup-mau.js thiếu phần chính');
assert(rd('docs/ux/KET-QUA-GOC.md').includes('chup-mau.js'), 'KET-QUA-GOC.md chưa nói cách chụp/so trang mẫu');
console.log('trang-mau: tất cả test đạt (' + groups.length + ' nhóm, ' + cls.length + ' class sf-*, ' + groups.length * 2 + ' ảnh gốc)');
