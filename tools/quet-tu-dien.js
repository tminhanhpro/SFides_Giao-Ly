#!/usr/bin/env node
/* 4.8.1 — quét tĩnh mọi chuỗi tiếng Việt trong mã giao diện, báo mảnh chưa có bản Anh.
 *   node tools/quet-tu-dien.js            in danh sách mảnh thiếu chưa nằm trong ngoại lệ (thoát 1 nếu có)
 *   node tools/quet-tu-dien.js --ghi      ghi lại tools/lib/quet-ngoai-le.json (giữ phân loại cũ, mục mới = "chua-phan-loai")
 *   node tools/quet-tu-dien.js --tom      in tóm tắt theo loại và theo tệp
 * Phân loại: in (tờ in/PDF giữ tiếng Việt) · du-lieu (tên riêng, dữ liệu nhập, tệp xuất) · ghep (mảnh của câu ghép, đã có bản Anh ở dạng câu đầy đủ)
 *            · noi-bo (không hiện lên giao diện) · chua-phan-loai (chưa rà) · thieu (đã rà: PHẢI thêm bản Anh). */
'use strict';
const fs = require('fs'), path = require('path');
const Q = require('./lib/quet-chu.js');
const NL = path.join(__dirname, 'lib', 'quet-ngoai-le.json');
const khoa = x => x.f.replace(/^src\/renderer\/js\//, '') + '|' + x.text.replace(/\u0001/g, '‹›');
function thieu() {
  const I = Q.dich();
  const ok = x => I.translate(x.text) !== x.text || (x.dong && ['x', '3'].some(f => { const t = x.text.replace(/\u0001/g, f); return I.translate(t) !== t; }));
  const m = new Map();
  for (const x of Q.tatCa()) if (!ok(x) && !m.has(khoa(x))) m.set(khoa(x), x);
  return m;
}
/* 4.8.6: chỉ còn 4 loại có lý do. 'chua-phan-loai' là nhãn tạm do --ghi gán cho mục mới và KHÔNG hợp lệ trong tệp ngoại lệ (test sẽ hỏng). */
const LOAI = ['in', 'du-lieu', 'ghep', 'noi-bo'];
function docNL() { return fs.existsSync(NL) ? JSON.parse(fs.readFileSync(NL, 'utf8')) : {}; }
module.exports = { thieu, docNL, khoa, LOAI, NL };
if (require.main === module) {
  const a = process.argv.slice(2), cu = docNL(), now = thieu();
  if (a.includes('--ghi')) {
    const moi = {};
    const hoa = k => { const l = k.split('|')[1].replace(/[^\p{L}]/gu, ''); return l.length >= 3 && l === l.toUpperCase(); };
    for (const k of [...now.keys()].sort()) moi[k] = cu[k] || (hoa(k) ? 'in' : 'chua-phan-loai');
    fs.writeFileSync(NL, JSON.stringify(moi, null, 1) + '\n'); console.log('Đã ghi', Object.keys(moi).length, 'mục'); process.exit(0);
  }
  if (a.includes('--tom')) {
    const dem = {}; for (const k of now.keys()) { const l = cu[k] || '(mới)'; dem[l] = (dem[l] || 0) + 1; }
    console.log(dem); process.exit(0);
  }
  const moi = [...now.keys()].filter(k => !cu[k]);
  moi.forEach(k => console.log('THIẾU  ' + k));
  console.log(moi.length ? moi.length + ' mảnh chưa có bản Anh và chưa nằm trong ngoại lệ' : 'Sạch: mọi mảnh thiếu đều đã được phân loại');
  process.exit(moi.length ? 1 : 0);
}
