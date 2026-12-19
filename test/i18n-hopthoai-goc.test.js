'use strict';
/* 4.6.1 — alert/confirm/prompt: i18n.js phải bọc 3 hàm này; mọi câu hỏi gốc trong mã có bản Anh; không có lời gọi mới mà chưa đăng ký. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const r = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(r('i18n.js'));
vm.runInNewContext(fs.readFileSync(r('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const mau = {
  'Không tải được học viên.': 'Could not load the students.',
  'Lớp đã có học viên cùng họ tên và ngày sinh. Vẫn thêm?': 'The class already has a student with the same full name and date of birth. Add anyway?',
  'Xoá mục "Ăn trưa"?': 'Delete the item "Ăn trưa"?',
  '🚨 XÁC NHẬN BÁO THIẾU cho em "An" — sẽ gửi cảnh báo khẩn ngay cho Ban Tổ Chức. Tiếp tục?': '🚨 CONFIRM MISSING-CHILD REPORT for "An" — an urgent alert will be sent to the Organizing Committee right away. Continue?',
  'Xoá việc "Dọn sân"?': 'Delete the task "Dọn sân"?',
  'Xoá câu hỏi này?': 'Delete this question?', 'Xoá vĩnh viễn 3 câu hỏi đã chọn?': 'Permanently delete the 3 selected questions?',
  'Xoá loại chứng nhận "Rước Lễ"?': 'Delete the certificate type "Rước Lễ"?', 'Xoá Nguyễn An khỏi lớp? Toàn bộ điểm danh và điểm sẽ mất.': 'Remove Nguyễn An from the class? All attendance and grades will be lost.',
  'Khoá sổ điểm HK1? Sau khi khoá sẽ không nhập/sửa điểm kỳ này được nữa.': 'Lock the HK1 gradebook? Once locked, grades for this term can no longer be entered or edited.',
  'Mở khoá sổ điểm HK2 để tiếp tục nhập điểm?': 'Unlock the HK2 gradebook to continue entering grades?',
  'Xoá vĩnh viễn ảnh/video này khỏi thư viện?': 'Permanently delete this photo/video from the gallery?'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);

const i18n = fs.readFileSync(r('i18n.js'), 'utf8');
assert(/\['alert','confirm','prompt'\]\.forEach/.test(i18n), 'i18n.js phải bọc alert/confirm/prompt');
assert(/lang\(\)==='en' && !printing/.test(i18n), 'chỉ dịch khi English và không đang in');

/* mọi lời gọi native trong mã nguồn phải nằm trong danh sách đã đăng ký (14 chỗ) — thêm chỗ mới thì phải thêm bản Anh rồi cập nhật số này */
const dem = [];
(function quet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { quet(p); continue; }
    if (!/\.js$/.test(e.name) || /tu-dien|i18n\.js$/.test(e.name)) continue;
    const src = fs.readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    for (const l of src.split('\n')) if (/(^|[^\w.])(root\.|window\.)?(alert|confirm|prompt)\(/.test(l) && !/function |showRedAlert|\.confirm\s*=|confirmText|onConfirm/.test(l.replace(/'[^']*'/g, ''))) dem.push(e.name);
  }
})(path.join(__dirname, '..', 'src', 'renderer', 'js'));
assert.strictEqual(dem.length, 14, 'số lời gọi alert/confirm trong mã đổi (' + dem.length + '): ' + dem.join(', '));
console.log('i18n-hopthoai-goc: tất cả test đạt');
