'use strict';
/* 4.4.3 — Mọi chữ tiếng Việt (kể cả toast/confirm) ở Phân Công, Thu Chi, Thư Viện Ảnh, Khảo Sát phải có bản Anh.
 * Báo cáo PDF + file Excel thu chi giữ tiếng Việt (bản in/xuất); dữ liệu người dùng nhập có data-no-i18n. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
let src = fs.readFileSync(js('giaoly/15-su-kien.js'), 'utf8');
src = src.slice(src.indexOf('async function renderKanbanTab'));
src = src.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
  /* bản in PDF + Excel giữ tiếng Việt */
  .replace(/function exportBudgetPdf[\s\S]*?(?=function exportBudgetExcel)/, '').replace(/function exportBudgetExcel[\s\S]*?(?=\/\* ---------- THƯ VIỆN ẢNH)/, '');
/* Không dịch: mảnh ghép của câu dài (đã có mẫu), dòng log, nhãn mã */
const BO = [/:$/, /^Khảo sát: $/, /^Hạn: ?$/, /^\(Quá hạn\)$/, /^Đã tải lên$/, /^tệp[.,]?$/, /^tệp lỗi \(vd "$/, /^Ngưng khảo sát "$/, /^"\? Kết quả cũ .*ngưng\.$/, /^\)\? Không thể hoàn tác\.$/, /^[ ,.:;—'"()+-]+$/, /^Xoá (việc|dòng) "$/, /^\. Bấm "Sửa" trên khảo sát vừa tạo .*$/, /^Kết Quả Khảo Sát \($/, /^câu trả lời\)$/, /^đánh giá\)$/, /^"\)?\? ?$/];
const sot = [];
for (const line of src.split('\n')) {
  if (/console\.|indexOf\(|\.className|querySelector/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ').replace(/&amp;/g, '&');
    if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t))) sot.push(t);
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
/* các câu ghép từ nhiều mảnh phải dịch được khi đã ghép đủ */
const mau = {
  'Chưa Nhận (3)': 'Not started (3)', 'Hạn: 18/12/2026 (Quá hạn)': 'Due: 18/12/2026 (Overdue)', 'Hạn: 18/12/2026': 'Due: 18/12/2026', '2 việc con': '2 subtasks', '1 việc con': '1 subtask', '🌙 Tối': '🌙 Dark', '☀️ Sáng': '☀️ Light', 'Tối': 'Evening', 'Sáng': 'Morning',
  '(Huynh Trưởng)': '(Youth leader)', 'Xoá việc "Dọn bếp"?': 'Delete the task "Dọn bếp"?', 'Đã tải lên 3 tệp.': 'Uploaded 3 file(s).',
  'Đã tải lên 2 tệp, 1 tệp lỗi (vd "a.jpg").': 'Uploaded 2 file(s); 1 failed (e.g. "a.jpg").', 'Kết Quả Khảo Sát (4 câu trả lời)': 'Survey results (4 answers)',
  'Xoá dòng "Mua nước" (120.000đ)? Không thể hoàn tác.': 'Delete the row "Mua nước" (120.000đ)? This cannot be undone.',
  'Ngưng khảo sát "Góp ý"? Kết quả cũ vẫn được giữ để xem — có thể tạo khảo sát mới sau khi ngưng.': 'Stop the survey "Góp ý"? Old results are kept for viewing — you can create a new survey after stopping.',
  'Không tải được Sổ Thu Chi: lỗi mạng': 'Could not load the ledger: lỗi mạng', 'Gửi thất bại: x': 'Could not send: x', '(1 đánh giá)': '(1 rating)', '(3 đánh giá)': '(3 ratings)', 'Trung bình:': 'Average:',
  'Không thể chuyển trạng thái (bạn có được giao việc này không?): x': 'Could not change the status (are you assigned to this task?): x', 'Cột không hợp lệ ("abc") — không thể chuyển trạng thái.': 'Invalid column ("abc") — cannot change the status.',
  'Đã tạo khảo sát nhưng thêm câu hỏi thất bại: e. Bấm "Sửa" trên khảo sát vừa tạo để thêm lại câu hỏi.': 'The survey was created but adding questions failed: e. Click "Edit" on the new survey to add them again.',
  '🚩 Sự Kiện & Ngoại Khóa': '🚩 Events & Activities'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);
console.log('i18n-sukien3: tất cả test đạt');
