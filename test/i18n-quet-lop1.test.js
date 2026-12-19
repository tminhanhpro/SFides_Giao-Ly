'use strict';
/* 4.8.3 — rà Lớp Giáo Lý 00–09: nhãn ghép và nút hiện ra giao diện có bản Anh; ngoại lệ của 00–09 đã phân loại hết (tên ngành giữ nguyên như tên riêng) */
const assert = require('assert'), Q = require('../tools/lib/quet-chu.js'), S = require('../tools/quet-tu-dien.js');
const I = Q.dich();
const mau = {
  '🔓 Mở Khoá HK1': '🔓 Unlock Sem 1', '🔒 Khóa Sổ HK2': '🔒 Lock Sem 2', 'HH001 — (chưa có tên)': 'HH001 — (unnamed)', '(chưa có tên)': '(unnamed)',
  '— 12/12/2026 ? Hành động này không thể hoàn tác.': '— 12/12/2026 ? This cannot be undone.',
  '🏅 Chứng Nhận Hàng Loạt (3)': '🏅 Bulk certificates (3)', 'Cập nhật bài học thất bại: lỗi': 'Could not update lesson: lỗi', 'Lưu bài học thất bại: lỗi': 'Could not save lesson: lỗi',
  '✕ Lỗi xác minh mã QR': '✕ Could not verify the QR code'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
for (const n of ['Chiên Con', 'Ấu Nhi', 'Thiếu Nhi', 'Nghĩa Sĩ', 'Hiệp Sĩ', 'Dự Tòng', 'Hôn Nhân']) assert.strictEqual(I.translate(n), n, 'tên ngành là tên riêng, không dịch: ' + n);
const nl = S.docNL(), chua = Object.keys(nl).filter(k => /^giaoly\/0[0-9]-/.test(k) && /^(chua-phan-loai|thieu)$/.test(nl[k]));
assert.deepStrictEqual(chua, [], 'Lớp Giáo Lý 00–09 còn mục chưa phân loại');
console.log('OK i18n-quet-lop1:', Object.keys(mau).length, 'câu; 00–09 đã phân loại hết');
