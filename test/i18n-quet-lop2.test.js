'use strict';
/* 4.8.4 — rà Lớp Giáo Lý 10–14: nhập hàng loạt, sinh đề, lên lớp, chứng nhận; ngoại lệ của 10–14 đã phân loại hết (đề thi, giấy chứng nhận giữ tiếng Việt) */
const assert = require('assert'), Q = require('../tools/lib/quet-chu.js'), S = require('../tools/quet-tu-dien.js');
const I = Q.dich();
const mau = {
  'Đáp án B': 'Answer B', 'Không có học viên đạt.': 'No students passed.', 'Không có học viên không đạt.': 'No students failed.',
  'Không có học viên nào được chuyển (đã có 2 em trong lớp đích).': 'No students were moved (2 already in the target class).',
  '(hiện: 2020-01-01)': '(current: 2020-01-01)', 'Cập nhật 3, bỏ qua 1, lỗi 2: x': 'Updated 3, skipped 1, failed 2: x',
  '⚠️ Đã có ngày Rửa Tội (3) — mặc định BỎ QUA': '⚠️ Baptism date already set (3) — skipped by default',
  'Nguyễn An — Rửa Tội (đã cấp ngày 01/02/2020)': 'Nguyễn An — Baptism (issued on 01/02/2020)',
  'In dòng "Cha mẹ đỡ đầu"': 'Print the "Godparents" line',
  'In dòng "Người phối ngẫu" (dùng cho Hôn Phối)': 'Print the "Spouse" line (for Marriage)'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
for (const k of ['Thiếu 2 câu mức TB (tự luận)', 'Thiếu 1 câu mức Dễ (trắc nghiệm)', 'Đã phân tích 3 câu — 1 câu cần sửa']) { const t = I.translate(k); assert(t !== k && !Q.VI.test(t), k + ' → ' + t); }
/* gợi ý nhập hàng loạt (placeholder có xuống dòng, thực thể &#10;) */
const ph = 'Câu: <nội dung>\nA. ...\n*B. ...      (dấu * = đáp án đúng)\nC. ...\nD. ...\n\n(mỗi câu cách nhau 1 dòng trống)';
assert(/^Question: <text>/.test(I.translate(ph)) && !Q.VI.test(I.translate(ph)));
assert.strictEqual(Q.manhHtml('<textarea placeholder="Câu: &lt;a&gt;&#10;B"></textarea>')[0], 'Câu: <a> B', 'bộ quét giải mã thực thể trong thuộc tính');
const nl = S.docNL(), chua = Object.keys(nl).filter(k => /^giaoly\/1[0-4]-/.test(k) && /^(chua-phan-loai|thieu)$/.test(nl[k]));
assert.deepStrictEqual(chua, [], 'Lớp Giáo Lý 10–14 còn mục chưa phân loại');
console.log('OK i18n-quet-lop2:', Object.keys(mau).length + 4, 'câu; 10–14 đã phân loại hết');
