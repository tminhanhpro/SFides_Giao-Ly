'use strict';
/* 4.6.2 — toast và hộp thoại DOM dùng chung (core.js, 00-in-an.js, accounts, đồng bộ): mọi câu tiếng Việt trong lời gọi toast phải có bản Anh;
 * câu ghép từ nhiều mảnh được ghép lại (phần động thay bằng dữ liệu mẫu) rồi mới dịch; khung giấy in không bị dịch. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const root = path.join(__dirname, '..', 'src', 'renderer', 'js');
const I = require(path.join(root, 'i18n.js'));
vm.runInNewContext(fs.readFileSync(path.join(root, 'i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;

/* ---- 1) tách đối số đầu của mọi lời gọi toast / T / window.toast, ghép các mảnh chữ, phần động → dữ liệu mẫu ---- */
function balanced(s, i) { let d = 0, q = null; for (let j = i; j < s.length; j++) { const c = s[j]; if (q) { if (c === '\\') { j++; continue; } if (c === q) q = null; continue; } if (c === "'" || c === '"' || c === '`') { q = c; continue; } if (c === '(') d++; else if (c === ')') { d--; if (d === 0) return j; } } return -1; }
function splitTop(s, ch) { const r = []; let d = 0, q = null, cur = ''; for (let j = 0; j < s.length; j++) { const c = s[j]; if (q) { cur += c; if (c === '\\') { cur += s[++j]; continue; } if (c === q) q = null; continue; } if (c === "'" || c === '"' || c === '`') { q = c; cur += c; continue; } if ('([{'.includes(c)) d++; if (')]}'.includes(c)) d--; if (c === ch && d === 0) { r.push(cur); cur = ''; continue; } cur += c; } r.push(cur); return r; }
const lit = t => { const m = /^(['"])([\s\S]*)\1$/.exec(t.trim()); return m ? m[2].replace(/\\(.)/g, '$1') : null; };
const goi = [];
(function quet(d) {
  for (const e of fs.readdirSync(d, { withFileTypes: true })) {
    const p = path.join(d, e.name);
    if (e.isDirectory()) { quet(p); continue; }
    if (!/\.js$/.test(e.name) || /tu-dien|i18n\.js$/.test(e.name)) continue;
    const src = fs.readFileSync(p, 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
    const re = /(?<![\w.])(?:window\.)?(?:toast|T)\(/g; let m;
    while ((m = re.exec(src))) {
      const a = m.index + m[0].length - 1, b = balanced(src, a); if (b < 0) continue;
      const toks = splitTop(splitTop(src.slice(a + 1, b), ',')[0], '+');
      let out = '', tern = false;
      for (const t of toks) { const l = lit(t); if (l !== null) out += l; else { out += '\u0001'; if (/\?/.test(t)) tern = true; } }
      if (VI.test(out)) goi.push({ f: e.name, out, tern });
    }
  }
})(root);
assert(goi.length > 200, 'quét được ' + goi.length + ' lời gọi toast tiếng Việt (mong đợi > 200)');

/* câu có phần chọn bằng toán tử ?: được ghép sẵn ở đây (thử cả hai nhánh) */
const NHANH = {
  '\u0001 thất bại: \u0001': ['Cập nhật thất bại: x', 'Lưu thất bại: x'],
  'Đã chuyển \u0001 học viên lên lớp \u0001 thành công.\u0001': ['Đã chuyển 3 học viên lên lớp Rước Lễ 2 thành công.', 'Đã chuyển 3 học viên lên lớp Rước Lễ 2 thành công. Bỏ qua 1 em đã có sẵn.'],
  'Cập nhật \u0001, bỏ qua \u0001\u0001.': ['Cập nhật 3, bỏ qua 1.', 'Cập nhật 3, bỏ qua 1. Đã thêm 2 dòng vào Sổ Bộ Bí Tích.'],
  'Đã gán \u0001 em\u0001.': ['Đã gán 3 em.', 'Đã gán 3 em — 1 em lỗi.'],
  'Đã nhập: thêm \u0001, cập nhật \u0001, xóa \u0001, giữ bản máy này \u0001, tệp \u0001.\u0001': ['Đã nhập: thêm 1, cập nhật 2, xóa 3, giữ bản máy này 4, tệp 5.', 'Đã nhập: thêm 1, cập nhật 2, xóa 3, giữ bản máy này 4, tệp 5. Ứng dụng sẽ tải lại.'],
  'Lưu thất bại (bảng giao_ly_cau_hoi): \u0001\u0001': ['Lưu thất bại (bảng giao_ly_cau_hoi): lỗi', 'Lưu thất bại (bảng giao_ly_cau_hoi): lỗi — đã lưu được 2 câu.'],
  'Lưu tất cả thất bại (bảng giao_ly_cau_hoi): \u0001\u0001': ['Lưu tất cả thất bại (bảng giao_ly_cau_hoi): lỗi', 'Lưu tất cả thất bại (bảng giao_ly_cau_hoi): lỗi — đã lưu được 2 câu.']
};
const sot = [];
for (const g of goi) {
  const mau = NHANH[g.out] || [g.out.replace(/\u0001/g, 'x'), g.out.replace(/\u0001/g, '3')];
  /* các câu thuộc mẫu số chỉ khớp khi phần động là số, câu còn lại khớp với chữ: đạt nếu MỘT trong các mẫu dịch được */
  const ok = NHANH[g.out] ? mau.every(s => I.translate(s) !== s) : mau.some(s => I.translate(s) !== s);
  if (!ok) sot.push(g.f + ': ' + g.out.replace(/\u0001/g, '‹…›'));
}
assert.deepStrictEqual([...new Set(sot)], [], 'toast thiếu bản Anh');

/* ---- 2) câu ghép mẫu, kiểm đúng nội dung ---- */
const mau = {
  'Đã tạo lớp': 'Class created', 'Đã xoá lớp Rước Lễ 1': 'Class Rước Lễ 1 deleted', 'Đã lưu phân công GLV (3 người)': 'Catechist assignments saved (3)',
  'Đã thêm 2 người, bỏ qua 1 người đã có.': 'Added 2 people, skipped 1 already in the class.', 'Đã xoá Nguyễn An khỏi lớp.': 'Nguyễn An removed from the class.',
  'Lưu điểm danh thất bại (bảng giao_ly_diem_danh): timeout': 'Could not save attendance: timeout',
  'Lưu thất bại (bảng giao_ly_cau_hoi): lỗi — đã lưu được 2 câu.': 'Could not save: lỗi — 2 question(s) were saved.',
  'Đã chuyển 3 học viên lên lớp Rước Lễ 2 thành công. Bỏ qua 1 em đã có sẵn.': 'Promoted 3 student(s) to class Rước Lễ 2. Skipped 1 already there.',
  'Cập nhật 3, bỏ qua 1. Đã thêm 2 dòng vào Sổ Bộ Bí Tích.': 'Updated 3, skipped 1. Added 2 row(s) to the sacrament register.',
  'Đã gán 3 em — 1 em lỗi.': 'Assigned 3 child(ren) — 1 failed.',
  'Đã nhập: thêm 1, cập nhật 2, xóa 3, giữ bản máy này 4, tệp 5. Ứng dụng sẽ tải lại.': 'Imported: 1 added, 2 updated, 3 deleted, 4 kept from this device, 5 files. The app will reload.',
  'Đã tạo gói: 12 bản ghi, 3 tệp.': 'Package created: 12 records, 3 files.',
  /* hộp thoại xoá dùng chung */
  'Nhập mật khẩu để xoá lớp giáo lý "Rước Lễ 1".': 'Enter your password to delete the catechism class "Rước Lễ 1".',
  'Nhập mật khẩu để xoá bản ghi.': 'Enter your password to delete the record.', 'Nhập mật khẩu để xoá sự kiện.': 'Enter your password to delete the event.',
  'lớp giáo lý "Rước Lễ 1"?': 'the catechism class "Rước Lễ 1"?', 'đăng ký học giáo lý của "Lê Văn C"?': 'the catechism registration of "Lê Văn C"?',
  'Bạn có chắc chắn muốn': 'Are you sure you want to', 'XÓA HOÀN TOÀN': 'PERMANENTLY DELETE', 'KHÔNG THỂ KHÔI PHỤC': 'CANNOT BE UNDONE', 'Thao tác này ': 'This action ',
  '⚠️ Cảnh Báo Xác Nhận Xóa': '⚠️ Confirm deletion warning', 'HỦY BỎ': 'CANCEL', 'XÁC NHẬN XÓA HOÀN TOÀN': 'CONFIRM PERMANENT DELETION', 'Xác nhận': 'Confirm', 'Hủy': 'Cancel',
  'Đồng ý': 'OK', 'Đóng': 'Close', 'Thao tác': 'Actions', 'Không có thao tác nào.': 'No actions available.',
  '← Quay lại': '← Back', '🖨 In ngay': '🖨 Print now'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);

/* ---- 3) mã: khung giấy xem trước có data-no-i18n (giống bản in), thanh công cụ thì không; sfPrompt dùng chữ đã có trong từ điển ---- */
const inAn = fs.readFileSync(path.join(root, 'giaoly', '00-in-an.js'), 'utf8');
assert(/class="gx-paper" data-no-i18n/.test(inAn), 'khung giấy phải có data-no-i18n');
assert(!/gxPrintView[^\n]*data-no-i18n/.test(inAn), 'thanh công cụ xem trước phải được dịch');
const core = fs.readFileSync(path.join(root, 'core.js'), 'utf8');
for (const c of ['Hủy', 'Đồng ý', 'Xác nhận', 'Xác Nhận']) assert(I.translate(c) !== c, c);
for (const id of ['gxBigDialogInput']) assert(core.includes(id));
console.log('i18n-hopthoai-dom: tất cả test đạt (' + goi.length + ' lời gọi toast)');
