'use strict';
/* 4.5.5 — Kiểm tra máy (may-test.js) phải có bản Anh; trang in thử, giấy chứng nhận mẫu và báo cáo giữ tiếng Việt;
 * đường dẫn thư mục, tên tệp PDF là dữ liệu (data-no-i18n). */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const nguonGoc = fs.readFileSync(js('may-test.js'), 'utf8');

const mau = {
  '1. Camera thật — quét QR': '1. Real camera — scan a QR code', '3. In giấy A4': '3. Print on A4 paper', '5. Lưu PDF giấy chứng nhận': '5. Save the certificate as PDF',
  'Chưa thử': 'Not tried', 'Đạt': 'Pass', 'Lỗi': 'Fail', 'Bỏ qua': 'Skip', 'Sao chép báo cáo': 'Copy report', 'Xóa kết quả': 'Clear results',
  'Đã sao chép báo cáo. Dán vào tin nhắn để gửi lại.': 'Report copied. Paste it into a message to send it back.',
  'Camera đã mở (Camera HD). Đưa mã QR vào khung — dùng mã bên dưới (chụp bằng điện thoại rồi đưa màn hình điện thoại ra trước camera) hoặc thẻ QR/trang in thử.': 'Camera is on (Camera HD). Hold a QR code in front of it — use the code below (photograph it with a phone, then hold the phone screen up to the camera) or a QR card / the test print page.',
  'Camera đã mở. Đưa mã QR vào khung — dùng mã bên dưới (chụp bằng điện thoại rồi đưa màn hình điện thoại ra trước camera) hoặc thẻ QR/trang in thử.': 'Camera is on. Hold a QR code in front of it — use the code below (photograph it with a phone, then hold the phone screen up to the camera) or a QR card / the test print page.',
  'Đọc được mã: SFIDES-THU-AB12CD': 'Code read: SFIDES-THU-AB12CD', 'Không mở được camera: x': 'Could not open the camera: x', 'Không mở được bản xem trước: x': 'Could not open the print preview: x',
  '✓ Ghi tệp kiem-tra-may-ab.sfides (60 byte): xong sau 12 ms': '✓ Wrote file kiem-tra-may-ab.sfides (60 bytes): done in 12 ms',
  '✓ Thấy tệp từ máy khác: kiem-tra-may-cd.sfides — ghi cách đây ~3 phút': '✓ Found a file from another device: kiem-tra-may-cd.sfides — written ~3 min ago',
  'Đã xóa 2 tệp thử trong thư mục chung.': 'Deleted 2 test file(s) in the shared folder.',
  '✓ Đã thả sang cột "Đang làm" (1 lần).': '✓ Dropped into column "In progress" (1 time(s)).',
  '✓ Đã tạo PDF sau 120 ms. Chọn nơi lưu (nếu hộp thoại hiện ra), mở tệp': '✓ PDF created in 120 ms. Choose where to save it (if a dialog appears), open the file',
  '✗ Không tạo được PDF: x': '✗ Could not create the PDF: x', '✗ Chưa chọn thư mục chung.': '✗ No shared folder chosen.',
  'Cần': 'You need', 'hai máy': 'two devices', 'một thư mục Drive': 'one Drive folder', 'ngang': 'landscape', 'logo SFides': 'SFides logo'
};
for (const k of Object.keys(mau)) assert.strictEqual(I.translate(k), mau[k], k);

/* mọi chữ Việt trong mã nguồn hiển thị phải dịch được (hoặc nằm trong mẫu ở trên làm mảnh của câu ghép, hoặc là chữ cố ý giữ tiếng Việt) */
let src = nguonGoc.replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '');
const cat = (a, b) => { const i = src.indexOf(a), j = src.indexOf(b); assert(i > 0 && j > i, a); src = src.slice(0, i) + src.slice(j); };
cat('function printBody(', 'function printTest(');   /* trang in thử: giữ tiếng Việt (kiểm chữ có dấu trên giấy) */
cat('function sampleCert(', 'async function pdfTest('); /* giấy chứng nhận mẫu: giữ tiếng Việt */
cat('function report(', 'function copy(');             /* báo cáo gửi lại cho người làm app: giữ tiếng Việt */
cat('var DRIVE_HINT', 'async function driveShow(');   /* biểu thức dò tên thư mục, không hiển thị */
const giuViet = new Set(['đọc:', 'không có mediaDevices', 'thiếu jsQR', 'thấy tệp máy khác', 'thả được sang cột Hoàn thành', 'khung đọc',
  'Đạt', 'Lỗi', 'Bỏ qua', 'Chưa thử',
  'TRANG IN THỬ — A4 DỌC', 'TRANG IN THỬ — A4 NGANG' /* tiêu đề tờ in: giữ tiếng Việt */]);
const manh = t => Object.keys(mau).some(k => k.includes(t)) || Object.keys(mau).some(k => I.translate(k) !== k && k.includes(t));
const sot = [];
for (const line of src.split('\n')) {
  if (/console\.|\.className|querySelector|getAttribute|hasAttribute|dataset/.test(line) && !/note\(|innerHTML|say\(/.test(line)) continue;
  for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
    const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
    if (t && VI.test(t) && I.translate(t) === t && !/^[ ,.:;—'"()+-]+$/.test(t) && !manh(t) && !giuViet.has(t)) sot.push(t);
  }
}
assert.deepStrictEqual([...new Set(sot)], [], 'chữ Việt chưa có bản Anh trong may-test.js');

assert.ok(/<b data-no-i18n>'\+esc\(d\)/.test(nguonGoc), 'đường dẫn thư mục phải là data-no-i18n');
assert.ok(/giay-chung-nhan-….pdf<\/b>/.test(nguonGoc) && /<b data-no-i18n>giay-chung-nhan/.test(nguonGoc), 'tên tệp PDF phải là data-no-i18n');
assert.ok(/return '<div data-no-i18n><p style/.test(nguonGoc), 'trang in thử phải giữ tiếng Việt (data-no-i18n)');
assert.ok(/colName\(col\.getAttribute\('data-dcol'\)\)/.test(nguonGoc), 'tên cột ghi chú phải lấy từ danh sách, không đọc từ màn hình đã dịch');
console.log('i18n-kiemtramay: tất cả test đạt');
