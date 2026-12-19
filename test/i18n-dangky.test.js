'use strict';
/* 4.5.1 — Mọi chữ tiếng Việt ở Đăng Ký Học Giáo Lý (kể cả toast/confirm, hộp nhập đơn) phải có bản Anh.
 * Tờ in danh sách + ghi chú lưu vào dữ liệu giữ tiếng Việt; hộp mật khẩu / cảnh báo đỏ dùng chung để bước 4.6. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const doc = f => fs.readFileSync(js(f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
let a = doc('giaoly/13-dang-ky.js');
a = a.slice(0, a.indexOf('/* ---------- In danh sách 1 cụm'))   /* phần in + chuyển tab dưới đó xét riêng */
  + a.slice(a.indexOf('window.dkglPrintCluster')).replace(/var body = rows[\s\S]*?window\.openPrintView\([^\n]*\n/, '');
const nguon = a + '\n' + doc('dang-ky-nhap.js');
const BO = [/:$/, /^[ ,.:;—'"()+-]+$/, /^Xoá "$/, /^Chuyển từ Đăng Ký Học Giáo Lý — mã tra cứu $/, /^\(Quá hạn\)$/, /^"\)?\? ?$/, /^" vào lớp $/, /^Chuyển "$/, /^" Vào Lớp$/, /^đăng ký học giáo lý của "$/, /^\)$/, /^người\)$/, /^Chuyển từ Đăng Ký Học Giáo Lý — mã tra cứu$/, /^Đã chuyển "$/, /^" vào lớp$/];
const sot = [];
for (const line of nguon.split('\n')) {
  if (/console\.|indexOf\(|\.className|querySelector|openPrintView|title:|subtitle:|toLocaleString|toLocaleDateString|localeCompare/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ').replace(/&amp;|&times;/g, '');
    if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t))) sot.push(t);
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
const mau = {
  '(1 người)': '(1 person)', '(5 người)': '(5 people)', '— Năm học 2025-2026': '— School year 2025-2026', 'Chuyển "Nguyễn A" Vào Lớp': 'Move "Nguyễn A" to class',
  'Đã chuyển "Nguyễn A" vào lớp Rước Lễ 1.': 'Moved "Nguyễn A" to class Rước Lễ 1.', 'đăng ký học giáo lý của "Nguyễn A"?': 'the catechism registration of "Nguyễn A"?',
  'Lưu thất bại: x': 'Could not save: x', 'Xoá thất bại: x': 'Could not delete: x', 'Không tải được danh sách lớp: x': 'Could not load the class list: x',
  'Lỗi tải danh sách (bảng pastoral_registrations): x': 'Could not load the list (table pastoral_registrations): x', '📚 Chưa chọn lớp mong muốn': '📚 No preferred class chosen',
  'Dự tòng': 'Catechumen', 'Giáo lý': 'Catechism'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
/* dữ liệu người nhập trong bảng/chi tiết phải có data-no-i18n */
const g = fs.readFileSync(js('giaoly/13-dang-ky.js'), 'utf8');
for (const f of ['full_name', 'phone', 'zone', 'created_at', 'birth_date', 'note', 'lookup_code', 'class_level'])
  assert.ok(new RegExp('data-no-i18n[^\\n]{0,80}esc\\([^\\n]{0,30}' + f).test(g), 'thiếu data-no-i18n cho ' + f);
console.log('i18n-dangky: tất cả test đạt');
