# SFides — Hướng dẫn sử dụng nhanh

SFides là app quản lý **lớp giáo lý** chạy hoàn toàn trên máy của bạn (không cần mạng). Tài liệu này đi qua những việc thường làm nhất (hướng dẫn tiếng Anh: `HUONG-DAN-SU-DUNG.en.md`). Ảnh minh họa dùng dữ liệu mẫu.

> Cài đặt và cảnh báo khi mở lần đầu: xem `HUONG-DAN-MO-APP-LAN-DAU.md`.
> Sao lưu và khôi phục dữ liệu: xem `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`.

---

## 1. Lần mở đầu tiên

Lần đầu mở, SFides hỏi **thông tin giáo xứ** và tạo **tài khoản quản trị viên** (người có toàn quyền). Điền các ô có dấu `*`, mật khẩu tối thiểu 6 ký tự, rồi bấm nút tạo ở cuối form.

![Màn hình lần chạy đầu](anh/01-lan-dau.png)

> Máy này của giáo lý viên, hoặc là máy quản trị thứ hai? Đừng tạo tài khoản mới: dùng nút **Nhận từ thư mục chung…** hoặc **Nhận dữ liệu từ máy quản trị…** ở cuối form (xem mục 8.1).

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

Giao diện chia ba vùng: **menu bên trái**, **thanh đầu trang** và **vùng nội dung**.

![Màn hình chính](anh/04-man-hinh-chinh.png)

**Menu bên trái** gồm hai nhóm:

| Nhóm | Mục | Dùng để |
|---|---|---|
| Giáo lý | **Lớp Giáo Lý** | lớp, học viên, điểm danh, bảng điểm, đề thi, lịch học |
| | **Sự Kiện** | cắm trại, văn nghệ, bác ái… từ kế hoạch tới quyết toán |
| | **Đăng Ký** | nhập đơn đăng ký học giáo lý, duyệt và xếp lớp |
| Hệ thống | **Đồng bộ** | chuyển dữ liệu giữa các máy (chỉ quản trị, trưởng ban và phó ban thấy) |
| | **Tài khoản** | quản lý người dùng (chỉ quản trị và trưởng ban thấy) |
| | **Kiểm tra máy** | thử camera, in giấy, thư mục chung… |

Bấm nút thu gọn ở góc trên trái để thu menu thành một cột biểu tượng khi cần thêm chỗ. **Sổ Hộ** mở từ nút **Sổ hộ** trong tab **Học Viên** (mục 4). Giáo Lý Viên chỉ thấy các mục mình được phép dùng.

**Thanh đầu trang** có tên mục đang mở cùng tên giáo xứ, nút **chế độ sáng/tối**, nút **🌐 ngôn ngữ**, và tên người đăng nhập. Bấm vào tên để mở menu nhỏ gồm **Đổi mật khẩu** và **Đăng xuất**.

### Sáng / tối và ngôn ngữ

![Nút chế độ và ngôn ngữ](anh/14-nut-sang-toi-ngon-ngu.png)

- Nút **Tối** (hoặc **Sáng**) đổi chế độ màu cho toàn app. Lần đầu app theo cài đặt của Windows/macOS.
- Nút **English** (hoặc **Tiếng Việt**) đổi ngôn ngữ giao diện giữa tiếng Việt và tiếng Anh. Có bản hướng dẫn tiếng Anh: `HUONG-DAN-SU-DUNG.en.md`.
- Lựa chọn được **nhớ trên máy này** và không đồng bộ sang máy khác, nên mỗi máy chọn riêng.
- Tên học viên, tên giáo xứ và mọi nội dung bạn nhập giữ nguyên, không bị dịch. **Bản in A4 và giấy chứng nhận luôn bằng tiếng Việt**, dù đang dùng giao diện tiếng Anh.

![Chế độ tối](anh/13-che-do-toi.png)

![Giao diện tiếng Anh](anh/15-doi-ngon-ngu.png)

### Dùng bàn phím

| Phím | Tác dụng |
|---|---|
| **Tab** (lần đầu sau khi mở) | hiện liên kết **Chuyển tới nội dung chính**; nhấn Enter để nhảy thẳng vào nội dung |
| **Alt+1 … Alt+6** | mở các mục menu theo thứ tự đang hiện (Alt+1 là mục đầu tiên) |
| **← →** (đang ở một tab con) | chuyển qua lại giữa các tab con; **Home**, **End** về tab đầu, tab cuối |
| **↓ ↑** (trong menu **Thao tác**) | di chuyển giữa các lệnh |
| **Esc** | đóng hộp thoại đang mở; trong menu **Thao tác** và menu tên người dùng, Esc đóng menu khi con trỏ đang ở trong menu (mở bằng phím ↓). Mở menu bằng chuột thì bấm lại nút hoặc bấm ra ngoài để đóng |

---

## 4. Lớp và học viên

Vào **Lớp Giáo Lý**. Đầu trang là ô **Lớp Giáo Lý** để chọn lớp đang làm việc, kèm nút **Thao tác**. Mọi thứ bên dưới đều theo lớp bạn vừa chọn.

**Thao tác** gom các lệnh về lớp: **Tạo Lớp Mới**, **Phân Công GLV**, **Sửa Lớp**, **Xóa Lớp** (xóa lớp là thao tác nhạy cảm nên app hỏi mật khẩu của chính bạn; lệnh nào bạn không đủ quyền sẽ không hiện).

Dưới ô chọn lớp là **bốn ô thống kê** tính từ dữ liệu thật của lớp:

| Ô | Ý nghĩa |
|---|---|
| **Sĩ số** | số học viên trong lớp |
| **Chuyên cần** | tỷ lệ có mặt, từ các buổi đã điểm danh |
| **Điểm TB cả năm** | điểm trung bình của những học viên đã có điểm |
| **Bài học** | số bài đã soạn và ngày bài gần nhất |

Chưa có dữ liệu thì ô hiện dấu **—** kèm lời nhắc, không phải lỗi.

Bên dưới là **sáu tab con**: **Điểm Danh**, **Bài Học**, **Học Viên**, **Bảng Điểm**, **Khảo Thí**, **Lịch Học**. Bấm tab để chuyển phần; tab nào bạn không có quyền dùng sẽ không hiện.

**Thêm học viên** (tab **Học Viên**), có ba cách:

1. **+ Thêm Học Viên** hoặc **+ Hồ sơ đầy đủ**: nhập tay, hồ sơ đầy đủ có cả thông tin gia đình/phụ huynh. Lỗi nhập được báo ngay dưới từng ô.
2. **Nhập Excel**: bấm **Tải file mẫu**, điền theo mẫu, chọn lại file. App báo lỗi theo từng dòng và cho **xem trước** trước khi lưu.
3. **Sổ hộ**: quản lý hộ gia đình và thành viên; chọn một thành viên thì thông tin tự điền vào học viên. Giáo Lý Viên chỉ thấy các hộ của học viên lớp mình và các hộ **cùng giáo khu, cùng tổ** với học viên lớp mình, và chỉ xem, không thêm hay sửa hộ. Lớp chưa có học viên nào thì chưa thấy hộ nào; khi đó hãy nhập tay.

App cảnh báo khi có học viên trùng (cùng họ tên, ngày sinh, lớp).

Danh sách học viên có thanh lọc (tìm theo tên, tên Thánh, hộ gia đình; lọc theo giáo khu, tổ) luôn nằm trên đầu bảng. **Bấm vào một hàng để mở hồ sơ** học viên.

![Tab Học Viên](anh/05-hoc-vien.png)

Cuối tab này có **Lên Lớp Tự Động** (chuyển cả lớp sang lớp mới, giữ nguyên dữ liệu năm cũ) và **Đồng Bộ Bí Tích Vào Sổ Hộ**. In thẻ QR, in danh sách lớp, chứng nhận hàng loạt cũng ở đây.

---

## 5. Điểm danh, điểm số, đề thi, lịch học

Mỗi mục dưới đây là một tab con của lớp đang chọn.

- **Điểm danh** (tab **Điểm Danh**): bấm **Điểm Danh Hôm Nay** để chấm tay, hoặc **Quét QR Điểm Danh** để quét thẻ QR bằng camera (lần đầu máy sẽ hỏi quyền dùng camera, chọn cho phép).
- **Bảng Điểm** (tab **Bảng Điểm**): chuyển giữa **HK1**, **HK2**, **Cả Năm**; nhập điểm Miệng, 15p, Giữa Kỳ, Thi HK. **Khóa Sổ HK1/HK2** để chốt điểm; **In Phiếu Liên Lạc** để in phiếu gửi phụ huynh.

  ![Bảng điểm](anh/06-bang-diem.png)

- **Khảo Thí** (tab **Khảo Thí**): lưu **ngân hàng câu hỏi** (trắc nghiệm, tự luận, đúng/sai; lọc theo khối, lớp, bài, mức độ) và **Tạo Đề Thi Tự Động** (rút câu theo độ khó, xáo trộn, lưu nguyên văn để in lại y hệt).

  ![Khảo thí](anh/09-khao-thi.png)

- **Lịch Học** (tab **Lịch Học**): **+ Thêm Lịch Học**, **Sao Chép Lịch**, **In Lịch Học A4**.

  ![Lịch học](anh/10-lich-hoc.png)

**Xóa cần mật khẩu.** Khi **Giáo Lý Viên** hoặc **Huynh Trưởng** xóa một bài học, một dòng lịch học, một câu hỏi trong ngân hàng, hoặc chọn **Ghi đè** lúc **Sao Chép Lịch**, app hỏi **mật khẩu của chính bạn** (không phải mật khẩu quản trị) sau bước xác nhận. Nhập sai hoặc bấm **Hủy** thì không xóa gì. Quản trị, Trưởng ban và Phó ban không bị hỏi thêm ở các thao tác này. Xóa học viên và xóa hàng loạt câu hỏi thì ai cũng phải nhập mật khẩu của mình.

---

## 6. Sự kiện và đăng ký học

**Sự Kiện:** hoạt động hiện dạng thẻ có huy hiệu trạng thái và thanh tiến độ; có thể chuyển giữa dạng lịch và danh sách. Bấm **Tạo Hoạt Động Mới**, lọc theo loại hoạt động và trạng thái, bấm **Chi tiết →** để quản lý thành viên, điểm danh, công việc, thu chi, khảo sát, y tế, bảng tin, thư viện ảnh của hoạt động đó.

![Sự kiện](anh/11-su-kien.png)

**Đăng Ký:** SFides không có phần để giáo dân tự nộp đơn. Người phụ trách bấm **+ Nhập Đơn** để nhập đơn thay, sau đó duyệt và xếp lớp (có gom cụm để in).

![Đăng ký học giáo lý](anh/12-dang-ky.png)

---

## 7. Tài khoản và phân quyền

Bấm **Tài khoản** ở menu trái để xem danh sách, **+ Thêm tài khoản**, **Sửa**, **Đặt lại MK** (hoặc khóa tài khoản). Có sáu vai trò:

| Vai trò | Quyền | Ai tạo / sửa tài khoản |
|---|---|---|
| **Quản trị** | tất cả, gồm quản lý mọi tài khoản và **Khóa khôi phục** | Quản trị |
| **Trưởng Ban Giáo Lý** | làm được mọi việc về giáo lý như Quản trị (mọi lớp, sự kiện, Sổ Hộ, đồng bộ); không quản lý tài khoản Quản trị và Trưởng ban | Quản trị |
| **Phó Ban Giáo Lý** | như Trưởng ban về lớp, sự kiện, Sổ Hộ, đồng bộ; không thấy mục **Tài khoản** | Quản trị |
| **Giáo Lý Viên** | chỉ thấy và sửa các lớp được phân công; Sổ Hộ chỉ xem các hộ cùng giáo khu, tổ với học viên lớp mình | Quản trị hoặc Trưởng ban |
| **Huynh Trưởng** | chỉ làm trong các hoạt động được giao | Quản trị hoặc Trưởng ban |
| **BHG (chỉ xem)** | xem lớp và đơn đăng ký, không sửa được gì | Quản trị |

Trưởng ban chỉ thấy và quản lý tài khoản Giáo Lý Viên và Huynh Trưởng. Danh sách vai trò khi thêm tài khoản chỉ hiện những vai trò bạn được phép tạo.

![Quản lý tài khoản](anh/07-tai-khoan.png)

- Tài khoản mới hoặc mới được đặt lại mật khẩu sẽ **bị buộc đổi mật khẩu** ở lần đăng nhập đầu.
- Để giáo lý viên thấy lớp nào, chọn lớp rồi bấm **Phân Công GLV**.
- Giáo Lý Viên và Huynh Trưởng muốn xóa dữ liệu phải nhập mật khẩu của chính mình (xem cuối mục 5).

---

## 8. Đồng bộ giữa các máy

SFides không có máy chủ nên **đồng bộ thủ công**. Bấm **Đồng bộ** ở menu trái (quản trị/trưởng ban):

![Đồng bộ thủ công](anh/08-dong-bo.png)

- **Xuất toàn bộ** hoặc **Xuất phần đã đổi**: tạo gói `.sfides`.
- Máy kia bấm **Nhập gói…**: app cho **xem trước** thay đổi, cho chọn bản giữ ở các dòng xung đột rồi mới **Áp dụng**. Dữ liệu được tự sao lưu trước khi nhập.
- Bản Windows/Mac còn có **Đồng bộ qua thư mục chung** (Google Drive, OneDrive, Dropbox): mọi máy chọn cùng một thư mục, bấm **Đồng bộ ngay**; chờ dịch vụ đám mây đồng bộ xong giữa hai lần bấm ở hai máy.

> Gói `.sfides` chứa thông tin học viên và tài khoản, chỉ gửi cho người được phép.

### 8.1. Đồng bộ tự động qua thư mục chung (bản Windows/Mac)

Trong khung **Đồng bộ qua thư mục chung** có sẵn mục **Hướng dẫn thiết lập đồng bộ (từ A đến Z)** — bấm **Xem hướng dẫn** để đọc từng bước ngay trong app. Tóm tắt:

1. Tạo (hoặc chọn) **một thư mục chung** trong Google Drive / OneDrive / Dropbox, cùng thư mục đó trên mọi máy. Các bước cho từng dịch vụ nằm ở phần B (Google Drive), B2 (OneDrive) và B3 (Dropbox) của hướng dẫn trong app.
2. Trên máy quản trị: bấm **Chọn thư mục…** rồi **Đồng bộ ngay**. Chờ dịch vụ đám mây tải lên xong.
3. Trên máy khác: chọn cùng thư mục, bấm **Đồng bộ ngay** để nhận.
4. Giáo lý viên không có menu Đồng bộ: máy của họ được thiết lập một lần ngay ở màn lần mở đầu tiên (mục D của hướng dẫn trong app) — gõ tên đăng nhập do quản trị cấp rồi bấm **Nhận từ thư mục chung…**. Sau đó máy tự nhận dữ liệu của lớp mình được phân công mỗi 30 phút khi app đang mở.

**Máy mới nhận dữ liệu lần đầu.** Thay cho việc tạo quản trị mới, màn lần mở đầu tiên có hai nút: **Nhận từ thư mục chung…** (bản Windows/Mac; nhập tên đăng nhập rồi chọn thư mục chung, app tìm gói riêng của bạn) và **Nhận dữ liệu từ máy quản trị…** (chọn tệp `.sfides` do quản trị gửi; dùng cho máy quản trị thứ hai hoặc khi không có thư mục chung). Máy giáo lý viên nhận bằng tệp chỉ nhận một lần và không tự đồng bộ.

**Xem lại thư mục đã chọn.** Dưới ô đường dẫn có hai nút nhỏ, chỉ bật khi đã chọn thư mục: **Mở thư mục đã chọn** mở thư mục chung trong File Explorer (Windows) hoặc Finder (Mac) để xem các tệp `.sfides` đã tới chưa; **Chép đường dẫn** chép đường dẫn vào bộ nhớ tạm để gửi cho người cùng cài. Ví dụ đường dẫn trên Windows: Google Drive `G:\My Drive\SFides-DongBo`; OneDrive `C:\Users\tên-của-bạn\OneDrive\SFides-DongBo`; Dropbox `C:\Users\tên-của-bạn\Dropbox\SFides-DongBo`. Tên ổ đĩa và tên người dùng trên máy bạn sẽ khác; đường dẫn trên Mac có trong hướng dẫn trong app.

**Lịch tự đồng bộ.** Ngay dưới khung thư mục: bật **Bật lịch tự đồng bộ**, chọn kiểu (mỗi ngày · các thứ trong tuần · cứ mỗi N phút), nhập giờ rồi bấm **Lưu lịch**. Bấm **Chạy thử ngay** để thử một lượt. Lịch chỉ chạy khi app đang mở; mở muộn hơn giờ hẹn thì chạy bù một lần; không chạy khi bạn đang nhập liệu. Mục "Lần chạy gần nhất" cho biết kết quả.

**Nhật ký đồng bộ.** Bấm **Xem nhật ký** (dưới lịch) để xem ai gửi gói, lúc nào, thêm / sửa / xóa bao nhiêu dòng, dòng nào bị chặn vì ngoài quyền người gửi, và mọi quyết định tự động của quy tắc xung đột. Hiện 50 mục mới nhất. Chỉ Quản trị, Trưởng ban và Phó ban thấy mục này (cùng những người có menu **Đồng bộ**).

**Khi Drive bị ngắt hoặc thư mục không dùng được.** Dưới ô đường dẫn, app hiện thanh báo màu đỏ (hoặc vàng nếu thư mục chỉ cho đọc) nói rõ nguyên nhân và cách xử lý:

| Thông báo | Thường là | Cách xử lý |
|---|---|---|
| Không truy cập được thư mục chung — Drive có thể đang ngắt | mất mạng, ứng dụng Drive chưa chạy / chưa đăng nhập, ổ ngoài bị rút | mở ứng dụng Drive, kiểm tra mạng, cắm lại ổ, chờ rồi bấm **Kiểm tra lại** |
| Thư mục chung không còn tồn tại | thư mục bị xóa, đổi tên hoặc di chuyển | chờ Drive sẵn sàng; nếu đã đổi chỗ, bấm **Chọn thư mục…** chọn lại |
| Không có quyền truy cập thư mục chung | tài khoản máy không có quyền | cấp quyền đọc và ghi, hoặc chọn thư mục khác |
| Thư mục chung chỉ cho đọc, không ghi được | được chia sẻ chỉ-xem | xin quyền chỉnh sửa; máy này vẫn nhận được gói máy khác |
| Ổ đĩa đã hết chỗ trống | đầy ổ đĩa hoặc đầy Drive | dọn dung lượng rồi **Kiểm tra lại** |
| Thư mục chung đang bận | phần mềm khác đang dùng thư mục | chờ ít phút, bấm **Đồng bộ ngay** lại |

Dữ liệu trên máy này **không bị mất** khi thư mục lỗi: khi thư mục dùng lại được, bấm **Đồng bộ ngay** hoặc chờ lịch. **Đồng bộ ngay** luôn kiểm thư mục trước và dừng ngay với lời giải thích nếu thư mục không dùng được; nếu đã nhận gói nhưng chưa ghi được gói của máy này, app nói rõ "Chưa ghi được gói của máy này" thay vì báo xong.

---

## 9. Thói quen nên có

1. **Cất file khóa khôi phục** ở nơi an toàn (mục 1).
2. **Sao lưu ra ngoài máy** (USB hoặc đám mây) định kỳ, vì app chỉ giữ bản sao lưu trên chính máy này. Cách làm: `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`.
3. Đổi mật khẩu tạm ngay khi được cấp tài khoản (bấm tên của bạn ở đầu trang → **Đổi mật khẩu**).
4. Đóng app đàng hoàng trước khi tắt máy hoặc chép dữ liệu.

## Kiểm tra máy (camera, thư mục chung, in giấy, kéo-thả, Lưu PDF)

Bấm **Kiểm tra máy** ở menu trái để thử nhanh năm việc phụ thuộc vào máy của bạn. Làm từng bài, bấm **Đạt** hoặc **Lỗi**, rồi **Sao chép báo cáo** và gửi lại khi cần hỗ trợ. Bài thư mục chung cần hai máy cùng chọn một thư mục Drive; bấm **Xóa tệp thử** sau khi xong.
