# Thuật ngữ giáo lý Việt → Anh (bước 4.7, để duyệt)

Sinh bằng `node tools/thuat-ngu.js --ghi` từ `i18n-tu-dien.js`. Cột **Hiện tại** là bản đang chạy; bước 4.7b (ux4_7b) đã áp toàn bộ đề xuất, nên chạy lại công cụ này thì cột Hiện tại trùng cột Đề xuất.

## Bí tích

| Tiếng Việt | Hiện tại | Đề xuất | Ghi chú |
|---|---|---|---|
| Rửa Tội | Baptism | ✓ giữ | Đúng chuẩn. |
| Thêm Sức | Confirmation | ✓ giữ | Đúng chuẩn. |
| Thánh Thể | Eucharist | ✓ giữ | Giữ. Giấy chứng nhận "Rước Lễ Lần Đầu" là dữ liệu có sẵn tiêu đề Anh "First Holy Communion Certificate" (app.js) — đúng chuẩn, không đổi. |
| Hôn Phối | Matrimony | ✓ giữ | Chấp nhận được; "Marriage" thông dụng hơn với phụ huynh. Đề xuất giữ "Matrimony" (gọi đúng tên bí tích). |
| Truyền Chức Thánh | Holy Orders | ✓ giữ | Đúng chuẩn. |
| Dự tòng | Catechumen | ✓ giữ | Đúng chuẩn. |
| Cha mẹ đỡ đầu | Godparents | ✓ giữ | Đúng chuẩn. |
| Tên Thánh | Saint name | ✓ giữ | Giữ ("Baptismal name" cũng đúng nhưng "Saint name" sát chữ Việt hơn). |

## Vai trò

| Tiếng Việt | Hiện tại | Đề xuất | Ghi chú |
|---|---|---|---|
| Giáo Lý Viên | Catechist | ✓ giữ | Đúng chuẩn. GLV viết tắt cũng dịch "Catechist". |
| GLV chính | Lead catechist | ✓ giữ | Hiện chỉ "Lead" — thiếu chủ ngữ khi đứng riêng trong bảng phân công. |
| GLV phụ | Assistant catechist | ✓ giữ | Hiện chỉ "Assistant". |
| Huynh Trưởng | Youth leader | ✓ giữ | Giữ. Hiện có 10 chỗ viết "leader" trơn, 4 chỗ "youth leader" thường — thống nhất "youth leader" (đầu câu "Youth leader"). |
| Huynh Trưởng Phụ Trách | Youth leader in charge | ✓ giữ | Hiện "Leader in charge". |
| Trưởng Ban Giáo Lý | Head of Catechesis | ✓ giữ | Hiện "Catechism head". |
| Phó Ban Giáo Lý | Deputy Head of Catechesis | ✓ giữ | Hiện "Catechism deputy". |
| Chỉ Ban Giáo Lý được lên lớp. | Only the Catechesis Board can promote students. | ✓ giữ | Ban Giáo Lý hiện lúc "catechism board", lúc "catechism team" → thống nhất "Catechesis Board". |
| Chỉ Admin / Ban Hành Giáo được sửa hội đoàn. | Only an admin or the Parish Council can edit associations. | ✓ giữ | Hiện "pastoral council" (3 chỗ). Ban Hành Giáo = ban điều hành giáo xứ → "Parish Council"; "Pastoral Council" là Hội đồng Mục vụ, khác. |
| Chỉ Ban Tổ Chức được giao việc mới. | Only the Organizing Committee can assign new tasks. | ✓ giữ | Hiện lúc "organizers", lúc "Organising Committee" (Anh-Anh). Thống nhất "Organizing Committee" (Anh-Mỹ, như phần còn lại của app). |
| Trưởng Hội Đoàn | Association leader | ✓ giữ | Giữ. |

## Địa bàn & hộ

| Tiếng Việt | Hiện tại | Đề xuất | Ghi chú |
|---|---|---|---|
| Giáo khu | Parish zone | ✓ giữ | Giữ. |
| Tổ / Xóm Đạo | Group / neighborhood | ✓ giữ | Hiện "neighbourhood" (Anh-Anh, 2 chỗ) → "neighborhood". |
| Giáo xứ gốc | Home parish | ✓ giữ | Giữ. |
| Hộ Gia Đình | Household | ✓ giữ | Giữ. |
| Sổ Hộ | Household Register | ✓ giữ | Giữ. |
| Đồng Bộ Bí Tích Vào Sổ Hộ — (tên lớp) | Sync sacraments to household register — (tên lớp) | ✓ giữ | Tiêu đề hộp thoại có tên lớp: hiện "…to register" (mẫu), còn tiêu đề không kèm tên là "…to household register" → thống nhất thêm "household". |

## Lớp học & chứng nhận

| Tiếng Việt | Hiện tại | Đề xuất | Ghi chú |
|---|---|---|---|
| Lớp Giáo Lý | Catechism Classes | ✓ giữ | Giữ. |
| Lớp Giáo Lý & Khảo Thí | Catechism Classes & Exams | ✓ giữ | Giữ. |
| Đăng Ký Học Giáo Lý | Catechism Registration | ✓ giữ | Giữ. |
| Phân Công GLV | Assign catechists | ✓ giữ | Nút/tiêu đề hộp thoại: động từ. (Ở mẫu "Phân công GLV" viết thường là danh từ "Catechist assignments" — hợp lý, giữ.) |
| Chứng Nhận | Certificate | ✓ giữ | Giữ. |
| Chúa Nhật | Sunday | ✓ giữ | Giữ ("Lord's Day" quá trang trọng cho giao diện). |

**Tổng:** 31 mục, đề xuất đổi 0, giữ 31.

## Quy ước chung đề xuất
- Anh-Mỹ (organizing, neighborhood, authorized), khớp phần còn lại của app (organized, canceled…).
- Một thuật ngữ — một bản dịch; vai trò viết hoa chữ đầu khi là tên chức danh (Head of Catechesis, Parish Council), viết thường giữa câu cho nhóm người (catechist, youth leader).
- Tên riêng giữ nguyên: tên giáo xứ, tên lớp, tên người dùng nhập, tên loại chứng nhận do người dùng tạo (vd. "Rước Lễ Lần Đầu" kèm tiêu đề Anh sẵn có).
- Bản in A4 và chứng nhận vẫn tiếng Việt (quyết định bước 4).
