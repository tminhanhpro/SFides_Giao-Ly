'use strict';
/* Mọi chữ tiếng Việt hiện trên giao diện Lớp Giáo Lý (trừ toast/alert/confirm — bước 4.6) phải có bản Anh. */
const assert = require('assert'), fs = require('fs'), path = require('path'), vm = require('vm');
const js = f => path.join(__dirname, '..', 'src', 'renderer', 'js', f);
const I = require(js('i18n.js'));
vm.runInNewContext(fs.readFileSync(js('i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const VI = /[àáảãạăằắẳẵặâầấẩẫậđèéẻẽẹêềếểễệìíỉĩịòóỏõọôồốổỗộơờớởỡợùúủũụưừứửữựỳýỷỹỵ]/i;
const FILES = ['03-lop.js', '06-sua-lop.js', '07-diem-danh.js', '02-qr-diem-danh.js', '04-bai-hoc.js', '01-hoc-vien-chung.js', '05-hoc-vien.js', '../hocvien-hoso.js', '../hocvien-excel.js', '../so-ho.js', '12-len-lop.js', '14-chung-nhan.js', '09-bang-diem.js', '10-de-thi.js', '08-lich-hoc.js'];
/* Không dịch: tên ngành (rà ở 4.7), chữ chỉ dùng trong mã, câu chỉ xuất hiện ở toast/confirm hoặc đã có mẫu */
const BO = [
  /* 5.2 — ô thống kê: mảnh ghép "N/M" + "học viên đã có điểm" (đã có mẫu regex trong từ điển; quét thật ở tools/check-thong-ke.js) */
  /^học viên đã có điểm$/,
  /* 4.3.7 — tờ in lịch học A4 giữ tiếng Việt; "lúc" nằm trong câu xác nhận xoá (đã có mẫu) */
  /^(lúc|Chưa có lịch học\.|DANH SÁCH BÀI HỌC|Tiêu Đề|Nội Dung)$/,
  /* 4.3.6 — đoạn ghép từ nhiều mảnh (đã có mẫu trong từ điển, quét thật ở tools/check-tu-dien-khaothi.js), mẫu cú pháp nhập hàng loạt */
  /^(Đang có|câu|Đã chọn|câu hỏi khỏi ngân hàng\. Nhập mật khẩu của bạn để xác nhận\.|Đáp án '\+k\+'|💾 Lưu &amp; Nhập Câu Tiếp|Sau khi lưu: .*|Dòng header mẫu: .*|Đang lưu|câu \()$/,
/^(Tiêu chuẩn: .*|✅ Đạt \(|⚠️ Không đạt \(|\. Không có học viên nào bị.*|\(đã có|em trong lớp đích\)|Sẽ ghi mới \(|⚠️ Đã có ngày|\) — mặc định BỎ QUA|rửa tội|thánh thể|rước lễ|thêm sức|truyền chức|hôn phối|Chị|GIÁO PHẬN|GIÁO XỨ|GIẤY CHỨNG NHẬN BÍ TÍCH|Linh mục quản xứ|LINH MỤC QUẢN XỨ|Ký tên|(⚠️ )?Chưa ghi nhận đã lãnh|Danh sách sẽ cấp giấy \(|\(đã cấp ngày|\. Vẫn có thể.*|\. Nên bấm .*)$/, /^(học viên|Hợp lệ|· Lỗi|\(dòng lỗi sẽ bỏ qua\) · Trùng|Dòng|Đã lưu|Hộ)$/, /^(Lỗi tải học viên|tuổi\)|Đã thêm|người, bỏ qua|người đã có\.|Đã xoá|khỏi lớp\.|Nguyễn Văn A|GIÁO XỨ DŨNG LẠC|DANH SÁCH LỚP GIÁO LÝ|Ký Tên|Chưa có học viên\.|Giáo Lý Viên|Trưởng Ban Giáo Lý|Không tìm thấy khung in dùng chung\.)$/, /^(đang trống|thất bại|Cập nhật bài học|Lưu bài học|Đã .*bài học.*|Chưa có bài học\.|Không tìm thấy khung in\.|LỊCH HỌC GIÁO LÝ|— Ngày in|Đáp án đúng)$/, / —$/, /^(Chiên Con|Ấu Nhi|Thiếu Nhi|Nghĩa Sĩ|Hiệp Sĩ|Dự Tòng|Hôn Nhân)$/, /:$/, /^— Năm học$/, /^lớp giáo lý "$/, /^người\)$/, /^Đã lưu phân công GLV \($/, /^Phân Công GLV —$/, /^(Tổng|học viên\.|buổi.*|\(có phép|✅ Có mặt|❌ Vắng)$/];
const sot = [];
for (const f of FILES) {
  const src = fs.readFileSync(js('giaoly/' + f), 'utf8').replace(/\/\*[\s\S]*?\*\//g, '').replace(/^\s*\/\/.*$/gm, '')
    /* phiếu in giữ tiếng Việt; câu confirm khóa sổ để bước 4.6 */
    .replace(/async function toggleLock[\s\S]*?(?=async function load)/, '');
  for (const line of src.split('\n')) {
    if (/toast|\bT\(|alert\(|confirm\(|console|indexOf/i.test(line)) continue;
    for (const m of line.matchAll(/>([^<>'"`]*)<|>([^<>'"`]+)['`]|['`]([^<>'"`]*)<|'([^'<>]*)'|"([^"<>=]*)"/g)) {
      const t = (m.slice(1).find(Boolean) || '').trim().replace(/\s+/g, ' ');
      if (t && VI.test(t) && I.translate(t) === t && !BO.some(r => r.test(t))) sot.push(f + ': ' + t);
    }
  }
}
assert.deepStrictEqual([...new Set(sot)], []);
console.log('i18n-lop: tất cả test đạt (' + FILES.length + ' tệp)');
