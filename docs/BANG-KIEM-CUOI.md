# SFides — Bảng kiểm cuối (9.3)

> Chạy ngày **2026-12-17** bằng Chromium + Playwright trên Linux (không phải cửa sổ Electron, không phải Windows/Mac thật). Tạo lại: `sh tools/chay-kiem-nut.sh`.

## Tóm tắt

| Hạng mục | Kết quả |
|---|---|
| Test logic tự động (`npm test`, 25 bộ) | chạy cùng ngày: **đạt** (kết quả mới nhất nằm ở GitHub Actions "Kiem thu") |
| Các bước thao tác thật trên giao diện (mục A) | **119 / 119** đạt |
| Bấm thử mọi nút hiển thị trên 3 tab + 5 tab con sự kiện (mục B) | **58** nút bấm được, 1 nút đang tắt đúng lúc (thiếu điều kiện), 0 lỗi |

## A. Quy trình từng khu vực: bấm được, lưu đúng, tải lại còn dữ liệu, in/xuất đúng

### 5.1 — Lớp Giáo Lý & Khảo Thí

| Nhóm | Bước đã thử | Kết quả |
|---|---|---|
| Lớp, GLV, bài học, học viên, điểm danh nhanh | tạo lớp · tải lại còn lớp · sửa lớp · tạo tài khoản GLV · phân công GLV · thêm bài học · tải lại, sửa bài · xóa bài · thêm học viên (form gốc) · thêm trùng (chấp nhận cảnh báo) · sửa học viên · in danh sách · điểm danh nhanh · xóa học viên · xóa lớp · tải lại sau xóa | ✅ 16/16 |
| Sổ hộ, hồ sơ học viên, nhập Excel | sổ hộ: thêm hộ + 3 người · hồ sơ: điền từ sổ hộ · hồ sơ: sửa ở dòng · nhập Excel · tải file mẫu | ✅ 5/5 |
| Điểm danh 2 tầng, thẻ QR | tầng 1: điểm danh hôm nay (dòng 1 có mặt, dòng 2-3 vắng có phép) · tải lại, tầng 1 còn nguyên; mở lại form thấy đúng trạng thái · tầng 2: lịch sử học viên (thống kê + lịch tháng) · in thẻ QR · quét QR (nhập mã tay) → điểm danh | ✅ 5/5 |
| Quét QR điểm danh lớp | quét bằng camera · nhập mã tay + mã giả bị từ chối | ✅ 2/2 |
| Bảng điểm HK1/HK2/cả năm, khóa sổ, phiếu liên lạc | nhập điểm hk1 · nhập điểm hk2 · tải lại, xem cả năm · khóa sổ HK1 · mở khóa HK1 · phiếu liên lạc | ✅ 6/6 |
| Ngân hàng câu hỏi và đề thi | thêm từng câu (Lưu & nhập câu tiếp) · thêm tự luận + đúng/sai · nhập hàng loạt: phân tích + lưu tất cả · đếm + lọc + tìm kiếm · tải lại còn câu hỏi · sửa câu hỏi · sao chép sang lớp khác · xóa 1 câu · xóa nhiều câu (chọn tất cả → xóa) · ẩn/hiện ngân hàng · sinh đề thi 2 mã · tải PDF đề thi + đáp án | ✅ 12/12 |
| Lịch học, lên lớp, đồng bộ bí tích | lịch: thêm · lịch: giờ kết thúc trước giờ bắt đầu bị chặn · lịch: sửa · lịch: sao chép sang Lớp 2 · lịch: in A4 · lịch: tải lại + xóa · lên lớp: mở bảng, gợi ý đạt/không đạt · lên lớp: xác nhận · lên lớp: tải lại còn đúng · đồng bộ bí tích | ✅ 10/10 |
| Lên lớp và đồng bộ bí tích vào Sổ hộ | mở lớp 1 · đồng bộ Rửa Tội vào Sổ Hộ · đồng bộ lần 2 không tạo trùng · lên lớp tự động · tải lại còn dữ liệu | ✅ 5/5 |

### 5.2 — Sự Kiện & Ngoại Khóa

| Nhóm | Bước đã thử | Kết quả |
|---|---|---|
| Hoạt động, chương trình, thông báo | tạo hoạt động ×2 · lọc theo tên / loại / trạng thái · chuyển dạng lịch / danh sách · mở chi tiết + tổng quan · gửi thông báo thủ công · bảng tin nhóm · chương trình: thêm 3 mục · chương trình: sửa, đổi thứ tự, xóa · tải lại còn dữ liệu · sửa hoạt động · quay lại danh sách · xóa hoạt động (mật khẩu + xác nhận) | ✅ 12/12 |
| Thành viên, điểm danh lượt, thu phí, y tế, QR | thêm học viên từ Lớp Giáo Lý (tìm tên) · thêm từ sổ hộ (tự tạo hồ sơ học viên) · thêm nhập tay · điểm danh lượt: có mặt / vắng / đón sớm · đổi lượt (chiều) rồi điểm danh lại · báo thiếu khẩn · thu phí · y tế khẩn cấp · gán huynh trưởng (1 em + hàng loạt) · in thẻ QR · quét QR (nhập mã tay) · tải lại: roster + điểm danh còn | ✅ 12/12 |
| Công việc | giao việc · việc con · đổi trạng thái · tải lại còn dữ liệu · xóa việc | ✅ 5/5 |
| Thu chi | ghi thu · ghi chi vượt ngưỡng (quản trị) · xem bản in · xuất Excel · xóa dòng · tải lại còn dữ liệu | ✅ 6/6 |
| Khảo sát | tạo khảo sát · gửi trả lời · xem kết quả · sửa giữ câu trả lời · ngưng · tải lại còn dữ liệu | ✅ 6/6 |
| Bảng tin | đăng tin · ghi thông báo · tải lại còn dữ liệu | ✅ 3/3 |
| Thư viện ảnh | tải ảnh lên · tải lại còn ảnh · xóa ảnh | ✅ 3/3 |

### 5.3 — Đăng Ký Học Giáo Lý

| Nhóm | Bước đã thử | Kết quả |
|---|---|---|
| Nhập đơn, xếp lớp, in cụm | nhập đơn · tải lại còn đơn · xếp lớp · in cụm · xóa đơn | ✅ 5/5 |

### 5.4 — Giấy chứng nhận

| Nhóm | Bước đã thử | Kết quả |
|---|---|---|
| Xem trước, in | mở danh sách học viên · xem trước · in | ✅ 3/3 |

### 7 — Đồng bộ thủ công

| Nhóm | Bước đã thử | Kết quả |
|---|---|---|
| Xuất gói | chạy trọn quy trình, kiểm kết quả trong bài | ✅ |
| Nhập gói (xem trước, áp dụng) | chạy trọn quy trình, kiểm kết quả trong bài | ✅ |
| Đồng bộ qua thư mục chung | chạy trọn quy trình, kiểm kết quả trong bài | ✅ |

## B. Danh sách nút đã bấm thử

Mỗi nút được bấm từ trạng thái mới tải lại; đạt khi không phát sinh lỗi mã (`pageerror`/console). Đây là kiểm "bấm không vỡ"; nút có thao tác phức tạp đã được kiểm kỹ ở mục A.

**Tab Lớp Giáo Lý & Khảo Thí** (30 nút)

- ✅ + Tạo Lớp Mới
- ✅ ✏️ Sửa Lớp
- ✅ 👥 Phân Công GLV
- ✅ 🗑️ Xóa Lớp
- ✅ Rước Lễ 1
- ✅ Lớp B (không phân công)
- ✅ 📋 Điểm Danh Hôm Nay
- ✅ Quét QR Điểm Danh
- ✅ + Thêm Bài Học
- ✅ + Thêm Học Viên
- ✅ + Hồ sơ đầy đủ
- ⏸️ 🏅 Chứng Nhận Hàng Loạt — đang tắt (cần điều kiện, ví dụ chọn học viên)
- ✅ In Thẻ QR
- ✅ 🖨️ In Danh Sách Lớp
- ✅ Nhập Excel
- ✅ Sổ hộ
- ✅ 🔄 Lên Lớp Tự Động
- ✅ ⛪ Đồng Bộ Bí Tích Vào Sổ Hộ
- ✅ 🔒 Khóa Sổ HK1
- ✅ 🔒 Khóa Sổ HK2
- ✅ 🖨️ In Phiếu Liên Lạc
- ✅ HK1
- ✅ HK2
- ✅ Cả Năm
- ✅ 🙈 Ẩn Ngân Hàng
- ✅ + Nhập Câu Hỏi
- ✅ 🎲 Tạo Đề Thi Tự Động
- ✅ 📋 Sao Chép Lịch
- ✅ + Thêm Lịch Học
- ✅ 🖨️ In Lịch Học A4

**Tab Sự Kiện (danh sách)** (2 nút)

- ✅ Tạo Hoạt Động Mới
- ✅ Xem Lịch

**Tab Đăng Ký Học Giáo Lý** (5 nút)

- ✅ + Nhập Đơn
- ✅ 🖨️ In danh sách
- ✅ 👁 Xem chi tiết
- ✅ ➡ Chuyển vào lớp
- ✅ 🗑 Xoá

**Sự kiện › Tổng quan** (4 nút)

- ✅ Quay lại danh sách sự kiện
- ✅ Sửa
- ✅ Gửi Thông Báo
- ✅ Gửi

**Sự kiện › Chương trình** (3 nút)

- ✅ Quay lại danh sách sự kiện
- ✅ Sửa
- ✅ + Thêm Mục

**Sự kiện › Thành viên** (6 nút)

- ✅ Quay lại danh sách sự kiện
- ✅ Sửa
- ✅ Quét QR Điểm Danh
- ✅ In Thẻ QR
- ✅ Gán HT Hàng Loạt
- ✅ + Thêm Học Viên

**Sự kiện › Công việc** (3 nút)

- ✅ Quay lại danh sách sự kiện
- ✅ Sửa
- ✅ + Giao Việc Mới

**Sự kiện › Thu chi** (6 nút)

- ✅ Quay lại danh sách sự kiện
- ✅ Sửa
- ✅ + Ghi Khoản
- ✅ 🖨️ PDF
- ✅ 📊 Excel
- ✅ + Tạo Khảo Sát

## C. Chưa kiểm được ở môi trường này (cần thử tay trên máy thật)

Theo kế hoạch (`docs/giao ly.md`). Đánh dấu vào khi đã thử:

> **Công cụ hỗ trợ:** bấm nút **Kiểm tra máy** ở thanh trên cùng của app — có 5 bài hướng dẫn thử (camera · thư mục chung · in giấy · kéo-thả thẻ việc · Lưu PDF chứng nhận), tự dò lỗi, rồi bấm **Sao chép báo cáo** để gửi lại kết quả. Cả 5 bài đã chạy thử trong Electron thật (Linux, camera giả, thư mục giả lập Drive); phần còn lại là thử bằng phần cứng/dịch vụ thật.

- [ ] **Windows (6.5)**: cài bản `CaiDat` và bản `ChayNgay`, cảnh báo SmartScreen, mặc định cài vào ổ D/E/F (chỉ có ổ C mới cài C), dữ liệu nằm ở thư mục `data` trong thư mục cài (bản `ChayNgay`: thư mục `SFides-data` cạnh tệp .exe), gỡ cài đặt không mất `data`, tự sao lưu hằng ngày, menu **Tệp**
- [ ] **macOS (8.4)**: tệp `.dmg` đúng loại máy, cách mở lần đầu, quyền camera, menu kiểu Mac
- [ ] **Camera thật**: quét QR điểm danh lớp và điểm danh sự kiện (Kiểm tra máy, bài 1)
- [ ] **Sự kiện**: kéo-thả thẻ việc (Kiểm tra máy, bài 4; rồi thử trên bảng thật), đính chứng từ, duyệt chi bằng tài khoản không phải quản trị
- [ ] **Chứng nhận**: nút Lưu PDF (Kiểm tra máy, bài 5) và in hàng loạt
- [ ] **Sổ hộ**: liên kết Sổ hộ và đồng bộ bí tích (thử với dữ liệu thật)
- [ ] **Đồng bộ qua thư mục chung** với Google Drive/OneDrive/Dropbox thật, hai máy (Kiểm tra máy, bài 2)
- [ ] **Sao lưu/khôi phục/cập nhật**: làm theo `HUONG-DAN-SAO-LUU-KHOI-PHUC.md` và `HUONG-DAN-CAP-NHAT.md` một lần trên máy thật
- [ ] **In giấy** (A4): danh sách lớp, lịch học, phiếu liên lạc, đề thi (Kiểm tra máy, bài 3, rồi in thật các bản này)

> Nút liên kết sang app tổng đã được duyệt xử lý ở 5.5 (`docs/nut-lien-ket.md`), không nằm trong bảng này.
