# SFides — Cập nhật phiên bản mà không mất dữ liệu

Dữ liệu SFides nằm trong thư mục `data` của thư mục cài (Windows bản cài đặt, ví dụ `D:\SFides\data`) hoặc thư mục `SFides-data` cạnh tệp `.exe` (bản chạy ngay); bản trước b9_5 dùng `%APPDATA%\SFides` và được tự chép sang nơi mới ở lần mở đầu. **Không tự tay xóa thư mục cài** khi chưa sao lưu, vì dữ liệu nằm trong đó. Trên Mac: `~/Library/Application Support/SFides`. Dữ liệu **tách khỏi phần mềm**: cài đè bản mới, hoặc gỡ cài đặt rồi cài lại, đều không động tới thư mục dữ liệu (trình gỡ cài đặt giữ lại thư mục `data`).

Dù vậy, hãy luôn làm đủ các bước dưới đây, nhất là bước sao lưu.

---

## 1. Trước khi cập nhật (2 phút)

1. Mở SFides, vào menu **Tệp → Sao lưu ngay**.
2. Chép ra ngoài máy (USB hoặc đám mây): thư mục dữ liệu, hoặc tối thiểu `data.json` và `files\`. Cách làm: `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`, mục 3.
3. Ghi lại số phiên bản đang dùng: Windows → **Trợ giúp → Giới thiệu SFides**; Mac → menu **SFides → Giới thiệu SFides**.
4. **Đóng hẳn SFides** (thoát bằng **Tệp → Thoát**, không chỉ thu nhỏ cửa sổ).

Nếu nhiều máy dùng chung dữ liệu qua gói đồng bộ: nhập hết gói đang chờ trên máy này trước khi cập nhật.

---

## 2. Cài bản mới

Lấy tệp từ nơi dự án phát hành (GitHub → tab Actions → lượt chạy mới nhất → tải `sfides-windows` hoặc `sfides-macos`) rồi giải nén. Số phiên bản có trong tên tệp.

| Bản đang dùng | Cách cập nhật |
|---|---|
| **Windows, bản cài** (`SFides-Install-….exe`) | Chạy tệp cài mới, giữ nguyên thư mục cài cũ. Trình cài tự thay bản cũ, **không cần gỡ trước**. |
| **Windows, bản chạy ngay** (`SFides-Portable-….exe`) | Thay tệp `.exe` cũ bằng tệp mới (hoặc chạy tệp mới và bỏ tệp cũ). Dữ liệu không nằm cạnh tệp `.exe`. |
| **macOS** | Mở `.dmg` đúng loại máy (`arm64` hoặc `x64`), kéo SFides vào **Applications**, chọn **Thay thế**. |

Bản mới chưa có chữ ký số nên có thể hiện lại cảnh báo ở lần mở đầu: làm lại các bước trong `HUONG-DAN-MO-APP-LAN-DAU.md`.

---

## 3. Sau khi cập nhật

1. Mở SFides, đăng nhập bằng tài khoản cũ (không phải tạo lại).
2. Kiểm tra nhanh: số lớp, số học viên của một lớp, điểm danh gần nhất, một sự kiện.
3. Xem số phiên bản đã đổi (mục 1, bước 3).
4. Nếu có ảnh trong thư viện sự kiện, mở thử một ảnh.

Cách app đọc dữ liệu cũ: bảng mới của bản mới được tự thêm; cột mà bản mới chưa biết vẫn được giữ nguyên. Hiện **chưa có số phiên bản dữ liệu riêng**, nên nếu một bản mới có thay đổi cấu trúc lớn, ghi chú phát hành sẽ nói rõ.

---

## 4. Nếu có sự cố

| Tình huống | Cách xử lý |
|---|---|
| Mở app báo dữ liệu hỏng | App tự khôi phục từ bản sao lưu mới nhất (xem `HUONG-DAN-SAO-LUU-KHOI-PHUC.md`, mục 4.1). |
| Bản mới chạy sai, muốn quay về bản cũ | 1) Đóng app. 2) Cài lại **bản cũ** (cài đè như mục 2). 3) Khôi phục `data.json` từ bản sao lưu làm ở mục 1 (mục 4.2 của hướng dẫn sao lưu). Không dùng bản cũ với dữ liệu đã nhập bằng bản mới nếu chưa khôi phục. |
| Quên đã sao lưu chưa | Xem thư mục `backups\`: có bản tự động trong ngày mở app đầu tiên (`sfides-NĂM-THÁNG-NGÀY.json`). |

Giữ tệp cài của ít nhất **một bản cũ** gần nhất để còn quay lại được.

---

## 5. Bảng kiểm nhanh

- [ ] Đã **Tệp → Sao lưu ngay** và chép ra ngoài máy
- [ ] Đã đóng hẳn SFides
- [ ] Cài đè bản mới (không gỡ dữ liệu)
- [ ] Đăng nhập được, số liệu còn đủ
- [ ] Còn giữ tệp cài bản cũ
