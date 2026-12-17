# SFides — Hướng dẫn sử dụng nhanh

SFides là app quản lý **lớp giáo lý** chạy hoàn toàn trên máy của bạn (không cần mạng). Tài liệu này đi qua những việc thường làm nhất. Ảnh minh họa dùng dữ liệu mẫu.

> Cài đặt và cảnh báo khi mở lần đầu: xem `HUONG-DAN-MO-APP-LAN-DAU.md`.
> Sao lưu và khôi phục dữ liệu: xem `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`.

---

## 1. Lần mở đầu tiên

Lần đầu mở, SFides hỏi **thông tin giáo xứ** và tạo **tài khoản quản trị viên** (người có toàn quyền). Điền các ô có dấu `*`, mật khẩu tối thiểu 6 ký tự, rồi bấm nút tạo ở cuối form.

![Màn hình lần chạy đầu](anh/01-lan-dau.png)

Ngay sau đó app hiện **khóa khôi phục khẩn cấp**. Nếu sau này quên mật khẩu quản trị, đây là cách duy nhất để vào lại.

![Khóa khôi phục khẩn cấp](anh/02-khoa-khoi-phuc.png)

1. Bấm **Tải file khóa** (hoặc **Sao chép**).
2. Cất file vào USB hoặc nơi an toàn, **không gửi cho người khác**.
3. Tích **Tôi đã lưu file khóa ở nơi an toàn** rồi bấm **Tiếp tục**.

---

## 2. Đăng nhập

Mỗi lần mở app, đăng nhập bằng tên đăng nhập và mật khẩu.

![Đăng nhập](anh/03-dang-nhap.png)

- Quên mật khẩu **giáo lý viên**: nhờ quản trị viên (hoặc trưởng ban) đặt lại ở mục **Tài khoản** (xem mục 7).
- Mất mật khẩu **quản trị**: bấm **Mất mật khẩu quản trị?**, nạp file khóa (hoặc dán mã `SFID-…`), nhập tên đăng nhập và mật khẩu mới. App cấp một khóa mới, hãy lưu lại như lần đầu.

---

## 3. Màn hình chính

Thanh trên cùng có tên người đăng nhập và các nút **Tài khoản**, **Đồng bộ** (chỉ quản trị và trưởng ban thấy), **Đổi mật khẩu**, **Đăng xuất**. Bên dưới là ba tab:

| Tab | Dùng để |
|---|---|
| **Lớp Giáo Lý & Khảo Thí** | lớp, học viên, điểm danh, bảng điểm, đề thi, lịch học |
| **Sự Kiện & Ngoại Khóa** | cắm trại, văn nghệ, bác ái… từ kế hoạch tới quyết toán |
| **Đăng Ký Học Giáo Lý** | nhập đơn đăng ký, duyệt và xếp lớp |

![Màn hình chính](anh/04-man-hinh-chinh.png)

---

## 4. Lớp và học viên

**Tạo lớp:** bấm **+ Tạo Lớp Mới**. Chọn một lớp ở dãy tên lớp thì các phần bên dưới (điểm danh, bài học, học viên, bảng điểm…) hiện dữ liệu của lớp đó. Các nút **Sửa Lớp**, **Phân Công GLV**, **Xóa Lớp** nằm cùng hàng.

**Thêm học viên** (ở phần **Học Viên**), có ba cách:

1. **+ Thêm Học Viên** hoặc **+ Hồ sơ đầy đủ**: nhập tay, hồ sơ đầy đủ có cả thông tin gia đình/phụ huynh.
2. **Nhập Excel**: bấm **Tải file mẫu**, điền theo mẫu, chọn lại file. App báo lỗi theo từng dòng và cho **xem trước** trước khi lưu.
3. **Sổ hộ**: quản lý hộ gia đình và thành viên; chọn một thành viên thì thông tin tự điền vào học viên.

App cảnh báo khi có học viên trùng (cùng họ tên, ngày sinh, lớp).

![Phần Học Viên](anh/05-hoc-vien.png)

Cuối phần này có **Lên Lớp Tự Động** (chuyển cả lớp sang lớp mới, giữ nguyên dữ liệu năm cũ) và **Đồng Bộ Bí Tích Vào Sổ Hộ**. In thẻ QR, in danh sách lớp, chứng nhận hàng loạt cũng ở đây.

---

## 5. Điểm danh, điểm số, đề thi, lịch học

- **Điểm danh:** bấm **Điểm Danh Hôm Nay** để chấm tay, hoặc **Quét QR Điểm Danh** để quét thẻ QR bằng camera (lần đầu máy sẽ hỏi quyền dùng camera, chọn cho phép).
- **Bảng Điểm:** chuyển giữa **HK1**, **HK2**, **Cả Năm**; nhập điểm Miệng, 15p, Giữa Kỳ, Thi HK. **Khóa Sổ HK1/HK2** để chốt điểm; **In Phiếu Liên Lạc** để in phiếu gửi phụ huynh.

  ![Bảng điểm](anh/06-bang-diem.png)

- **Khảo Thí:** lưu **ngân hàng câu hỏi** (trắc nghiệm, tự luận, đúng/sai; lọc theo khối, lớp, bài, mức độ) và **Tạo Đề Thi Tự Động** (rút câu theo độ khó, xáo trộn, lưu nguyên văn để in lại y hệt).

  ![Khảo thí](anh/09-khao-thi.png)

- **Lịch Học:** **+ Thêm Lịch Học**, **Sao Chép Lịch**, **In Lịch Học A4**.

  ![Lịch học](anh/10-lich-hoc.png)

---

## 6. Sự kiện và đăng ký học

**Sự Kiện & Ngoại Khóa:** bấm **Tạo Hoạt Động Mới**, lọc theo loại hoạt động và trạng thái, bấm **Chi tiết →** để quản lý thành viên, điểm danh, công việc, thu chi, khảo sát, y tế, bảng tin, thư viện ảnh của hoạt động đó.

![Sự kiện](anh/11-su-kien.png)

**Đăng Ký Học Giáo Lý:** SFides không có phần để giáo dân tự nộp đơn. Người phụ trách bấm **+ Nhập Đơn** để nhập đơn thay, sau đó duyệt và xếp lớp (có gom cụm để in).

![Đăng ký học giáo lý](anh/12-dang-ky.png)

---

## 7. Tài khoản và phân quyền

Bấm **Tài khoản** để xem danh sách, **+ Thêm tài khoản**, **Sửa**, **Đặt lại MK** (hoặc khóa tài khoản). Có ba vai trò:

| Vai trò | Quyền |
|---|---|
| **Quản trị** | tất cả, gồm quản lý mọi tài khoản và **Khóa khôi phục** |
| **Trưởng Ban Giáo Lý** | quản lý tài khoản Giáo Lý Viên |
| **Giáo Lý Viên** | chỉ thấy và sửa các lớp được phân công |

![Quản lý tài khoản](anh/07-tai-khoan.png)

- Tài khoản mới hoặc mới được đặt lại mật khẩu sẽ **bị buộc đổi mật khẩu** ở lần đăng nhập đầu.
- Để giáo lý viên thấy lớp nào, chọn lớp rồi bấm **Phân Công GLV**.

---

## 8. Đồng bộ giữa các máy

SFides không có máy chủ nên **đồng bộ thủ công**. Bấm **Đồng bộ** (quản trị/trưởng ban):

![Đồng bộ thủ công](anh/08-dong-bo.png)

- **Xuất toàn bộ** hoặc **Xuất phần đã đổi**: tạo gói `.sfides`.
- Máy kia bấm **Nhập gói…**: app cho **xem trước** thay đổi, cho chọn bản giữ ở các dòng xung đột rồi mới **Áp dụng**. Dữ liệu được tự sao lưu trước khi nhập.
- Bản Windows/Mac còn có **Đồng bộ qua thư mục chung** (Google Drive, OneDrive, Dropbox): mọi máy chọn cùng một thư mục, bấm **Đồng bộ ngay**; chờ dịch vụ đám mây đồng bộ xong giữa hai lần bấm ở hai máy.

> Gói `.sfides` chứa thông tin học viên và tài khoản, chỉ gửi cho người được phép.

---

## 9. Thói quen nên có

1. **Cất file khóa khôi phục** ở nơi an toàn (mục 1).
2. **Sao lưu ra ngoài máy** (USB hoặc đám mây) định kỳ, vì app chỉ giữ bản sao lưu trên chính máy này. Cách làm: `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`.
3. Đổi mật khẩu tạm ngay khi được cấp tài khoản.
4. Đóng app đàng hoàng trước khi tắt máy hoặc chép dữ liệu.

## Kiểm tra máy (camera, thư mục chung, in giấy, kéo-thả, Lưu PDF)

Bấm **Kiểm tra máy** ở thanh trên cùng để thử nhanh năm việc phụ thuộc vào máy của bạn. Làm từng bài, bấm **Đạt** hoặc **Lỗi**, rồi **Sao chép báo cáo** và gửi lại khi cần hỗ trợ. Bài thư mục chung cần hai máy cùng chọn một thư mục Drive; bấm **Xóa tệp thử** sau khi xong.
