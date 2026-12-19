Kế hoạch đổi giao diện SFides (bản đã chốt)
Đã chốt
Mục	Quyết định
Khung	Menu trái (Lớp Giáo Lý · Sự Kiện · Đăng Ký · Sổ Hộ · Đồng bộ · Tài khoản · Kiểm tra máy)
Màu	Giữ tông xanh giáo xứ
Chế độ	Sáng / Tối (theo máy, đổi được bằng nút)
Ngôn ngữ	Việt / Anh, đổi bằng nút 🌐
Lớp Giáo Lý	Chọn lớp thả xuống + 4 ô thống kê + 6 tab con (Điểm danh, Bài học, Học viên, Bảng điểm, Khảo thí, Lịch học)
Ràng buộc	Giữ 100% chức năng; không đổi id, data-*, tên hàm window.*, cấu trúc dữ liệu
Các bước (mỗi bước một zip)

Bước 0 — Nền an toàn.

Chụp ảnh "trước" mọi màn hình bằng Playwright.
Script khóa danh sách id, data-* và nút; sau mỗi bước phải khớp 100%.
Chạy lại bộ kiểm 119 bước và 58 nút, ghi kết quả gốc.
Sửa lỗi chạy từ thư mục tạm của WinRAR: nếu .exe nằm trong thư mục tạm thì lưu dữ liệu vào AppData và báo người dùng.

Bước 1 — Token thiết kế và nền sáng/tối.

Biến CSS cho màu, cỡ chữ (12/14/16/20/28), bo góc, bóng, khoảng cách.
Bộ màu sáng và tối, cài đặt lưu vào dữ liệu app (không dùng localStorage).
Nút đổi sáng/tối hoạt động trên toàn app.

Bước 2 — Thành phần dùng chung (CSS).

Nút, ô nhập, ô chọn, ô tick, thẻ, bảng, huy hiệu, toast.
Hộp thoại: nền mờ, tiêu đề và nút hành động cố định.
Trạng thái rỗng, đang tải, lỗi.

Bước 3 — Khung app.

Menu trái, thanh đầu trang (tên giáo xứ, người dùng, nút đổi chế độ và ngôn ngữ).
Thiết kế lại màn hình đăng nhập, cài đặt lần đầu, khóa khôi phục.
Các nút cũ (data-gl-section, sfLogout…) vẫn còn nhưng ẩn; menu mới gọi .click() lên chúng nên mọi bộ xử lý cũ giữ nguyên.

Bước 4 — Hệ thống ngôn ngữ Việt/Anh.

Bảng từ điển chung + bộ dịch tự động áp lên mọi văn bản, nhãn, placeholder, hộp thoại, toast, và thông báo của main.js.
Lưu lựa chọn ngôn ngữ.
Test quét: không còn chuỗi tiếng Việt nào chưa có bản Anh, trừ tên riêng và dữ liệu người dùng nhập.
Bản in A4 và chứng nhận giữ tiếng Việt; chỉ thêm tùy chọn song ngữ nếu bạn cần.

Bước 5 — Tab Lớp Giáo Lý.

Thanh chọn lớp, 4 ô thống kê (tính từ dữ liệu thật), 6 thẻ cũ thành tab con (giữ nguyên id, chỉ bật/tắt hiển thị).
Gom Tạo/Sửa/Phân công/Xóa lớp vào menu "Thao tác".
Bảng học viên: thanh lọc cố định, hàng xen màu, bấm hàng mở hồ sơ.

Bước 6 — Hộp thoại và biểu mẫu lớn.

Hồ sơ học viên, nhập Excel, điểm danh QR, sinh đề thi, lên lớp, chứng nhận, in ấn.
Chia nhóm, báo lỗi ngay dưới từng ô, nút chính cố định ở đáy.

Bước 7 — Sự Kiện, Đăng Ký, Sổ Hộ, Tài khoản, Đồng bộ, Kiểm tra máy.

Sự Kiện: danh sách dạng thẻ có huy hiệu trạng thái và thanh tiến độ, lịch rõ hơn, trang chi tiết chia tab.
Các màn còn lại áp bộ thành phần mới.

Bước 8 — Hoàn thiện.

Co giãn theo cửa sổ (tối thiểu 900 px), chữ lớn khi Windows phóng 125–150%, bàn phím, độ tương phản.
Chuyển cảnh nhẹ, không làm chậm máy yếu.
Cập nhật BANG-KIEM-CUOI.md và hướng dẫn sử dụng (ảnh chụp mới, 2 ngôn ngữ).
Cách bảo đảm giữ 100% chức năng

Sau mỗi bước chạy lại: script đối chiếu id/data-*, bộ kiểm 119 bước, 58 nút, và so ảnh trước/sau. Nếu có sai lệch thì quay lại zip của bước trước. Những mục cần máy thật (camera, Drive, in) bạn thử tay theo bảng kiểm.

Điều cần lưu ý
Demo chỉ là mô hình tĩnh; số liệu thống kê trong app thật sẽ tính từ dữ liệu thật.
Từ vựng tiếng Anh trong demo là bản nháp; sang Bước 4 mình sẽ rà lại thuật ngữ giáo lý (ví dụ "Rước Lễ lần đầu", "Thêm Sức") để bạn duyệt trước khi chốt.
Mã Giáo Lý tạo HTML bằng chuỗi nên Bước 5–6 là rủi ro cao nhất; mình làm từng màn một, có test riêng cho từng màn.