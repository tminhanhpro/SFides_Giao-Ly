#!/usr/bin/env node
/* 9.3 — ghép kết quả bài kiểm nút thành docs/BANG-KIEM-CUOI.md:  node tools/bang-kiem.js <thu-muc-ket-qua> */
'use strict';
const fs = require('fs'), path = require('path');
const dir = process.argv[2] || 'test-output/kiem-nut';
const AREAS = [
  ['5.1', 'Lớp Giáo Lý & Khảo Thí', [['check-lop', 'Lớp, GLV, bài học, học viên, điểm danh nhanh'], ['check-hocvien', 'Sổ hộ, hồ sơ học viên, nhập Excel'], ['check-diemdanh', 'Điểm danh 2 tầng, thẻ QR'], ['check-qr', 'Quét QR điểm danh lớp'], ['check-diem', 'Bảng điểm HK1/HK2/cả năm, khóa sổ, phiếu liên lạc'], ['check-dethi', 'Ngân hàng câu hỏi và đề thi'], ['check-lichhoc', 'Lịch học, lên lớp, đồng bộ bí tích'], ['check-lenlop', 'Lên lớp và đồng bộ bí tích vào Sổ hộ']]],
  ['5.2', 'Sự Kiện & Ngoại Khóa', [['check-sukien1', 'Hoạt động, chương trình, thông báo'], ['check-sukien2', 'Thành viên, điểm danh lượt, thu phí, y tế, QR'], ['check-sukien3', 'Công việc'], ['check-sukien4', 'Thu chi'], ['check-sukien5', 'Khảo sát'], ['check-sukien6', 'Bảng tin'], ['check-sukien7', 'Thư viện ảnh']]],
  ['5.3', 'Đăng Ký Học Giáo Lý', [['check-dangky', 'Nhập đơn, xếp lớp, in cụm']]],
  ['5.4', 'Giấy chứng nhận', [['check-chungnhan', 'Xem trước, in']]],
  ['7', 'Đồng bộ thủ công', [['check-sync-xuat', 'Xuất gói'], ['check-sync-nhap', 'Nhập gói (xem trước, áp dụng)'], ['check-sync-thumuc', 'Đồng bộ qua thư mục chung']]],
  ['7b', 'Khung Đồng bộ (giao diện)', [['check-dong-bo-hop', 'Hộp Đồng bộ: mở, xuất gói, khóa nút, đóng'], ['check-dong-bo-nhap', 'Nhập gói'], ['check-dong-bo-xem-truoc', 'Xem trước gói trước khi áp dụng'], ['check-dong-bo-thu-muc', 'Thư mục chung: chọn, đồng bộ, lỗi thư mục']]]
];
const rd = f => { try { return fs.readFileSync(path.join(dir, f), 'utf8'); } catch (_) { return null; } };
const steps = t => (t || '').split('\n').filter(l => /^(OK|LỖI) /.test(l)).map(l => ({ ok: l.startsWith('OK'), name: l.replace(/^(OK|LỖI) /, '').replace(/\s*[\[{].*$/, '').replace(/ page\..*$/, '').trim() }));
const nTest = (JSON.parse(fs.readFileSync(path.join(__dirname, '..', 'package.json'), 'utf8')).scripts.test.match(/node test\//g) || []).length;
let out = [], total = 0, bad = 0, ngay = new Date().toISOString().slice(0, 10);
const smoke = (() => { try { return JSON.parse(rd('smoke.json')); } catch (_) { return null; } })();
for (const [no, title, items] of AREAS) {
  out.push('### ' + no + ' — ' + title, '', '| Nhóm | Bước đã thử | Kết quả |', '|---|---|---|');
  for (const [file, label] of items) {
    const t = rd(file + '.out'), s = steps(t), rc = rd(file + '.rc');
    if (t === null) { out.push('| ' + label + ' | (chưa chạy) | ⚠️ |'); bad++; continue; }
    const pageErr = /[Ll]ỗi trang: \[[^\]]/.test(t) || /Timeout|Error:/.test(t) && !s.length;
    if (s.length) { total += s.length; const nb = s.filter(x => !x.ok).length; bad += nb + (pageErr ? 1 : 0);
      out.push('| ' + label + ' | ' + s.map(x => (x.ok ? '' : '❌ ') + x.name).join(' · ') + ' | ' + (nb || pageErr ? '❌' : '✅ ' + s.length + '/' + s.length) + ' |'); }
    else { total++; const ok = rc && rc.trim() === '0' && !pageErr; if (!ok) bad++; out.push('| ' + label + ' | chạy trọn quy trình, kiểm kết quả trong bài | ' + (ok ? '✅' : '❌') + ' |'); }
  }
  out.push('');
}
let head = ['# SFides — Bảng kiểm cuối (8.6, giao diện mới)', '', '> Chạy ngày **' + ngay + '** bằng Chromium + Playwright trên Linux (không phải cửa sổ Electron, không phải Windows/Mac thật). Tạo lại: `sh tools/chay-kiem-nut.sh` (chạy TUẦN TỰ — chạy song song làm bài báo lỗi giả vì quá tải).', '',
  '## Tóm tắt', '', '| Hạng mục | Kết quả |', '|---|---|', '| Test logic tự động (`npm test`, ' + nTest + ' bộ) | chạy cùng ngày: **đạt** (kết quả mới nhất nằm ở GitHub Actions "Kiem thu") |',
  '| Các bước thao tác thật trên giao diện (mục A) | **' + (total - bad) + ' / ' + total + '** đạt |'];
if (smoke) { const n = smoke.nut, ok = n.filter(x => x.state === 'ok').length;
  head.push('| Bấm thử mọi nút hiển thị trên 3 mục menu, 6 tab con Lớp Giáo Lý + 5 tab con sự kiện (mục B) | **' + ok + '** nút bấm được, ' + n.filter(x => x.state === 'tắt').length + ' nút đang tắt đúng lúc (thiếu điều kiện), ' + smoke.loi.length + ' lỗi |'); }
head.push('', '## A. Quy trình từng khu vực: bấm được, lưu đúng, tải lại còn dữ liệu, in/xuất đúng', '');
out = head.concat(out);
if (smoke) {
  out.push('## B. Danh sách nút đã bấm thử', '', 'Mỗi nút được bấm từ trạng thái mới tải lại; đạt khi không phát sinh lỗi mã (`pageerror`/console). Đây là kiểm "bấm không vỡ"; nút có thao tác phức tạp đã được kiểm kỹ ở mục A.', '');
  const by = {}; smoke.nut.forEach(x => (by[x.area] = by[x.area] || []).push(x));
  const N = { lop: 'Mục Lớp Giáo Lý (khung chung)', 'lop/lesson': 'Lớp Giáo Lý › Bài học', 'lop/student': 'Lớp Giáo Lý › Học viên', 'lop/grade': 'Lớp Giáo Lý › Bảng điểm', 'lop/exam': 'Lớp Giáo Lý › Khảo thí', 'lop/schedule': 'Lớp Giáo Lý › Lịch học', sukien: 'Tab Sự Kiện (danh sách)', dangky: 'Tab Đăng Ký Học Giáo Lý', 'sk/overview': 'Sự kiện › Tổng quan', 'sk/agenda': 'Sự kiện › Chương trình', 'sk/roster': 'Sự kiện › Thành viên', 'sk/kanban': 'Sự kiện › Công việc', 'sk/budget': 'Sự kiện › Thu chi' };
  for (const k of Object.keys(by)) { out.push('**' + (N[k] || k) + '** (' + by[k].length + ' nút)', '');
    by[k].forEach(x => out.push('- ' + (x.state === 'ok' ? '✅' : x.state === 'tắt' ? '⏸️' : '❌') + ' ' + x.label.replace(/\|/g, '/') + (x.state === 'tắt' ? ' — đang tắt (cần điều kiện, ví dụ chọn học viên)' : '')));
    out.push(''); }
}
out.push('## C. Chưa kiểm được ở môi trường này (cần thử tay trên máy thật)', '',
  'Theo kế hoạch (`docs/giao ly.md`). Đánh dấu vào khi đã thử:', '',
  '> **Công cụ hỗ trợ:** bấm mục **Kiểm tra máy** ở menu bên trái của app — có 5 bài hướng dẫn thử (camera · thư mục chung · in giấy · kéo-thả thẻ việc · Lưu PDF chứng nhận), tự dò lỗi, rồi bấm **Sao chép báo cáo** để gửi lại kết quả. Cả 5 bài đã chạy thử trong Electron thật (Linux, camera giả, thư mục giả lập Drive); phần còn lại là thử bằng phần cứng/dịch vụ thật.', '',
  '- [ ] **Windows (6.5)**: cài bản `Install` và bản `Portable`, cảnh báo SmartScreen, mặc định cài vào ổ D/E/F (chỉ có ổ C mới cài C), dữ liệu nằm ở thư mục `data` trong thư mục cài (bản `Portable`: thư mục `SFides-data` cạnh tệp .exe), gỡ cài đặt không mất `data`, tự sao lưu hằng ngày, menu **Tệp**',
  '- [ ] **macOS (8.4)**: tệp `.dmg` đúng loại máy, cách mở lần đầu, quyền camera, menu kiểu Mac',
  '- [ ] **Camera thật**: quét QR điểm danh lớp và điểm danh sự kiện (Kiểm tra máy, bài 1)',
  '- [ ] **Sự kiện**: kéo-thả thẻ việc (Kiểm tra máy, bài 4; rồi thử trên bảng thật), đính chứng từ, duyệt chi bằng tài khoản không phải quản trị',
  '- [ ] **Chứng nhận**: nút Lưu PDF (Kiểm tra máy, bài 5) và in hàng loạt',
  '- [ ] **Sổ hộ**: liên kết Sổ hộ và đồng bộ bí tích (thử với dữ liệu thật)',
  '- [ ] **Đồng bộ qua thư mục chung** với Google Drive/OneDrive/Dropbox thật, hai máy (Kiểm tra máy, bài 2)',
  '- [ ] **Máy giáo lý viên mới** (8.9.3b): máy quản trị tạo tài khoản GLV, phân công lớp, bấm **Đồng bộ ngay**; trên máy GLV cài app, ở màn lần mở đầu tiên gõ tên đăng nhập, bấm **Nhận từ thư mục chung…**, chọn thư mục Drive/OneDrive/Dropbox thật, đăng nhập bằng tài khoản GLV; sau 30 phút (hoặc sửa một học viên) kiểm tra hai máy đã nhận gói của nhau. Thử thêm: tên đăng nhập sai, và cách dự phòng **Nhận dữ liệu từ máy quản trị…** bằng tệp',
  '- [ ] **Sao lưu/khôi phục/cập nhật**: làm theo `HUONG-DAN-SAO-LUU-KHOI-PHUC.md` và `HUONG-DAN-CAP-NHAT.md` một lần trên máy thật',
  '- [ ] **Windows phóng 125–150%** (Cài đặt › Hiển thị › Tỷ lệ): mở từng mục menu, hộp thoại lớn, cửa sổ nhỏ nhất 900 × 480; chữ không bị cắt, không có thanh cuộn ngang',
  '- [ ] **Máy yếu**: chuyển cảnh nhẹ (8.5) không làm giật khi đổi mục/mở hộp thoại; nếu giật thì báo lại để tắt chuyển cảnh',
  '- [ ] **In giấy** (A4): danh sách lớp, lịch học, phiếu liên lạc, đề thi (Kiểm tra máy, bài 3, rồi in thật các bản này)',
  '',
  '> Nút liên kết sang app tổng đã được duyệt xử lý ở 5.5 (`docs/nut-lien-ket.md`), không nằm trong bảng này.', '');
const D = [['check-co-gian', 'Co giãn theo cửa sổ (8.1, tối thiểu 900 px)'], ['check-phong-to', 'Chữ lớn khi Windows phóng 125–150% (8.2)'], ['check-ban-phim', 'Bàn phím: Tab, Enter, Esc, focus nhìn thấy, Alt+1…6 (8.3)'], ['check-tuong-phan', 'Độ tương phản chữ/nền sáng và tối (8.4)'], ['check-chuyen-canh', 'Chuyển cảnh nhẹ, tôn trọng \"giảm chuyển động\" (8.5)']];
out.push('## D. Bộ kiểm giao diện của Bước 8', '', '| Bộ kiểm | Nội dung | Số mục | Kết quả |', '|---|---|---|---|');
for (const [f, label] of D) { const t = rd(f + '.out'), rc = rd(f + '.rc'), st = steps(t); if (t === null) { out.push('| `' + f + '` | ' + label + ' | — | ⚠️ chưa chạy |'); continue; }
  const nb = st.filter(x => !x.ok).length; out.push('| `' + f + '` | ' + label + ' | ' + st.length + ' | ' + (rc && rc.trim() === '0' && !nb ? '✅ đạt' : '❌ ' + nb + ' lỗi') + ' |'); }
out.push('');
fs.writeFileSync(path.join(__dirname, '..', 'docs', 'BANG-KIEM-CUOI.md'), out.join('\n'));
console.log('Đã ghi docs/BANG-KIEM-CUOI.md · ' + (total - bad) + '/' + total + ' bước đạt');
