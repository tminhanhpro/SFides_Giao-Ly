/* 0.1–0.3 — nền an toàn cho việc đổi giao diện: kế hoạch chia bước, kết quả gốc, bản khóa, ảnh "trước" phải còn đủ. */
const assert = require('assert'), fs = require('fs'), path = require('path');
const d = path.join(__dirname, '../docs/ux'), rd = f => fs.readFileSync(path.join(d, f), 'utf8');
const plan = rd('KE-HOACH-CHIA-BUOC.md');
for (let b = 0; b <= 8; b++) assert(plan.includes('## Bước ' + b), 'kế hoạch thiếu bước ' + b);
for (const k of ['0.4', '1.4', '3.2', '4.8.1', '4.8.6', '5.5', '6.7', '7.8a', '8.6']) assert(plan.includes('| ' + k + ' |'), 'kế hoạch thiếu bước nhỏ ' + k);
assert(/119 \/ 119/.test(rd('KET-QUA-GOC.md')) && /\*\*58\*\*/.test(rd('KET-QUA-GOC.md')), 'kết quả gốc phải ghi 119 bước và 58 nút');
for (const m of ['sang', 'toi']) for (const n of ['caidat', 'khoa', 'dangnhap', 'lop', 'sukien', 'sukien-chitiet', 'dangky', 'taikhoan'])
  assert(fs.existsSync(path.join(d, 'anh-truoc', m, n + '.png')), 'thiếu ảnh trước: ' + m + '/' + n);
for (const f of ['ui-lock.js', 'ui-lock.json', 'chup-anh.js', 'so-anh.js', 'lib/khoi-dong.js']) assert(fs.existsSync(path.join(__dirname, '../tools', f)), 'thiếu công cụ ' + f);
console.log('ux-nen: tất cả test đạt');
