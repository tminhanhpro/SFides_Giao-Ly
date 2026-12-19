#!/usr/bin/env node
/* 4.7 — bảng thuật ngữ giáo lý để duyệt: lấy bản Anh HIỆN TẠI từ i18n-tu-dien.js, đặt cạnh đề xuất.  node tools/thuat-ngu.js [--ghi]   (--ghi → docs/ux/THUAT-NGU-GIAO-LY.md)
 * Đã áp ở 4.7b: chạy lại phải ra 0 mục cần đổi. */
'use strict';
const fs = require('fs'), path = require('path'), vm = require('vm');
const I = require('../src/renderer/js/i18n.js'), dict = {};
const add = I.add; I.add = (w, p) => { Object.assign(dict, w); add(w, p); };
vm.runInNewContext(fs.readFileSync(path.join(__dirname, '..', 'src', 'renderer', 'js', 'i18n-tu-dien.js'), 'utf8'), { SfidesI18n: I });
const G = [
  ['Bí tích', [
    ['Rửa Tội', 'Baptism', 'Đúng chuẩn.'],
    ['Thêm Sức', 'Confirmation', 'Đúng chuẩn.'],
    ['Thánh Thể', 'Eucharist', 'Giữ. Giấy chứng nhận "Rước Lễ Lần Đầu" là dữ liệu có sẵn tiêu đề Anh "First Holy Communion Certificate" (app.js) — đúng chuẩn, không đổi.'],
    ['Hôn Phối', 'Matrimony', 'Chấp nhận được; "Marriage" thông dụng hơn với phụ huynh. Đề xuất giữ "Matrimony" (gọi đúng tên bí tích).'],
    ['Truyền Chức Thánh', 'Holy Orders', 'Đúng chuẩn.'],
    ['Dự tòng', 'Catechumen', 'Đúng chuẩn.'],
    ['Cha mẹ đỡ đầu', 'Godparents', 'Đúng chuẩn.'],
    ['Tên Thánh', 'Saint name', 'Giữ ("Baptismal name" cũng đúng nhưng "Saint name" sát chữ Việt hơn).']
  ]],
  ['Vai trò', [
    ['Giáo Lý Viên', 'Catechist', 'Đúng chuẩn. GLV viết tắt cũng dịch "Catechist".'],
    ['GLV chính', 'Lead catechist', 'Hiện chỉ "Lead" — thiếu chủ ngữ khi đứng riêng trong bảng phân công.'],
    ['GLV phụ', 'Assistant catechist', 'Hiện chỉ "Assistant".'],
    ['Huynh Trưởng', 'Youth leader', 'Giữ. Hiện có 10 chỗ viết "leader" trơn, 4 chỗ "youth leader" thường — thống nhất "youth leader" (đầu câu "Youth leader").'],
    ['Huynh Trưởng Phụ Trách', 'Youth leader in charge', 'Hiện "Leader in charge".'],
    ['Trưởng Ban Giáo Lý', 'Head of Catechesis', 'Hiện "Catechism head".'],
    ['Phó Ban Giáo Lý', 'Deputy Head of Catechesis', 'Hiện "Catechism deputy".'],
    ['Chỉ Ban Giáo Lý được lên lớp.', 'Only the Catechesis Board can promote students.', 'Ban Giáo Lý hiện lúc "catechism board", lúc "catechism team" → thống nhất "Catechesis Board".'],
    ['Chỉ Admin / Ban Hành Giáo được sửa hội đoàn.', 'Only an admin or the Parish Council can edit associations.', 'Hiện "pastoral council" (3 chỗ). Ban Hành Giáo = ban điều hành giáo xứ → "Parish Council"; "Pastoral Council" là Hội đồng Mục vụ, khác.'],
    ['Chỉ Ban Tổ Chức được giao việc mới.', 'Only the Organizing Committee can assign new tasks.', 'Hiện lúc "organizers", lúc "Organising Committee" (Anh-Anh). Thống nhất "Organizing Committee" (Anh-Mỹ, như phần còn lại của app).'],
    ['Trưởng Hội Đoàn', 'Association leader', 'Giữ.']
  ]],
  ['Địa bàn & hộ', [
    ['Giáo khu', 'Parish zone', 'Giữ.'],
    ['Tổ / Xóm Đạo', 'Group / neighborhood', 'Hiện "neighbourhood" (Anh-Anh, 2 chỗ) → "neighborhood".'],
    ['Giáo xứ gốc', 'Home parish', 'Giữ.'],
    ['Hộ Gia Đình', 'Household', 'Giữ.'],
    ['Sổ Hộ', 'Household Register', 'Giữ.'],
    ['Đồng Bộ Bí Tích Vào Sổ Hộ — (tên lớp)', 'Sync sacraments to household register — (tên lớp)', 'Tiêu đề hộp thoại có tên lớp: hiện "…to register" (mẫu), còn tiêu đề không kèm tên là "…to household register" → thống nhất thêm "household".']
  ]],
  ['Lớp học & chứng nhận', [
    ['Lớp Giáo Lý', 'Catechism Classes', 'Giữ.'],
    ['Lớp Giáo Lý & Khảo Thí', 'Catechism Classes & Exams', 'Giữ.'],
    ['Đăng Ký Học Giáo Lý', 'Catechism Registration', 'Giữ.'],
    ['Phân Công GLV', 'Assign catechists', 'Nút/tiêu đề hộp thoại: động từ. (Ở mẫu "Phân công GLV" viết thường là danh từ "Catechist assignments" — hợp lý, giữ.)'],
    ['Chứng Nhận', 'Certificate', 'Giữ.'],
    ['Chúa Nhật', 'Sunday', 'Giữ ("Lord\'s Day" quá trang trọng cho giao diện).']
  ]]
];
let md = '# Thuật ngữ giáo lý Việt → Anh (bước 4.7, để duyệt)\n\nSinh bằng `node tools/thuat-ngu.js --ghi` từ `i18n-tu-dien.js`. Cột **Hiện tại** là bản đang chạy; bước 4.7b (ux4_7b) đã áp toàn bộ đề xuất, nên chạy lại công cụ này thì cột Hiện tại trùng cột Đề xuất.\n';
let doi = 0, giu = 0;
for (const [ten, rows] of G) {
  md += '\n## ' + ten + '\n\n| Tiếng Việt | Hiện tại | Đề xuất | Ghi chú |\n|---|---|---|---|\n';
  for (const [vi, de, ghi, cu] of rows) {
    const tr = I.translate(vi), now = cu || (dict[vi] !== undefined ? dict[vi] : tr !== vi ? tr : '(chưa có trong từ điển)');
    const same = now === de; same ? giu++ : doi++;
    md += '| ' + vi + ' | ' + now + ' | ' + (same ? '✓ giữ' : '**' + de + '**') + ' | ' + ghi + ' |\n';
  }
}
md += '\n**Tổng:** ' + (doi + giu) + ' mục, đề xuất đổi ' + doi + ', giữ ' + giu + '.\n\n## Quy ước chung đề xuất\n- Anh-Mỹ (organizing, neighborhood, authorized), khớp phần còn lại của app (organized, canceled…).\n- Một thuật ngữ — một bản dịch; vai trò viết hoa chữ đầu khi là tên chức danh (Head of Catechesis, Parish Council), viết thường giữa câu cho nhóm người (catechist, youth leader).\n- Tên riêng giữ nguyên: tên giáo xứ, tên lớp, tên người dùng nhập, tên loại chứng nhận do người dùng tạo (vd. "Rước Lễ Lần Đầu" kèm tiêu đề Anh sẵn có).\n- Bản in A4 và chứng nhận vẫn tiếng Việt (quyết định bước 4).\n';
console.log(md);
if (process.argv.includes('--ghi')) fs.writeFileSync(path.join(__dirname, '..', 'docs', 'ux', 'THUAT-NGU-GIAO-LY.md'), md);
